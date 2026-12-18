export type MovieState = 'loading' | 'ready' | 'empty' | 'offline' | 'error'

/** Random movie, loaded with the page and replaced on demand. */
export async function useRandomMovie() {
  const { data: movie, error, status, refresh } = await useFetch('/api/movies/random', {
    // Opens the page at once, with its loading screen, instead of waiting for the movie.
    lazy: true,
    timeout: MOVIE_TIMEOUT_MS,
  })

  const state = computed<MovieState>(() => {
    // Idle: the first request is about to start.
    if (status.value === 'pending' || status.value === 'idle') return 'loading'
    if (error.value) {
      if (error.value.statusCode === 404) return 'empty'
      return import.meta.client && !navigator.onLine ? 'offline' : 'error'
    }
    return movie.value ? 'ready' : 'empty'
  })

  async function loadAnother() {
    if (state.value !== 'loading') await refresh()
  }

  return { movie, state, loadAnother }
}
