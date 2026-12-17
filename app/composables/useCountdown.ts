/**
 * Remaining time, computed from the start date.
 * It stays right when the phone was locked or the page reloaded in the meantime.
 * Client only.
 */
export function useCountdown(startedAt: number, durationMs: number) {
  const now = ref(Date.now())
  const remainingMs = computed(() => Math.min(Math.max(startedAt + durationMs - now.value, 0), durationMs))

  function update() {
    now.value = Date.now()
  }

  const timer = setInterval(update, 100)
  document.addEventListener('visibilitychange', update)
  onScopeDispose(() => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', update)
  })

  return remainingMs
}
