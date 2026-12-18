import type { H3Event } from 'h3'
import { MOVIE_LEVELS, type MovieLevel } from '#shared/types/movie-level'
import { MOVIE_LISTS } from '~~/server/data/movie-lists'
import { getRandomMovie, getRandomMovieFromList } from '~~/server/services/random-movie'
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

/** Reads a comma-separated list of movie ids. */
const parseIds = (value: unknown): Set<number> =>
  new Set(typeof value === 'string' ? value.split(',').map(Number) : [])

/** The key is constant: the result is the same for everyone, and the token must not be stored. */
const loadPageCount = defineCachedFunction(async (event: H3Event) => {
  const tmdb = createTmdbClient(useRuntimeConfig(event).tmdbAccessToken)
  return (await tmdb.discoverMovies(1)).totalPages
}, { name: 'tmdb-page-count', getKey: () => 'all', maxAge: 6 * 60 * 60 })

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const { tmdbAccessToken } = useRuntimeConfig(event)
  const { level, exclude } = getQuery(event)
  if (level !== undefined && !isMovieLevel(level)) {
    throw createError({ statusCode: 400, statusMessage: 'Unknown movie level' })
  }

  try {
    const tmdb = createTmdbClient(tmdbAccessToken)
    if (!level) return await getRandomMovie(tmdb, () => loadPageCount(event))

    const excludedIds = parseIds(exclude)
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
