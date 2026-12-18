import { MOVIE_LEVELS, type MovieLevel } from '#shared/types/movie-level'
import { MOVIE_LISTS } from '~~/server/data/movie-lists'
import { parseMovieIds } from '~~/server/services/movie-ids'
import { getRandomMovie, getRandomMovieFromList } from '~~/server/services/random-movie'
import { createRateLimiter } from '~~/server/services/rate-limit'
import { createTmdbClient, TmdbError, type TmdbErrorCode } from '~~/server/services/tmdb'

const STATUS_BY_CODE: Record<TmdbErrorCode, number> = {
  'missing-token': 500,
  'unauthorized': 500,
  'rate-limited': 503,
  'unavailable': 502,
  'invalid-response': 502,
  'no-result': 404,
}

const isMovieLevel = (value: unknown): value is MovieLevel =>
  MOVIE_LEVELS.some(level => level === value)

/** One movie per second: far more than a game needs, even with several phones behind the same address. */
const getSecondsToWait = createRateLimiter(60, 60_000)

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')

  const secondsToWait = getSecondsToWait(getRequestIP(event) ?? 'unknown')
  if (secondsToWait > 0) {
    setResponseHeader(event, 'Retry-After', secondsToWait)
    throw createError({ statusCode: 429, statusMessage: 'Too many requests' })
  }

  const { tmdbAccessToken } = useRuntimeConfig(event)
  const { level, exclude } = getQuery(event)
  if (level !== undefined && !isMovieLevel(level)) {
    throw createError({ statusCode: 400, statusMessage: 'Unknown movie level' })
  }
  const excludedIds = parseMovieIds(exclude)
  if (!excludedIds) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid list of excluded movies' })
  }

  try {
    const tmdb = createTmdbClient(tmdbAccessToken)
    if (!level) return await getRandomMovie(tmdb)
    return await getRandomMovieFromList(tmdb, MOVIE_LISTS[level].filter(({ id }) => !excludedIds.has(id)))
  }
  catch (error) {
    if (!(error instanceof TmdbError)) throw error

    // The cause stays in the server logs. The client only learns whether a movie exists.
    console.error(`[tmdb] ${error.code}: ${error.message}`)
    const statusCode = STATUS_BY_CODE[error.code]
    throw createError({
      statusCode,
      statusMessage: statusCode === 404 ? 'No movie found' : 'Movie service unavailable',
    })
  }
})
