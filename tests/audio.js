// With npm start running, open /tests/audio.html in a foreground tab.
import { createAudio } from '../src/audio.js'

const scenes = ['title', 'day', 'dusk', 'night', 'finale']
const cues = [
  'click',
  'back',
  'change',
  'start',
  'step',
  'pickup',
  'snap',
  'splash',
  'heart',
  0,
  1,
  2,
  3,
  4,
  'error',
  'success',
  'page',
  'firework',
  'meow'
]

function expect(condition, message) {
  if (!condition) throw new Error(message)
}

// Substitute just the clock and timers during scheduling. Native Web Audio
// still creates, filters, pans, sums and renders every sample.
function render(effects) {
  const saved = { AudioContext, setInterval, clearInterval }
  const audio = createAudio()
  const target = new OfflineAudioContext(2, 25 * 24000, 24000)
  let time = 0,
    schedule,
    contexts = 0,
    closed = false
  const clock = new Proxy(target, {
    get(ctx, key) {
      if (key === 'currentTime') return time
      if (key === 'state') return 'running'
      if (key === 'close')
        return async () => {
          closed = true
        }
      const value = ctx[key]
      return typeof value === 'function' ? value.bind(ctx) : value
    }
  })
  function play(cue) {
    if (typeof cue === 'number') audio.play('note', cue)
    else audio.play(cue)
  }
  try {
    window.AudioContext = class {
      constructor() {
        contexts++
        return clock
      }
    }
    window.setInterval = (fn) => {
      schedule = fn
      return 1
    }
    window.clearInterval = () => {
      schedule = undefined
    }
    audio.scene('title')
    audio.play('click')
    expect(!contexts, 'Started before a gesture')
    audio.mute(true)
    audio.unlock()
    expect(!contexts, 'Created an audio context while muted')
    audio.mute(false)
    expect(contexts === 1 && schedule, 'Could not start after a muted first tap')
    audio.unlock()
    expect(contexts === 1 && schedule, 'Failed to unlock a single audio context')
    for (let frame = 0; frame < 500; frame++) {
      time = frame / 20
      if (frame % 100 === 0) audio.scene(scenes[frame / 100])
      schedule()
      if (effects && frame % 20 === 10 && frame < 380) play(cues[Math.floor(time)])
      if (effects && time >= 21 && time < 22) cues.forEach(play)
    }
    audio.pause(true)
    audio.mute(true)
    audio.pause(false)
    expect(!schedule, 'Resume overrode mute')
    audio.mute(false)
    expect(schedule, 'Did not resume')
    audio.dispose()
    audio.unlock()
    expect(!schedule && closed && contexts === 1, 'Disposed audio restarted')
  } finally {
    audio.dispose()
    Object.assign(window, saved)
  }
  return target.startRendering()
}

export async function checkAudio() {
  const music = await render(false)
  const mix = await render(true)
  const dry = music.getChannelData(0)
  const wet = mix.getChannelData(0)
  const peaks = {}
  for (let i = 0; i < cues.length; i++) {
    let peak = 0
    const start = (i + 0.5) * mix.sampleRate
    for (let j = start; j < start + 0.22 * mix.sampleRate; j++) {
      peak = Math.max(peak, Math.abs(wet[j] - dry[j]))
    }
    const key = typeof cues[i] === 'number' ? 'note' + cues[i] : cues[i]
    expect(peak > 0.015, key + ' is silent')
    peaks[key] = +peak.toFixed(3)
    if (typeof cues[i] === 'number') {
      const power = [293.665, 329.628, 369.994, 440, 493.883].map((frequency) => {
        let x = 0,
          y = 0
        const w = (2 * Math.PI * frequency) / mix.sampleRate
        for (let j = 0; j < 0.2 * mix.sampleRate; j++) {
          const signal = wet[start + j] - dry[start + j]
          x += signal * Math.cos(w * j)
          y += signal * Math.sin(w * j)
        }
        return x * x + y * y
      })
      expect(power.indexOf(Math.max(...power)) === cues[i], key + ' has the wrong pitch')
    }
  }
  let maximum = 0
  const rms = {}
  for (let i = 0; i < scenes.length; i++) {
    let power = 0
    const span = 5 * music.sampleRate
    for (let j = i * span; j < (i + 1) * span; j++) power += dry[j] ** 2
    rms[scenes[i]] = +Math.sqrt(power / span).toFixed(4)
    expect(rms[scenes[i]] > 0.01, scenes[i] + ' has no audible score')
  }
  for (let channel = 0; channel < 2; channel++) {
    for (const sample of mix.getChannelData(channel)) maximum = Math.max(maximum, Math.abs(sample))
  }
  expect(maximum < 0.81, 'Invalid samples or clipped output')
  return { rms, peaks, maximum }
}
