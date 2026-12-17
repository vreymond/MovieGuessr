import { getNextTurn, type GameSettings } from '#shared/game/game'

/** Below the size of the smallest level list, so that a movie is always left. */
const MAX_PLAYED_MOVIES = 250
const MOVIE_TIMEOUT_MS = 15_000

/** Current game, saved in the browser after each change. Client only. */
export function useGame() {
  const state = reactive(readSavedState())
  watch(state, writeSavedState)

  const isMovieLoading = ref(false)
  const movieError = ref('')
  const nextTurn = computed(() => state.game && getNextTurn(state.game))

  function start(settings: GameSettings) {
    state.lastSettings = settings
    state.game = { settings, results: [] }
    state.step = 'turn'
    state.round = null
  }

  function quit() {
    state.game = null
    state.round = null
    movieError.value = ''
  }

  /** Shows the movie of the turn, or replaces it once. */
  async function drawMovie() {
    const { game, round } = state
    if (!game || isMovieLoading.value || round?.isMovieChanged || round?.startedAt) return

    isMovieLoading.value = true
    movieError.value = ''
    try {
      const movie = await $fetch('/api/movies/random', {
        query: { level: game.settings.level, exclude: state.playedMovieIds.join(',') },
        timeout: MOVIE_TIMEOUT_MS,
      })
      // The players may have quit in the meantime.
      if (state.game !== game) return

      state.playedMovieIds = [...state.playedMovieIds, movie.id].slice(-MAX_PLAYED_MOVIES)
      state.round = { movie, isMovieChanged: round !== null, startedAt: null }
      state.step = 'movie'
    }
    catch {
      movieError.value = navigator.onLine
        ? 'Impossible de charger un film. Réessayez dans quelques instants.'
        : 'Vous êtes hors connexion. Réessayez une fois reconnecté.'
    }
    finally {
      isMovieLoading.value = false
    }
  }

  function startTimer() {
    if (!state.round || state.step !== 'movie' || isMovieLoading.value) return
    state.round.startedAt = Date.now()
    state.step = 'playing'
    movieError.value = ''
  }

  return { state, nextTurn, isMovieLoading, movieError, start, quit, drawMovie, startTimer }
}
