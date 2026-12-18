import { MAX_EXCLUDED_MOVIES } from '#shared/types/movie-level'

/** Reads a comma-separated list of TMDB movie ids. Returns `null` when it is not valid. */
export function parseMovieIds(value: unknown): Set<number> | null {
  if (value === undefined || value === '') return new Set()
  if (typeof value !== 'string') return null

  // One more than the maximum is enough to refuse the list, whatever its real length.
  const ids = value.split(',', MAX_EXCLUDED_MOVIES + 1)
  const isValid = ids.length <= MAX_EXCLUDED_MOVIES && ids.every(id => /^[1-9]\d{0,9}$/.test(id))
  return isValid ? new Set(ids.map(Number)) : null
}
