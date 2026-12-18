import { getElapsedMs } from '#shared/game/timer'

/**
 * Remaining time, computed from the start date instead of counting ticks.
 * It stays right when the phone was locked or the page reloaded in the meantime.
 * Client only.
 */
export function useCountdown(startedAt: number, durationMs: number) {
  const now = ref(Date.now())
  const remainingMs = computed(() => durationMs - getElapsedMs(startedAt, durationMs, now.value))

  function update() {
    now.value = Date.now()
  }

  const timer = setInterval(update, 100)
  // Browsers slow timers down in hidden pages: update at once on return.
  document.addEventListener('visibilitychange', update)
  onScopeDispose(() => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', update)
  })

  return remainingMs
}
