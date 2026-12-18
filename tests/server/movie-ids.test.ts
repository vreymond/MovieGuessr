import { describe, expect, it } from 'vitest'
import { parseMovieIds } from '../../server/services/movie-ids'

const list = (length: number) => Array.from({ length }, (_, index) => index + 1).join(',')

describe('parseMovieIds', () => {
  it.each([undefined, ''])('reads %j as an empty list', (value) => {
    expect(parseMovieIds(value)).toEqual(new Set())
  })

  it('reads ids', () => {
    expect(parseMovieIds('12,7,12')).toEqual(new Set([12, 7]))
    expect(parseMovieIds(list(300))?.size).toBe(300)
  })

  it.each(['a', '1,', '0', '-1', '1.5', '1e3', ' 1', '99999999999', ['1', '2'], list(301)])('refuses %j', (value) => {
    expect(parseMovieIds(value)).toBeNull()
  })
})
