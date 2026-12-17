/** Keeps the screen on while the component is displayed, where the device allows it. */
export function useWakeLock() {
  let lock: WakeLockSentinel | undefined
  let isDisposed = false

  async function request() {
    if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return
    try {
      const newLock = await navigator.wakeLock.request('screen')
      if (isDisposed) await newLock.release()
      else lock = newLock
    }
    catch {
      // Refused by the device, for example to save battery. The timer does not depend on it.
    }
  }

  // The browser releases the lock each time the page is hidden.
  document.addEventListener('visibilitychange', request)
  onScopeDispose(() => {
    isDisposed = true
    document.removeEventListener('visibilitychange', request)
    void lock?.release()
  })
  void request()
}
