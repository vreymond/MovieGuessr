import { describe, expect, it } from 'vitest'
import { getRegularTurn, getScores, type Game, type GameMode, type RoundResult } from '../../shared/game/game'

function createGame(mode: GameMode, names: string[], results: RoundResult[] = [], turnsEach = 2): Game {
  return { settings: { mode, names, level: 'easy', durationSeconds: 90, turnsEach }, results }
}

const found = (participant: number, elapsedMs = 0, finder: number | null = null): RoundResult =>
  ({ participant, found: true, finder, elapsedMs })

const missed = (participant: number): RoundResult =>
  ({ participant, found: false, finder: null, elapsedMs: 90_000 })

describe('turns', () => {
  it('gives every participant the same number of turns, in order', () => {
    const game = createGame('teams', ['A', 'B', 'C'])
    const order = []
    for (let turn = getRegularTurn(game); turn !== null; turn = getRegularTurn(game)) {
      order.push(turn)
      game.results.push(missed(turn))
    }
    expect(order).toEqual([0, 1, 2, 0, 1, 2])
  })
})

describe('scores', () => {
  it('gives the points to the team that mimes', () => {
    expect(getScores(createGame('teams', ['A', 'B'], [found(0), missed(1), found(0, 45_000)]))).toEqual([175, 0])
  })

  it('gives the same points to the player who mimes and the one who finds', () => {
    expect(getScores(createGame('players', ['A', 'B', 'C'], [found(0, 0, 2), found(1, 45_000, 2)]))).toEqual([100, 75, 175])
  })
})
