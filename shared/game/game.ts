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
  /** Player who found the movie, in players mode only. */
  finder: number | null
  elapsedMs: number
}

export interface Game {
  settings: GameSettings
  /** Every finished round, in order. Turns and scores are computed from this list. */
  results: RoundResult[]
}

export const countRegularRounds = ({ names, turnsEach }: GameSettings): number => names.length * turnsEach

export function getRoundPoints({ level, durationSeconds }: GameSettings, { found, elapsedMs }: RoundResult): number {
  return found ? computePoints(level, elapsedMs, durationSeconds * 1000) : 0
}

/** Score of each participant. In players mode, the finder earns the same points as the player who mimed. */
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
