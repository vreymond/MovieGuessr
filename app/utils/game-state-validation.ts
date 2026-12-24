import type { Game, GameSettings, RoundResult } from '#shared/game/game'
import type { Movie } from '#shared/types/movie'
import { MOVIE_LEVELS } from '#shared/types/movie-level'
import { GAME_STEPS, type GameState, type Round } from './game-state'

/** Same properties as `T`, with values that still have to be checked. */
type Unknown<T> = { [Key in keyof T]?: unknown }

/** Reads the properties of any value. They are all missing when it is not an object. */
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

  // Participants are identified by their position in the list of names.
  const isParticipant = (index: unknown) => isNumber(index) && index in settings.names
  return isListOf(results, (result): result is RoundResult => {
    const { participant, found, finder, elapsedMs } = fields<RoundResult>(result)
    return isParticipant(participant) && typeof found === 'boolean'
      && (finder === null || isParticipant(finder)) && isNumber(elapsedMs)
  })
}

/** Only checks the movie data needed to display the round. */
function isRound(value: unknown): value is Round {
  const { movie, isMovieChanged, startedAt, elapsedMs } = fields<Round>(value)
  const { id, title, posterUrl, directors, cast } = fields<Movie>(movie)
  return isNumber(id) && isText(title) && isText(posterUrl) && isListOf(directors, isText) && isListOf(cast, isText)
    && typeof isMovieChanged === 'boolean'
    && (startedAt === null || isNumber(startedAt))
    && (elapsedMs === null || isNumber(elapsedMs))
}

/** Tells whether a value read from the browser can be used as it is. */
export function isGameState(value: unknown): value is GameState {
  const { lastSettings, game, step, round, playedMovieIds } = fields<GameState>(value)
  return (lastSettings === null || isSettings(lastSettings))
    && (game === null || isGame(game))
    && GAME_STEPS.some(known => known === step)
    && (round === null || isRound(round))
    && isListOf(playedMovieIds, isNumber)
}
