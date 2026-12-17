/** How hard a movie is to mime, from easiest to hardest. Every level only contains well-known movies. */
export const MOVIE_LEVELS = ['easy', 'medium', 'hard', 'very-hard'] as const

export type MovieLevel = typeof MOVIE_LEVELS[number]

/** Entry of a level list. The title and year only help to read and edit the list. */
export interface MovieListEntry {
  /** TMDB movie id. */
  id: number
  title: string
  year: number
}
