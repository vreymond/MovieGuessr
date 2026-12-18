import { describe, expect, it } from 'vitest'
import { MOVIE_LISTS } from '../../server/data/movie-lists'
import { MAX_EXCLUDED_MOVIES, MOVIE_LEVELS } from '../../shared/types/movie-level'

describe('movie lists', () => {
  it.each(MOVIE_LEVELS)('has enough valid movies in the %s list', (level) => {
    const movies = MOVIE_LISTS[level]
    const invalid = movies.filter(({ id, title, year }) =>
      !Number.isInteger(id) || id <= 0 || title.trim() === '' || !Number.isInteger(year) || year < 1890)

    expect(invalid).toEqual([])
    expect(movies.length).toBeGreaterThan(MAX_EXCLUDED_MOVIES)
  })

  it('puts each movie in a single level', () => {
    const ids = MOVIE_LEVELS.flatMap(level => MOVIE_LISTS[level].map(movie => movie.id))
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index)

    expect(duplicates).toEqual([])
  })
})
