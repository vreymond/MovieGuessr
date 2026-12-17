import { describe, expect, it } from 'vitest'
import { computePoints } from '../../shared/game/points'

const DURATION = 90_000

describe('computePoints', () => {
  it.each([
    ['easy', 100, 75, 50],
    ['medium', 200, 150, 100],
    ['hard', 300, 225, 150],
    ['very-hard', 400, 300, 200],
  ] as const)('gives %s points from %i down to %i then %i', (level, immediate, halfTime, lastSecond) => {
    expect(computePoints(level, 0, DURATION)).toBe(immediate)
    expect(computePoints(level, DURATION / 2, DURATION)).toBe(halfTime)
    expect(computePoints(level, DURATION, DURATION)).toBe(lastSecond)
  })

  it('rounds to the nearest 5', () => {
    expect(computePoints('easy', 30_000, DURATION)).toBe(85)
  })

  it('never leaves the range, even with a wrong clock', () => {
    expect(computePoints('easy', -5_000, DURATION)).toBe(100)
    expect(computePoints('easy', DURATION * 3, DURATION)).toBe(50)
  })
})
