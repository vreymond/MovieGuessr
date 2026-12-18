import { describe, expect, it } from 'vitest'
import { createRateLimiter } from '../../server/services/rate-limit'

describe('createRateLimiter', () => {
  it('refuses requests above the limit until the next period', () => {
    let time = 0
    const getSecondsToWait = createRateLimiter(2, 60_000, () => time)
    expect([getSecondsToWait('a'), getSecondsToWait('a')]).toEqual([0, 0])
    time = 45_000
    expect(getSecondsToWait('a')).toBe(15)
    time = 60_000
    expect(getSecondsToWait('a')).toBe(0)
  })

  it('counts each client separately', () => {
    const getSecondsToWait = createRateLimiter(1, 60_000, () => 0)
    expect(getSecondsToWait('a')).toBe(0)
    expect(getSecondsToWait('b')).toBe(0)
    expect(getSecondsToWait('a')).toBe(60)
  })
})
