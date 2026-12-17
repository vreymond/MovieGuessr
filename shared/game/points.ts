import type { MovieLevel } from '../types/movie-level'

export const MAX_POINTS: Record<MovieLevel, number> = {
  'easy': 100,
  'medium': 200,
  'hard': 300,
  'very-hard': 400,
}

/** Points for a movie found: half for finding it, the other half melts with time. Rounded to the nearest 5. */
export function computePoints(level: MovieLevel, elapsedMs: number, durationMs: number): number {
  const remaining = 1 - Math.min(Math.max(elapsedMs / durationMs, 0), 1)
  return Math.round(MAX_POINTS[level] * (0.5 + 0.5 * remaining) / 5) * 5
}
