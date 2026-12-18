import { describe, expect, it } from 'vitest'
import { getElapsedMs } from '../../shared/game/timer'

describe('getElapsedMs', () => {
  it.each([
    ['during the round', 1_500, 500],
    ['after the end', 99_000, 60_000],
    ['when the clock went back', 0, 0],
  ])('gives the time played %s', (_, now, elapsed) => {
    expect(getElapsedMs(1_000, 60_000, now)).toBe(elapsed)
  })
})
