import { getNextTurn, type Game, type GameSettings } from '#shared/game/game'
import type { Movie } from '#shared/types/movie'

/** Round being played. Finished rounds only leave a `RoundResult` in the game. */
export interface Round {
  movie: Movie
  /** The movie can be changed once, before the start. */
  isMovieChanged: boolean
  /** Date in milliseconds, or `null` before the start. */
  startedAt: number | null
  /** Time taken, known once the movie is found, while asking who found it. */
  elapsedMs: number | null
}

/** Steps of a round, in order. `useGame` describes how to go from one to the next. */
export const GAME_STEPS = ['turn', 'movie', 'playing', 'finder', 'result'] as const

export type GameStep = typeof GAME_STEPS[number]

/** Everything the browser keeps. Changing its format requires a new `VERSION` in `saved-game.ts`. */
export interface GameState {
  /** Settings of the last game, to prepare the next one. */
  lastSettings: GameSettings | null
  game: Game | null
  step: GameStep
  /** Set from the choice of the movie to the display of the result. */
  round: Round | null
  /** Movies already shown, most recent last. Kept from one game to the next. */
  playedMovieIds: number[]
}

/** Part of the state to reset when leaving a game. The rest helps to start the next one. */
export const NO_GAME = { game: null, step: 'turn', round: null } as const satisfies Partial<GameState>

export const createEmptyState = (): GameState => ({ ...NO_GAME, lastSettings: null, playedMovieIds: [] })

export type GameStatus = 'none' | 'running' | 'finished'

/** A game still runs while its last result is displayed, because that result can be corrected. */
export function getGameStatus({ game, step }: GameState): GameStatus {
  if (!game) return 'none'
  return step !== 'result' && getNextTurn(game).phase === 'finished' ? 'finished' : 'running'
}
