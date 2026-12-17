let audio: AudioContext | undefined

/** Browsers only allow sounds after a user action: call this from a click. */
export function enableSignals() {
  audio ??= new AudioContext()
  void audio.resume()
}

/** Beeps and vibrates, where the device allows it. */
export function signal(durationMs: number, frequency = 880) {
  if (!audio) return
  const oscillator = audio.createOscillator()
  const volume = audio.createGain()
  volume.gain.value = 0.2
  oscillator.frequency.value = frequency
  oscillator.connect(volume).connect(audio.destination)
  oscillator.start()
  oscillator.stop(audio.currentTime + durationMs / 1000)

  // Not supported by Safari.
  if ('vibrate' in navigator) navigator.vibrate(durationMs)
}
