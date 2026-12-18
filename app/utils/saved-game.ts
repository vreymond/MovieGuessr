import { createEmptyState, NO_GAME, type GameState } from './game-state'
import { isGameState } from './game-state-validation'

const STORAGE_KEY = 'movieguessr:game'
/** Increase it when the format of `GameState` changes: older saved games are then dropped. */
const VERSION = 1
/** Saved games include TMDB data, which must not be kept for long. */
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000

export function serializeState(state: GameState, now = Date.now()): string {
  return JSON.stringify({ version: VERSION, savedAt: now, state })
}

/** Returns `null` when the text is damaged, too old, or from another version. */
export function parseState(text: string, now = Date.now()): GameState | null {
  try {
    const saved = JSON.parse(text)
    const isCurrent = saved?.version === VERSION && now - saved.savedAt < MAX_AGE_MS
    return isCurrent && isGameState(saved.state) ? saved.state : null
  }
  catch {
    return null
  }
}

// The browser can refuse storage, for example in private mode. The game then works without being saved.

/** Returns an empty state when there is nothing usable, and deletes what cannot be used. */
export function readSavedState(): GameState {
  try {
    const text = localStorage.getItem(STORAGE_KEY)
    const state = text === null ? null : parseState(text)
    if (text !== null && !state) localStorage.removeItem(STORAGE_KEY)
    return state ?? createEmptyState()
  }
  catch {
    return createEmptyState()
  }
}

export function writeSavedState(state: GameState) {
  try {
    localStorage.setItem(STORAGE_KEY, serializeState(state))
  }
  catch (error) {
    console.warn('The game could not be saved', error)
  }
}

/** Forgets the saved game, but keeps its settings and the movies already played. */
export function clearSavedGame() {
  writeSavedState({ ...readSavedState(), ...NO_GAME })
}
