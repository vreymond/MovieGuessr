import type { GameSettings } from '#shared/game/game'

/** Current game, saved in the browser after each change. Client only. */
export function useGame() {
  const state = reactive(readSavedState())
  watch(state, writeSavedState)

  function start(settings: GameSettings) {
    state.lastSettings = settings
    state.game = { settings, results: [] }
  }

  function quit() {
    state.game = null
  }

  return { state, start, quit }
}
