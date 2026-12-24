import { getNextTurn, isFinderScoring, type GameSettings } from '#shared/game/game'
import { getElapsedMs } from '#shared/game/timer'
import { MAX_EXCLUDED_MOVIES } from '#shared/types/movie-level'

/**
 * Current game, saved in the browser after each change. Client only.
 *
 * `state.step` goes through these values at each round:
 *
 *     turn ── drawMovie ──> movie ── startTimer ──> playing ── stopTimer ──> result ── endTurn ──> turn
 *
 * With three players or more, when the movie is found outside a tie-break, `finder` comes between `playing` and `result`:
 * `chooseFinder` goes on to the result, `resumeTimer` goes back to the timer.
 *
 * Each function does nothing when it does not apply to the current step,
 * so a button pressed twice cannot break the game.
 */
export function useGame() {
  const state = reactive(readSavedState())
  watch(state, writeSavedState)

  const isMovieLoading = ref(false)
  const movieError = ref('')
  const nextTurn = computed(() => state.game && getNextTurn(state.game))

  function start(settings: GameSettings) {
    Object.assign(state, NO_GAME)
    state.lastSettings = settings
    state.game = { settings, results: [] }
  }

  function quit() {
    Object.assign(state, NO_GAME)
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

      state.playedMovieIds = [...state.playedMovieIds, movie.id].slice(-MAX_EXCLUDED_MOVIES)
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

  /** Records the result of the current turn. The next turn is then deduced from the list of results. */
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
    const elapsedMs = getElapsedMs(round.startedAt, durationMs)

    // Finding a movie earns nothing during a tie-break, so there is no need to ask who did.
    if (found && isFinderScoring(game.settings) && nextTurn.value?.phase === 'regular') {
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
