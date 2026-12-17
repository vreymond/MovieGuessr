import { getRandomMovie } from '~~/server/services/random-movie'
import { createTmdbClient, TmdbError, type TmdbErrorCode } from '~~/server/services/tmdb'

const STATUS_BY_CODE: Record<TmdbErrorCode, number> = {
  'missing-token': 500,
  'unauthorized': 500,
  'rate-limited': 503,
  'unavailable': 502,
  'invalid-response': 502,
  'no-result': 404,
}

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const { tmdbAccessToken } = useRuntimeConfig(event)

  try {
    return await getRandomMovie(createTmdbClient(tmdbAccessToken))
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
