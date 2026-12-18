import { describe, expect, it } from 'vitest'
import { parseMovieIds } from '../../server/services/movie-ids'
import { MAX_EXCLUDED_MOVIES } from '../../shared/types/movie-level'

const list = (length: number) => Array.from({ length }, (_, index) => index + 1).join(',')

describe('parseMovieIds', () => {
  it.each([undefined, ''])('reads %j as an empty list', (value) => {
    expect(parseMovieIds(value)).toEqual(new Set())
  })

  it('reads ids', () => {
    expect(parseMovieIds('12,7,12')).toEqual(new Set([12, 7]))
    expect(parseMovieIds(list(MAX_EXCLUDED_MOVIES))?.size).toBe(MAX_EXCLUDED_MOVIES)
  })

  it.each(['a', '1,', '0', '-1', '1.5', '1e3', ' 1', '99999999999', ['1', '2'], list(MAX_EXCLUDED_MOVIES + 1)])('refuses %j', (value) => {
    expect(parseMovieIds(value)).toBeNull()
  })
})
