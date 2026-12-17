import type { Movie } from '#shared/types/movie'
import { TmdbError, type TmdbClient } from './tmdb'

/** Picks a movie from a random page of well-known movies. `random` returns a number in [0, 1). */
export async function getRandomMovie(tmdb: TmdbClient, random: () => number = Math.random): Promise<Movie> {
  // The first page tells how many pages exist.
  const firstPage = await tmdb.discoverMovies(1)
  const pageNumber = 1 + Math.floor(random() * firstPage.totalPages)
  const page = pageNumber > 1 ? await tmdb.discoverMovies(pageNumber) : firstPage

  const candidates = page.candidates.length > 0 ? page.candidates : firstPage.candidates
  const candidate = candidates[Math.floor(random() * candidates.length)]
  if (!candidate) {
    throw new TmdbError('no-result', 'No movie matches the criteria')
  }
  return tmdb.getMovie(candidate)
}
