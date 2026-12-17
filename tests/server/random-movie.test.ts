import { describe, expect, it, vi } from 'vitest'
import type { Movie } from '../../shared/types/movie'
import { getRandomMovie } from '../../server/services/random-movie'
import type { MovieCandidate, TmdbClient } from '../../server/services/tmdb'

/** Fake catalog: one list of movie ids per page. */
function catalog(...pages: number[][]) {
  return {
    discoverMovies: vi.fn<TmdbClient['discoverMovies']>(async page => ({
      candidates: (pages[page - 1] ?? []).map(id => ({ id, posterPath: `/${id}.jpg` })),
      totalPages: pages.length,
    })),
    getMovie: vi.fn<TmdbClient['getMovie']>(async ({ id }: MovieCandidate) => ({ id }) as Movie),
  }
}

/** Returns the given values in order, like successive Math.random() calls. */
const sequence = (...values: number[]) => () => values.shift() ?? 0

describe('getRandomMovie', () => {
  it('can pick any movie from any page', async () => {
    const tmdb = catalog([1, 2], [3, 4], [5, 6])
    const ids = []
    for (const page of [0, 0.5, 0.999]) {
      for (const position of [0, 0.999]) {
        ids.push((await getRandomMovie(tmdb, sequence(page, position))).id)
      }
    }
    expect(ids).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('does not load the first page twice', async () => {
    const tmdb = catalog([1], [2])
    await getRandomMovie(tmdb, sequence(0, 0))
    expect(tmdb.discoverMovies).toHaveBeenCalledTimes(1)
  })

  it('falls back to the first page when the picked page has no usable movie', async () => {
    await expect(getRandomMovie(catalog([1], []), sequence(0.9, 0))).resolves.toMatchObject({ id: 1 })
  })

  it('reports an empty catalog', async () => {
    await expect(getRandomMovie(catalog([]))).rejects.toMatchObject({ code: 'no-result' })
    await expect(getRandomMovie(catalog())).rejects.toMatchObject({ code: 'no-result' })
  })

  it('lets TMDB errors through', async () => {
    const tmdb = catalog([1])
    tmdb.getMovie.mockRejectedValue(new Error('boom'))
    await expect(getRandomMovie(tmdb)).rejects.toThrow('boom')
  })
})
