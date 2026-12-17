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

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const { tmdbAccessToken } = useRuntimeConfig(event)
  const { level } = getQuery(event)
  if (level !== undefined && !isMovieLevel(level)) {
    throw createError({ statusCode: 400, statusMessage: 'Unknown movie level' })
  }

  try {
    const tmdb = createTmdbClient(tmdbAccessToken)
    return level ? await getRandomMovieFromList(tmdb, MOVIE_LISTS[level]) : await getRandomMovie(tmdb)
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
