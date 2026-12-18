import { getNextTurn, type GameSettings } from '#shared/game/game'

/** Below the size of the smallest level list, so that a movie is always left. */
const MAX_PLAYED_MOVIES = 250
export const MOVIE_TIMEOUT_MS = 15_000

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
    // A movie may still be loading: the next game must not wait for it.
    isMovieLoading.value = false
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
      state.round = { movie, isMovieChanged: round !== null, startedAt: null, elapsedMs: null }
      state.step = 'movie'
    }
    catch {
      if (state.game !== game) return
      movieError.value = navigator.onLine
        ? 'Impossible de charger un film. Réessayez dans quelques instants.'
        : 'Vous êtes hors connexion. Réessayez une fois reconnecté.'
    }
    finally {
      if (state.game === game) isMovieLoading.value = false
    }
  }

  function startTimer() {
    if (!state.round || state.step !== 'movie' || isMovieLoading.value) return
    enableSignals()
    state.round.startedAt = Date.now()
    state.step = 'playing'
    movieError.value = ''
  }

  function finishRound(found: boolean, finder: number | null, elapsedMs: number) {
    const { game } = state
    if (!game || !nextTurn.value || nextTurn.value.phase === 'finished') return
    game.results.push({ participant: nextTurn.value.participant, found, finder, elapsedMs })
    state.step = 'result'
  }

  /** Changes who found the last movie. The time stays the one measured when the timer stopped. */
  function correctResult(found: boolean, finder: number | null) {
    const result = state.game?.results.at(-1)
    if (result && state.step === 'result') Object.assign(result, { found, finder })
  }

  function endTurn() {
    if (state.step !== 'result') return
    state.round = null
    state.step = 'turn'
  }

  /** Stops the timer: movie found, given up, or out of time. */
  function stopTimer(found: boolean) {
    const { game, round } = state
    if (!game || !round?.startedAt || state.step !== 'playing') return

    const durationMs = game.settings.durationSeconds * 1000
    const elapsedMs = Math.min(Math.max(Date.now() - round.startedAt, 0), durationMs)

    // Finding a movie earns nothing during a tie-break, so there is no need to ask who did.
    if (found && game.settings.mode === 'players' && nextTurn.value?.phase === 'regular') {
      round.elapsedMs = elapsedMs
      state.step = 'finder'
      return
    }
    finishRound(found, null, elapsedMs)
  }

  function chooseFinder(finder: number) {
    if (state.step === 'finder' && state.round?.elapsedMs != null) finishRound(true, finder, state.round.elapsedMs)
  }

  /** Back to the timer, which never stopped, when nobody found the movie after all. */
  function resumeTimer() {
    if (!state.round || state.step !== 'finder') return
    state.round.elapsedMs = null
    state.step = 'playing'
  }

  return {
    state,
    nextTurn,
    isMovieLoading,
    movieError,
    start,
    quit,
    drawMovie,
    startTimer,
    stopTimer,
    chooseFinder,
    resumeTimer,
    correctResult,
    endTurn,
  }
}
