/** Movie as exposed by the internal API. Missing TMDB data is `null` or an empty list. */
export interface Movie {
  id: number
  title: string
  originalTitle: string
  year: number | null
  genres: string[]
  directors: string[]
  /** Main actors, in billing order. */
  cast: string[]
  overview: string | null
  /** TMDB average, out of 10. */
  rating: number
  voteCount: number
  posterUrl: string
}
