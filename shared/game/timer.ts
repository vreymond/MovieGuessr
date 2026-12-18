/** Time played since the start, between 0 and the duration, even when the clock of the device changes. */
export const getElapsedMs = (startedAt: number, durationMs: number, now = Date.now()): number =>
  Math.min(Math.max(now - startedAt, 0), durationMs)
