import type { MovieLevel } from '#shared/types/movie-level'
import easy from './movies/easy.json'
import hard from './movies/hard.json'
import medium from './movies/medium.json'
import veryHard from './movies/very-hard.json'

/** Entry of a level list. The title and year only help to read and edit the list. */
export interface MovieListEntry {
  /** TMDB movie id. */
  id: number
  title: string
  year: number
}

/** How these lists were made, and how to change them: `docs/movie-levels.md`. */
export const MOVIE_LISTS: Record<MovieLevel, MovieListEntry[]> = {
  easy,
  medium,
  hard,
  'very-hard': veryHard,
}
