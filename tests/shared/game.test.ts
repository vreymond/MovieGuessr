import { describe, expect, it } from 'vitest'
import {
  getBestRound,
  getNextTurn,
  getRanking,
  getRegularTurn,
  getScores,
  isFinderScoring,
  type Game,
  type GameMode,
  type RoundResult,
} from '../../shared/game/game'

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

  it('gives the points only to the player who mimes with two players', () => {
    expect(isFinderScoring(createGame('players', ['A', 'B']).settings)).toBe(false)
    expect(isFinderScoring(createGame('players', ['A', 'B', 'C']).settings)).toBe(true)
    expect(isFinderScoring(createGame('teams', ['A', 'B', 'C']).settings)).toBe(false)
  })

  it('gives the same points to the player who mimes and the one who finds', () => {
    expect(getScores(createGame('players', ['A', 'B', 'C'], [found(0, 0, 2), found(1, 45_000, 2)]))).toEqual([100, 75, 175])
  })
})

describe('end of the game', () => {
  const ranks = (game: Game) => getRanking(game).map(({ name, rank }) => `${rank}${name}`)

  it('ends after the regular rounds when someone leads', () => {
    const game = createGame('teams', ['A', 'B', 'C'], [missed(0), found(1), found(2, 45_000)], 1)
    expect(getNextTurn(game)).toEqual({ phase: 'finished' })
    expect(ranks(game)).toEqual(['1B', '2C', '3A'])
  })

  it('makes only the tied leaders play a tie-break', () => {
    const game = createGame('teams', ['A', 'B', 'C'], [found(0), missed(1), found(2)], 1)
    expect(getNextTurn(game)).toEqual({ phase: 'tie-break', participant: 0 })
    game.results.push(found(0, 20_000))
    expect(getNextTurn(game)).toEqual({ phase: 'tie-break', participant: 2 })
    game.results.push(found(2, 10_000))

    expect(getNextTurn(game)).toEqual({ phase: 'finished' })
    expect(ranks(game)).toEqual(['1C', '2A', '3B'])
    expect(getScores(game)).toEqual([100, 0, 100])
  })

  it('plays another tie-break when nobody finds', () => {
    const game = createGame('teams', ['A', 'B'], [found(0), found(1), missed(0), missed(1)], 1)
    expect(getNextTurn(game)).toEqual({ phase: 'tie-break', participant: 0 })
    game.results.push(missed(0), found(1))
    expect(getNextTurn(game)).toEqual({ phase: 'finished' })
    expect(ranks(game)).toEqual(['1B', '2A'])
  })

  it('shares the rank of equal participants', () => {
    const game = createGame('teams', ['A', 'B', 'C'], [found(0), found(1), missed(2)], 1)
    expect(ranks(game)).toEqual(['1A', '1B', '3C'])
  })

  it('finds the fastest round', () => {
    expect(getBestRound(createGame('teams', ['A', 'B'], [found(0, 9_000), found(1, 4_000), missed(0)]))).toMatchObject({ participant: 1 })
    expect(getBestRound(createGame('teams', ['A', 'B'], [missed(0)]))).toBeNull()
  })
})
