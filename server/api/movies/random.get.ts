import type { H3Event } from 'h3'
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

/** One movie per second: far more than a game needs, even with several phones behind the same address. */
const getSecondsToWait = createRateLimiter(60, 60_000)

/** The key is constant: the result is the same for everyone, and the token must not be stored. */
const loadPageCount = defineCachedFunction(async (event: H3Event) => {
  const tmdb = createTmdbClient(useRuntimeConfig(event).tmdbAccessToken)
  return (await tmdb.discoverMovies(1)).totalPages
}, { name: 'tmdb-page-count', getKey: () => 'all', maxAge: 6 * 60 * 60 })

const isMovieLevel = (value: unknown): value is MovieLevel =>
  MOVIE_LEVELS.some(level => level === value)

function refuseExcessiveRequests(event: H3Event) {
  // `clientAddress` comes from server/middleware/client-address.ts.
  const secondsToWait = getSecondsToWait(event.context.clientAddress ?? 'unknown')
  if (secondsToWait > 0) {
    setResponseHeader(event, 'Retry-After', secondsToWait)
    throw createError({ statusCode: 429, statusMessage: 'Too many requests' })
  }
}

function readCriteria(event: H3Event) {
  const { level, exclude } = getQuery(event)
  if (level !== undefined && !isMovieLevel(level)) {
    throw createError({ statusCode: 400, statusMessage: 'Unknown movie level' })
  }
  const excludedIds = parseMovieIds(exclude)
  if (!excludedIds) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid list of excluded movies' })
  }
  return { level, excludedIds }
}

/** The cause stays in the server logs. The client only learns whether a movie exists. */
function toHttpError({ code, message }: TmdbError) {
  console.error(`[tmdb] ${code}: ${message}`)
  const statusCode = STATUS_BY_CODE[code]
  return createError({
    statusCode,
    statusMessage: statusCode === 404 ? 'No movie found' : 'Movie service unavailable',
  })
}

/** Random movie: from the list of a level, or from all well-known TMDB movies. Documented in README.md. */
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  refuseExcessiveRequests(event)
  const { level, excludedIds } = readCriteria(event)

  try {
    const tmdb = createTmdbClient(useRuntimeConfig(event).tmdbAccessToken)
    if (!level) return await getRandomMovie(tmdb, () => loadPageCount(event))

    const movies = MOVIE_LISTS[level].filter(({ id }) => !excludedIds.has(id))
    return await getRandomMovieFromList(tmdb, movies)
  }
  catch (error) {
    throw error instanceof TmdbError ? toHttpError(error) : error
  }
})
