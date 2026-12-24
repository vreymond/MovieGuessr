/** Created by the first user action, and lost when the page reloads. */
let audio: AudioContext | undefined

/** Browsers only allow sounds after a user action: call this from a click, a tap, or a key press. */
export function enableSignals() {
  // The sound is optional: a device without it must still be able to play.
  if (!('AudioContext' in globalThis)) return
  audio ??= new AudioContext()
  void audio.resume()
}

/** Beeps and vibrates, where the device allows it. */
export function signal(durationMs: number, frequency = 880) {
  // Not supported by Safari.
  if ('vibrate' in navigator) navigator.vibrate(durationMs)

  if (!audio) return
  const oscillator = audio.createOscillator()
  const volume = audio.createGain()
  volume.gain.value = 0.2
  oscillator.frequency.value = frequency
  oscillator.connect(volume).connect(audio.destination)
  oscillator.start()
  oscillator.stop(audio.currentTime + durationMs / 1000)
}
