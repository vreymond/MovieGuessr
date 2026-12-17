import { describe, expect, it } from 'vitest'
import { parseState, serializeState, type SavedState } from '../../app/utils/saved-game'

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
