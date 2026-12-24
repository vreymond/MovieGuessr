import type { MovieLevel } from '../types/movie-level'
import { computePoints } from './points'

export type GameMode = 'teams' | 'players'

export interface GameSettings {
  mode: GameMode
  /** Teams or players, in playing order. A participant is identified by its position in this list. */
  names: string[]
  level: MovieLevel
  durationSeconds: number
  turnsEach: number
}

export interface RoundResult {
  /** Team or player who mimed. */
  participant: number
  found: boolean
  /** Player who found the movie, only when that player scores too. */
  finder: number | null
  elapsedMs: number
}

export interface Game {
  settings: GameSettings
  /** Every finished round, in order. Turns and scores are computed from this list. */
  results: RoundResult[]
}

export const countRegularRounds = ({ names, turnsEach }: GameSettings): number => names.length * turnsEach

/**
 * Whether the player who finds the movie scores as much as the one who mimes.
 * Not with two players: both would score at every round, and always be equal.
 */
export const isFinderScoring = ({ mode, names }: GameSettings): boolean => mode === 'players' && names.length > 2

export function getRoundPoints({ level, durationSeconds }: GameSettings, { found, elapsedMs }: RoundResult): number {
  return found ? computePoints(level, elapsedMs, durationSeconds * 1000) : 0
}

/** Score of each participant. The finder, when recorded, earns the same points as the player who mimed. */
export function getScores({ settings, results }: Game): number[] {
  const scores = settings.names.map(() => 0)
  for (const result of results.slice(0, countRegularRounds(settings))) {
    const points = getRoundPoints(settings, result)
    for (const index of new Set([result.participant, result.finder])) {
      if (index !== null) scores[index]! += points
    }
  }
  return scores
}

/** Participant who mimes next during the regular rounds, or `null` once they are over. */
export function getRegularTurn({ settings, results }: Game): number | null {
  return results.length < countRegularRounds(settings) ? results.length % settings.names.length : null
}

/** Participants with the best score. Tie-break rounds keep only the fastest among them. */
function getLeaders(game: Game): { leaders: number[], pendingTieBreak: RoundResult[] } {
  const scores = getScores(game)
  const bestScore = Math.max(...scores)
  let leaders = scores.flatMap((score, index) => score === bestScore ? [index] : [])
  let pendingTieBreak = game.results.slice(countRegularRounds(game.settings))

  while (leaders.length > 1 && pendingTieBreak.length >= leaders.length) {
    const successes = pendingTieBreak.slice(0, leaders.length).filter(({ found }) => found)
    pendingTieBreak = pendingTieBreak.slice(leaders.length)

    // When nobody finds, the same participants play another tie-break round.
    if (successes.length > 0) {
      const bestTime = Math.min(...successes.map(({ elapsedMs }) => elapsedMs))
      leaders = successes.filter(({ elapsedMs }) => elapsedMs === bestTime).map(({ participant }) => participant)
    }
  }
  return { leaders, pendingTieBreak }
}

export type NextTurn
  = | { phase: 'regular' | 'tie-break', participant: number }
    | { phase: 'finished' }

export function getNextTurn(game: Game): NextTurn {
  const regularTurn = getRegularTurn(game)
  if (regularTurn !== null) return { phase: 'regular', participant: regularTurn }

  const { leaders, pendingTieBreak } = getLeaders(game)
  return leaders.length > 1
    ? { phase: 'tie-break', participant: leaders[pendingTieBreak.length]! }
    : { phase: 'finished' }
}

export interface RankingEntry {
  participant: number
  name: string
  score: number
  /** Starts at 1. Equal participants share the same rank. */
  rank: number
}

export function getRanking(game: Game): RankingEntry[] {
  const scores = getScores(game)
  const isRegularOver = getRegularTurn(game) === null
  const leaders = isRegularOver ? getLeaders(game).leaders : []

  // A tie-break win counts as slightly more than an equal score.
  const weight = (index: number) => scores[index]! + (leaders.includes(index) ? 0.5 : 0)

  return game.settings.names
    .map((name, participant) => ({
      participant,
      name,
      score: scores[participant]!,
      rank: 1 + scores.filter((_, other) => weight(other) > weight(participant)).length,
    }))
    .sort((a, b) => a.rank - b.rank)
}

/** Fastest movie found, or `null` when none was. */
export function getBestRound({ results }: Game): RoundResult | null {
  return results.reduce<RoundResult | null>(
    (best, result) => result.found && (!best || result.elapsedMs < best.elapsedMs) ? result : best,
    null,
  )
}
