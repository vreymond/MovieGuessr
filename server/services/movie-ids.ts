/** The application sends up to 250 ids. */
const MAX_IDS = 300

/** Reads a comma-separated list of TMDB movie ids. Returns `null` when it is not valid. */
export function parseMovieIds(value: unknown): Set<number> | null {
  if (value === undefined || value === '') return new Set()
  if (typeof value !== 'string') return null

  const ids = value.split(',', MAX_IDS + 1)
  return ids.length <= MAX_IDS && ids.every(id => /^[1-9]\d{0,9}$/.test(id)) ? new Set(ids.map(Number)) : null
}
