export type MovieState = 'loading' | 'ready' | 'empty' | 'offline' | 'error'

/** Random movie, loaded with the page and replaced on demand. */
export async function useRandomMovie() {
  const { data: movie, error, status, refresh } = await useFetch('/api/movies/random')

  const state = computed<MovieState>(() => {
    if (status.value === 'pending') return 'loading'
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
