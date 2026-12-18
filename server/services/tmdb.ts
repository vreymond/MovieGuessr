import type { Movie } from '#shared/types/movie'

const API_URL = 'https://api.themoviedb.org/3'
const POSTER_URL = 'https://image.tmdb.org/t/p/w780'
const LANGUAGE = 'fr-FR'
const TIMEOUT_MS = 8_000
const MAIN_CAST_SIZE = 5
/** TMDB rejects any page above this limit. */
const MAX_PAGE = 500

export type TmdbErrorCode
  = | 'missing-token'
    | 'unauthorized'
    | 'rate-limited'
    | 'unavailable'
    | 'invalid-response'
    | 'no-result'

export class TmdbError extends Error {
  constructor(readonly code: TmdbErrorCode, message: string) {
    super(message)
    this.name = 'TmdbError'
  }
}

export interface MovieCandidate {
  id: number
  /** Used when the movie details have no poster. */
  posterPath?: string
}

export interface MoviePage {
  /** Movies of the page that have a poster. */
  candidates: MovieCandidate[]
  totalPages: number
}

export interface TmdbClient {
  discoverMovies: (page: number) => Promise<MoviePage>
  getMovie: (candidate: MovieCandidate) => Promise<Movie>
}

type Json = Record<string, unknown>

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== ''

const objects = (value: unknown): Json[] =>
  Array.isArray(value) ? value.filter(isObject) : []

const names = (items: Json[]): string[] =>
  [...new Set(items.map(item => item.name).filter(isText))]

function parsePage(body: Json): MoviePage {
  if (!Array.isArray(body.results) || typeof body.total_pages !== 'number') {
    throw new TmdbError('invalid-response', 'Unexpected movie list format')
  }

  const candidates: MovieCandidate[] = []
  for (const { id, poster_path: posterPath, adult } of objects(body.results)) {
    if (typeof id === 'number' && isText(posterPath) && adult !== true) {
      candidates.push({ id, posterPath })
    }
  }
  return { candidates, totalPages: Math.min(body.total_pages, MAX_PAGE) }
}

function parseMovie(body: Json, candidate: MovieCandidate): Movie {
  const { id, title, vote_average: rating, vote_count: voteCount } = body
  if (id !== candidate.id || !isText(title) || typeof rating !== 'number' || typeof voteCount !== 'number') {
    throw new TmdbError('invalid-response', 'Unexpected movie details format')
  }

  const credits = isObject(body.credits) ? body.credits : {}
  const year = isText(body.release_date) ? Number.parseInt(body.release_date, 10) : Number.NaN
  const posterPath = isText(body.poster_path) ? body.poster_path : candidate.posterPath
  if (!posterPath) {
    throw new TmdbError('invalid-response', 'Movie without poster')
  }

  return {
    id: candidate.id,
    title,
    originalTitle: isText(body.original_title) ? body.original_title : title,
    year: Number.isNaN(year) ? null : year,
    genres: names(objects(body.genres)),
    directors: names(objects(credits.crew).filter(member => member.job === 'Director')),
    // TMDB already sorts the cast by billing order.
    cast: names(objects(credits.cast)).slice(0, MAIN_CAST_SIZE),
    overview: isText(body.overview) ? body.overview : null,
    rating,
    voteCount,
    posterUrl: `${POSTER_URL}${posterPath}`,
  }
}

function errorFromStatus(status: number): TmdbError {
  if (status === 401 || status === 403) {
    return new TmdbError('unauthorized', `TMDB refused the access token (${status})`)
  }
  if (status === 404) {
    return new TmdbError('no-result', 'TMDB does not know this resource')
  }
  if (status === 429) {
    return new TmdbError('rate-limited', 'TMDB rate limit reached')
  }
  return new TmdbError('unavailable', `TMDB answered with status ${status}`)
}

export function createTmdbClient(accessToken: string, fetcher: typeof fetch = fetch): TmdbClient {
  async function get(path: string, query: Record<string, string>): Promise<Json> {
    if (!accessToken) {
      throw new TmdbError('missing-token', 'NUXT_TMDB_ACCESS_TOKEN is not set')
    }

    let response: Response
    try {
      response = await fetcher(`${API_URL}${path}?${new URLSearchParams({ language: LANGUAGE, ...query })}`, {
        headers: { Accept: 'application/json', Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
    }
    catch {
      throw new TmdbError('unavailable', 'TMDB could not be reached')
    }
    if (!response.ok) {
      throw errorFromStatus(response.status)
    }

    const body: unknown = await response.json().catch(() => null)
    if (!isObject(body)) {
      throw new TmdbError('invalid-response', 'TMDB did not return a JSON object')
    }
    return body
  }

  return {
    async discoverMovies(page) {
      return parsePage(await get('/discover/movie', {
        'include_adult': 'false',
        'include_video': 'false',
        'sort_by': 'popularity.desc',
        'vote_average.gte': '6',
        'vote_count.gte': '1000',
        'page': String(page),
      }))
    },
    async getMovie(candidate) {
      return parseMovie(await get(`/movie/${candidate.id}`, { append_to_response: 'credits' }), candidate)
    },
  }
}
