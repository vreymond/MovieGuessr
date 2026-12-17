import type { MovieLevel, MovieListEntry } from '#shared/types/movie-level'
import easy from './movies/easy.json'
import hard from './movies/hard.json'
import medium from './movies/medium.json'
import veryHard from './movies/very-hard.json'

export const MOVIE_LISTS: Record<MovieLevel, MovieListEntry[]> = {
  easy,
  medium,
  hard,
  'very-hard': veryHard,
}
