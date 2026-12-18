import { getNextTurn, type Game, type GameSettings } from '#shared/game/game'
import type { Movie } from '#shared/types/movie'

const STORAGE_KEY = 'movieguessr:game'
const VERSION = 1
/** Saved games include TMDB data, which must not be kept for long. */
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000

export interface Round {
  movie: Movie
  /** The movie can be changed once, before the start. */
  isMovieChanged: boolean
  startedAt: number | null
  /** Time taken, known once the movie is found, while asking who found it. */
  elapsedMs: number | null
}

export type GameStep = 'turn' | 'movie' | 'playing' | 'finder' | 'result'

export interface SavedState {
  /** Settings of the last game, to prepare the next one. */
  lastSettings: GameSettings | null
  game: Game | null
  step: GameStep
  /** Set from the choice of the movie to the display of the result. */
  round: Round | null
  /** Movies already shown, most recent last. Kept from one game to the next. */
  playedMovieIds: number[]
}

const emptyState = (): SavedState => ({
  lastSettings: null,
  game: null,
  step: 'turn',
  round: null,
  playedMovieIds: [],
})

export function serializeState(state: SavedState, now = Date.now()): string {
  return JSON.stringify({ version: VERSION, savedAt: now, state })
}

/** Returns an empty state when the text is missing, damaged, too old, or from another version. */
export function parseState(text: string | null, now = Date.now()): SavedState {
  if (!text) return emptyState()
  try {
    const saved = JSON.parse(text)
    const isUsable = saved?.version === VERSION && now - saved.savedAt < MAX_AGE_MS
    return isUsable ? { ...emptyState(), ...saved.state } : emptyState()
  }
  catch {
    return emptyState()
  }
}

// The browser can refuse storage, for example in private mode. The game then works without being saved.
export function readSavedState(): SavedState {
  try {
    return parseState(localStorage.getItem(STORAGE_KEY))
  }
  catch {
    return emptyState()
  }
}

export function writeSavedState(state: SavedState) {
  try {
    localStorage.setItem(STORAGE_KEY, serializeState(state))
  }
  catch (error) {
    console.warn('The game could not be saved', error)
  }
}

export type GameStatus = 'none' | 'running' | 'finished'

/** A game still runs while its last result is displayed, because that result can be corrected. */
export function getGameStatus({ game, step }: SavedState): GameStatus {
  if (!game) return 'none'
  return step !== 'result' && getNextTurn(game).phase === 'finished' ? 'finished' : 'running'
}
