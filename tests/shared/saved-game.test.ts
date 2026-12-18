import { describe, expect, it } from 'vitest'
import { getGameStatus, parseState, serializeState, type SavedState } from '../../app/utils/saved-game'

const settings = { mode: 'teams', names: ['A', 'B'], level: 'easy', durationSeconds: 90, turnsEach: 5 } as const
const state: SavedState = {
  lastSettings: { ...settings, names: [...settings.names] },
  game: { settings: { ...settings, names: [...settings.names] }, results: [] },
  step: 'turn',
  round: null,
  playedMovieIds: [1, 2],
}
const DAY = 24 * 60 * 60 * 1000

describe('saved game', () => {
  it('is restored', () => {
    expect(parseState(serializeState(state, 0), DAY)).toEqual(state)
  })

  it('is restored during a round', () => {
    const movie = {
      id: 1, title: 'A', originalTitle: 'A', year: null, genres: [], directors: [], cast: ['B'],
      overview: null, rating: 7, voteCount: 1, posterUrl: '/a.jpg',
    }
    const playing: SavedState = {
      ...state,
      game: { ...state.game!, results: [{ participant: 1, found: true, finder: 0, elapsedMs: 5 }] },
      step: 'playing',
      round: { movie, isMovieChanged: true, startedAt: 1, elapsedMs: null },
    }
    expect(parseState(serializeState(playing, 0), DAY)).toEqual(playing)
  })

  it.each<[string, object]>([
    ['the game is incomplete', { game: {} }],
    ['the settings are incomplete', { game: { settings: { names: ['A', 'B'] }, results: [] } }],
    ['the level is unknown', { game: { settings: { ...settings, level: 'other' }, results: [] } }],
    ['a result belongs to nobody', { game: { settings, results: [{ participant: 2, found: false, finder: null, elapsedMs: 0 }] } }],
    ['the last settings are damaged', { lastSettings: { mode: 'teams' } }],
    ['the step is unknown', { step: 'other' }],
    ['the round has no movie', { round: { isMovieChanged: false, startedAt: null, elapsedMs: null } }],
    ['the played movies are not a list', { playedMovieIds: null }],
  ])('is ignored when %s', (_, damage) => {
    const text = JSON.stringify({ version: 1, savedAt: 0, state: { ...state, ...damage } })
    expect(parseState(text, 0)).toEqual(parseState(null))
  })

  it.each([
    ['missing', null],
    ['damaged', '{"version":1,'],
    ['not an object', 'null'],
    ['from another version', '{"version":0,"savedAt":0,"state":{}}'],
  ])('is ignored when %s', (_, text) => {
    expect(parseState(text, 0).game).toBeNull()
  })

  it('is ignored after 30 days', () => {
    expect(parseState(serializeState(state, 0), 30 * DAY).game).toBeNull()
  })
})

describe('game status', () => {
  const result = (participant: number, found: boolean) => ({ participant, found, finder: null, elapsedMs: 10_000 })
  const withResults = (found: boolean[], step: SavedState['step'] = 'turn'): SavedState => ({
    ...state,
    step,
    game: { settings: { ...settings, names: ['A', 'B'], turnsEach: 1 }, results: found.map((isFound, index) => result(index % 2, isFound)) },
  })

  it.each<[string, SavedState, string]>([
    ['there is no game', { ...state, game: null }, 'none'],
    ['rounds are left', withResults([true]), 'running'],
    ['a tie-break is needed', withResults([true, true]), 'running'],
    ['the last result can still be corrected', withResults([true, false], 'result'), 'running'],
    ['someone won', withResults([true, false]), 'finished'],
  ])('when %s', (_, saved, status) => {
    expect(getGameStatus(saved)).toBe(status)
  })
})
