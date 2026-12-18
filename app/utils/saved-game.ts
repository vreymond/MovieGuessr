import { getNextTurn, type Game, type GameSettings, type RoundResult } from '#shared/game/game'
import type { Movie } from '#shared/types/movie'
import { MOVIE_LEVELS } from '#shared/types/movie-level'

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

const GAME_STEPS = ['turn', 'movie', 'playing', 'finder', 'result'] as const

export type GameStep = typeof GAME_STEPS[number]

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

type Unknown<T> = { [Key in keyof T]?: unknown }

/** Reads any value as an object whose properties still have to be checked. */
const fields = <T>(value: unknown): Unknown<T> => typeof value === 'object' && value !== null ? value : {}

const isNumber = (value: unknown): value is number => typeof value === 'number'
const isPositiveInteger = (value: unknown): value is number => Number.isInteger(value) && Number(value) > 0
const isListOf = <T>(value: unknown, isItem: (item: unknown) => item is T): value is T[] =>
  Array.isArray(value) && value.every(isItem)
const isText = (value: unknown): value is string => typeof value === 'string'

function isSettings(value: unknown): value is GameSettings {
  const { mode, names, level, durationSeconds, turnsEach } = fields<GameSettings>(value)
  return (mode === 'teams' || mode === 'players')
    && isListOf(names, isText) && names.length > 1
    && MOVIE_LEVELS.some(known => known === level)
    && isPositiveInteger(durationSeconds)
    && isPositiveInteger(turnsEach)
}

function isGame(value: unknown): value is Game {
  const { settings, results } = fields<Game>(value)
  if (!isSettings(settings)) return false

  const isParticipant = (index: unknown) => isNumber(index) && index in settings.names
  return isListOf(results, (result): result is RoundResult => {
    const { participant, found, finder, elapsedMs } = fields<RoundResult>(result)
    return isParticipant(participant) && typeof found === 'boolean'
      && (finder === null || isParticipant(finder)) && isNumber(elapsedMs)
  })
}

function isRound(value: unknown): value is Round {
  const { movie, isMovieChanged, startedAt, elapsedMs } = fields<Round>(value)
  const { id, title, posterUrl, directors, cast } = fields<Movie>(movie)
  return isNumber(id) && isText(title) && isText(posterUrl) && isListOf(directors, isText) && isListOf(cast, isText)
    && typeof isMovieChanged === 'boolean'
    && (startedAt === null || isNumber(startedAt))
    && (elapsedMs === null || isNumber(elapsedMs))
}

function isSavedState(value: unknown): value is SavedState {
  const { lastSettings, game, step, round, playedMovieIds } = fields<SavedState>(value)
  return (lastSettings === null || isSettings(lastSettings))
    && (game === null || isGame(game))
    && GAME_STEPS.some(known => known === step)
    && (round === null || isRound(round))
    && isListOf(playedMovieIds, isNumber)
}

/** Returns an empty state when the text is missing, damaged, too old, or from another version. */
export function parseState(text: string | null, now = Date.now()): SavedState {
  if (!text) return emptyState()
  try {
    const saved = JSON.parse(text)
    const isUsable = saved?.version === VERSION && now - saved.savedAt < MAX_AGE_MS
    return isUsable && isSavedState(saved.state) ? saved.state : emptyState()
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

/** Forgets the saved game, but keeps its settings and the movies already played. */
export function clearSavedGame() {
  writeSavedState({ ...readSavedState(), game: null, step: 'turn', round: null })
}
