import type { Movie } from '#shared/types/movie'
import type { MovieListEntry } from '#shared/types/movie-level'
import { TmdbError, type TmdbClient } from './tmdb'

const MAX_ATTEMPTS = 3

/**
 * Picks a movie from a random page of well-known movies. `random` returns a number in [0, 1).
 * `loadPageCount` may return a cached value, since the number of pages hardly changes.
 */
export async function getRandomMovie(
  tmdb: TmdbClient,
  loadPageCount: () => Promise<number>,
  random: () => number = Math.random,
): Promise<Movie> {
  const pageNumber = 1 + Math.floor(await loadPageCount() * random())
  let { candidates } = await tmdb.discoverMovies(pageNumber)
  if (candidates.length === 0 && pageNumber > 1) {
    candidates = (await tmdb.discoverMovies(1)).candidates
  }

  const candidate = candidates[Math.floor(random() * candidates.length)]
  if (!candidate) {
    throw new TmdbError('no-result', 'No movie matches the criteria')
  }
  return tmdb.getMovie(candidate)
}

/** Picks a movie from a list. Tries other movies when TMDB no longer has usable data for one of them. */
export async function getRandomMovieFromList(
  tmdb: TmdbClient,
  movies: MovieListEntry[],
  random: () => number = Math.random,
): Promise<Movie> {
  const remaining = [...movies]

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const [entry] = remaining.splice(Math.floor(random() * remaining.length), 1)
    if (!entry) break

    try {
      return await tmdb.getMovie({ id: entry.id })
    }
    catch (error) {
      const isMovieUnusable = error instanceof TmdbError && ['no-result', 'invalid-response'].includes(error.code)
      if (!isMovieUnusable) throw error
    }
  }
  throw new TmdbError('no-result', 'No usable movie left in the list')
}
