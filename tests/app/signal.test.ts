import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const vibrate = vi.fn()
const startSound = vi.fn()

class FakeAudioContext {
  currentTime = 0
  destination = {}
  resume = vi.fn(async () => {})
  createGain = () => ({ gain: { value: 1 }, connect: vi.fn() })
  createOscillator = () => ({
    frequency: { value: 0 },
    connect: (node: unknown) => node,
    start: startSound,
    stop: vi.fn(),
  })
}

beforeEach(() => {
  // Same as a page reload: the module forgets its audio context.
  vi.resetModules()
  vi.stubGlobal('navigator', { vibrate })
  vi.stubGlobal('AudioContext', FakeAudioContext)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('signal', () => {
  it('vibrates even when the sound is not enabled', async () => {
    const { signal } = await import('../../app/utils/signal')
    signal(150)
    expect(vibrate).toHaveBeenCalledWith(150)
    expect(startSound).not.toHaveBeenCalled()
  })

  it('beeps and vibrates once the sound is enabled', async () => {
    const { enableSignals, signal } = await import('../../app/utils/signal')
    enableSignals()
    signal(800, 440)
    expect(vibrate).toHaveBeenCalledWith(800)
    expect(startSound).toHaveBeenCalledOnce()
  })

  it('does nothing on a device without vibration or sound', async () => {
    vi.stubGlobal('navigator', {})
    Reflect.deleteProperty(globalThis, 'AudioContext')
    const { enableSignals, signal } = await import('../../app/utils/signal')
    expect(enableSignals).not.toThrow()
    expect(() => signal(150)).not.toThrow()
  })
})
