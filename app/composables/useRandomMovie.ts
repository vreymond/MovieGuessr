/** Random movie, loaded with the page and replaced on demand. */
export async function useRandomMovie() {
  const { data: movie, status, refresh } = await useFetch('/api/movies/random')
  const isLoading = computed(() => status.value === 'pending')

  async function loadAnother() {
    if (!isLoading.value) await refresh()
  }

  return { movie, isLoading, loadAnother }
}
