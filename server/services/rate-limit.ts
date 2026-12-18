/**
 * Counts requests per client over fixed periods. Returns the seconds to wait, or 0 when the request is allowed.
 * The counters live in the memory of one server instance, and are dropped at each new period.
 */
export function createRateLimiter(maxRequests: number, periodMs: number, now: () => number = Date.now) {
  let counts = new Map<string, number>()
  let periodEnd = 0

  return (client: string): number => {
    const time = now()
    if (time >= periodEnd) {
      counts = new Map()
      periodEnd = time + periodMs
    }

    const count = (counts.get(client) ?? 0) + 1
    counts.set(client, count)
    return count > maxRequests ? Math.ceil((periodEnd - time) / 1000) : 0
  }
}
