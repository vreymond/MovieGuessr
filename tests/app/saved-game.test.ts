import { afterEach, describe, expect, it, vi } from 'vitest'
import { createEmptyState, getGameStatus, type GameState } from '../../app/utils/game-state'
import { clearSavedGame, parseState, readSavedState, serializeState, writeSavedState } from '../../app/utils/saved-game'

const settings = { mode: 'teams', names: ['A', 'B'], level: 'easy', durationSeconds: 90, turnsEach: 5 } as const
const state: GameState = {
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
    const playing: GameState = {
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
    expect(parseState(text, 0)).toBeNull()
  })

  it.each([
    ['damaged', '{"version":1,'],
    ['not an object', 'null'],
    ['from another version', '{"version":0,"savedAt":0,"state":{}}'],
  ])('is ignored when %s', (_, text) => {
    expect(parseState(text, 0)).toBeNull()
  })

  it('is ignored after 30 days', () => {
    expect(parseState(serializeState(state, 0), 30 * DAY)).toBeNull()
  })
})

describe('browser storage', () => {
  function stubStorage(initial?: string) {
    const items = new Map(initial === undefined ? [] : [['movieguessr:game', initial]])
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => items.set(key, value),
      removeItem: (key: string) => items.delete(key),
    })
    return items
  }
  afterEach(() => vi.unstubAllGlobals())

  it('gives back what was saved', () => {
    stubStorage()
    expect(readSavedState()).toEqual(createEmptyState())
    writeSavedState(state)
    expect(readSavedState()).toEqual(state)
  })

  it.each([
    ['expired', serializeState(state, Date.now() - 31 * DAY)],
    ['damaged', '{'],
  ])('deletes an %s game', (_, text) => {
    const items = stubStorage(text)
    expect(readSavedState()).toEqual(createEmptyState())
    expect(items.size).toBe(0)
  })

  it('forgets the game, but not what helps to start the next one', () => {
    stubStorage(serializeState({ ...state, step: 'result' }))
    clearSavedGame()
    expect(readSavedState()).toEqual({ ...state, game: null, step: 'turn', round: null })
  })

  it('lets the game work when the browser refuses storage', () => {
    const refuse = () => {
      throw new Error('refused')
    }
    vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse, removeItem: refuse })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(readSavedState()).toEqual(createEmptyState())
    expect(() => writeSavedState(state)).not.toThrow()
    expect(warn).toHaveBeenCalledOnce()
    warn.mockRestore()
  })
})

describe('game status', () => {
  const result = (participant: number, found: boolean) => ({ participant, found, finder: null, elapsedMs: 10_000 })
  const withResults = (found: boolean[], step: GameState['step'] = 'turn'): GameState => ({
    ...state,
    step,
    game: { settings: { ...settings, names: ['A', 'B'], turnsEach: 1 }, results: found.map((isFound, index) => result(index % 2, isFound)) },
  })

  it.each<[string, GameState, string]>([
    ['there is no game', { ...state, game: null }, 'none'],
    ['rounds are left', withResults([true]), 'running'],
    ['a tie-break is needed', withResults([true, true]), 'running'],
    ['the last result can still be corrected', withResults([true, false], 'result'), 'running'],
    ['someone won', withResults([true, false]), 'finished'],
  ])('when %s', (_, saved, status) => {
    expect(getGameStatus(saved)).toBe(status)
  })
})
