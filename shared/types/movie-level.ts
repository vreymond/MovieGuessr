/** How hard a movie is to mime, from easiest to hardest. Every level only contains well-known movies. */
export const MOVIE_LEVELS = ['easy', 'medium', 'hard', 'very-hard'] as const

export type MovieLevel = typeof MOVIE_LEVELS[number]

/**
 * Movies already played that the browser sends, and that the API accepts to skip.
 * Below the size of the smallest level list, so that a movie is always left.
 */
export const MAX_EXCLUDED_MOVIES = 250
