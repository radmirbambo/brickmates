// Two voices on a small island. Each bar holds eight swung eighths in D major.
// Uppercase D–B are in octave 4, C is C♯5, lowercase starts at D5. All Fs are sharp.
const pitches = { D: 62, E: 64, F: 66, G: 67, A: 69, B: 71, C: 73, d: 74, e: 76, f: 78, g: 79, a: 81 }
const keys = [62, 64, 66, 69, 71]
const chords = {
  // Bass followed by the four strings, in strumming order.
  D: [38, 57, 62, 66, 69],
  D6: [38, 59, 62, 66, 69],
  G: [43, 59, 62, 67, 71],
  G9: [43, 59, 62, 66, 69],
  Bm: [47, 57, 62, 66, 71],
  'F#m': [42, 57, 61, 64, 69],
  Em: [40, 59, 62, 64, 67],
  A: [45, 57, 61, 64, 69],
  A7: [45, 57, 61, 64, 67],
  Asus: [45, 57, 62, 64, 69]
}
const score = {
  title: {
    bpm: 79,
    bars: [
      ['D6', 'A..Bd..A'],
      ['G9', 'B...A.F.'],
      ['Em', '..E.G..B'],
      ['Asus', 'A.....E.'],
      ['Bm', 'F..AB..d'],
      ['G9', 'e..d..B.'],
      ['Asus', 'A..FE...'],
      ['D', 'D.......']
    ]
  },
  day: {
    bpm: 94,
    bars: [
      ['D6', 'F..AB.A.'],
      ['G', '..B.d..B'],
      ['D', 'A..F..D.'],
      ['A', 'E.......'],
      ['Bm', '.F.AB..d'],
      ['G9', 'e..d..B.'],
      ['Em', 'G..EB..G'],
      ['A7', 'E.....C.'],
      ['D', 'd..ef..d'],
      ['F#m', '.C..A...'],
      ['G9', 'B..d..B.'],
      ['D', 'A...F.A.'],
      ['Em', '..E.G..B'],
      ['G', 'd..B..G.'],
      ['Asus', 'A..FE...'],
      ['D6', 'D.....E.']
    ]
  },
  dusk: {
    bpm: 76,
    bars: [
      ['G9', 'B...A..F'],
      ['D', '..A.d...'],
      ['Em', 'e..dB...'],
      ['Bm', 'F.......'],
      ['G9', '..B.A..F'],
      ['D', 'A..d..A.'],
      ['Em', 'G...E...'],
      ['Asus', 'D...E...'],
      ['Bm', 'F..AB..d'],
      ['F#m', 'C...A...'],
      ['G9', '..B.d..e'],
      ['D', 'f...d...'],
      ['G', 'B..AG...'],
      ['Em', '..E.G..B'],
      ['Asus', 'A..FE...'],
      ['D6', 'D.......']
    ]
  },
  night: {
    bpm: 66,
    bars: [
      ['Bm', 'F...A..B'],
      ['G9', 'd.......'],
      ['D', '..A.F...'],
      ['Asus', 'E.......'],
      ['Em', 'G...B...'],
      ['G9', '..d...B.'],
      ['Asus', 'A...E...'],
      ['D6', 'D.......']
    ]
  },
  finale: {
    bpm: 86,
    bars: [
      ['D6', 'A..Bd..A'],
      ['G9', 'B..de..f'],
      ['Em', 'e..dB..G'],
      ['Asus', 'A.....E.'],
      ['Bm', 'F..AB..d'],
      ['G9', 'e..d..B.'],
      ['Em', 'G..B..d.'],
      ['A7', 'C...E.A.'],
      ['D', 'd..ef..a'],
      ['F#m', 'e...C...'],
      ['G', 'd..Bg..d'],
      ['Bm', 'f...d...'],
      ['G9', 'B..d..B.'],
      ['A', 'A..CE...'],
      ['D6', 'F..AD...'],
      ['D6', '........']
    ]
  }
}

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)

// Build short reusable instrument samples once. All partials have their own
// decay, so the mallet, string and metal tine lose brightness at different rates.
function makeSamples(ctx) {
  const rate = Math.min(ctx.sampleRate, 24000)
  let seed = 419
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return seed / 2147483648
  }
  function instrument(root, seconds, attack, partials, pick = 0) {
    const buffer = ctx.createBuffer(1, Math.ceil(rate * seconds), rate)
    const data = buffer.getChannelData(0)
    for (const [multiple, volume, decay] of partials) {
      const phase = (2 * Math.PI * hz(root) * multiple) / rate
      const fall = Math.exp(-1 / (rate * decay))
      // Recurrence for a damped sine. Only one sin/cos pair per partial.
      const a = 2 * Math.cos(phase) * fall,
        b = fall * fall
      let x = 0,
        y = Math.sin(phase) * volume * fall
      for (let i = 0; i < data.length; i++) {
        data[i] += x
        const next = a * y - b * x
        x = y
        y = next
      }
    }
    for (let i = 0; i < data.length; i++) {
      const t = i / rate
      if (pick && t < 0.02) data[i] += pick * noise() * (1 - t / 0.02) ** 3
      data[i] *= Math.min(1, t / attack, 12 * (seconds - t))
    }
    return { buffer, root }
  }
  const samples = {
    box: instrument(
      74,
      2.2,
      0.005,
      [
        [1, 0.66, 0.43],
        [2.004, 0.18, 0.29],
        [3.012, 0.085, 0.14],
        [5.42, 0.055, 0.048]
      ],
      0.06
    ),
    wood: instrument(
      69,
      1.2,
      0.003,
      [
        [1, 0.85, 0.22],
        [4.02, 0.18, 0.058],
        [9.86, 0.038, 0.023]
      ],
      0.09
    ),
    uke: instrument(
      64,
      1.25,
      0.0025,
      [
        [1, 0.56, 0.27],
        [2.002, 0.23, 0.16],
        [3.008, 0.135, 0.12],
        [4.018, 0.06, 0.059],
        [6.04, 0.035, 0.03]
      ],
      0.27
    ),
    bass: instrument(43, 1.55, 0.016, [
      [1, 0.65, 0.32],
      [2, 0.28, 0.25],
      [3.006, 0.1, 0.11]
    ]),
    air: instrument(64, 3.8, 0.42, [
      [0.997, 0.34, 1.8],
      [1.003, 0.34, 1.9],
      [2, 0.09, 1.1]
    ])
  }

  // Two independent swells drift in and out of phase on opposite shores.
  const surf = [5.71, 7.13].map((seconds) => {
    const buffer = ctx.createBuffer(1, Math.round(12000 * seconds), 12000)
    const data = buffer.getChannelData(0)
    let low = 0,
      mid = 0
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length
      const white = noise()
      low += 0.063 * (white - low)
      mid += 0.48 * (white - mid)
      const swell = t * (1 - t) * (1 - t) * 6.75
      data[i] = swell * (low + 0.16 * swell * mid)
    }
    return buffer
  })
  const sand = ctx.createBuffer(1, Math.ceil(rate * 0.7), rate)
  const data = sand.getChannelData(0)
  let smooth = 0
  for (let i = 0; i < data.length; i++) {
    smooth += 0.4 * (noise() - smooth)
    data[i] = smooth
  }
  return { ...samples, surf, sand }
}

export function createAudio() {
  let ctx, bank, output, room, music, interval, suspendTimer
  let selected = 'title',
    playing,
    nextAt,
    tick = 0,
    foot = 0
  let requested = false,
    muted = false,
    paused = false,
    disposed = false
  const last = new Map()
  const page = globalThis.document
  const enabled = () => ctx && !disposed && !muted && !paused && !page?.hidden

  function bus(to, volume, pan = 0) {
    const gain = ctx.createGain()
    gain.gain.value = volume
    if (pan && ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner()
      panner.pan.value = pan
      gain.connect(panner)
      panner.connect(to)
    } else gain.connect(to)
    return gain
  }

  function fade(node, volume, seconds) {
    const param = node.gain
    const now = ctx.currentTime
    param.cancelScheduledValues(now)
    param.setTargetAtTime(volume, now, seconds / 4.5)
  }

  function sample(buffer, to, at, rate = 1, loop = false) {
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.playbackRate.value = rate
    src.loop = loop
    src.connect(to)
    src.start(at)
    return src
  }

  function note(voice, key, at, level, pan, to = output) {
    const { buffer, root } = bank[voice]
    sample(buffer, bus(to, level, pan), at, 2 ** ((key - root) / 12))
  }

  function rustle(at, length, level, pan, rate = 1, to = output) {
    const gain = bus(to, 0, pan)
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(level, at + length * 0.16)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
    sample(bank.sand, gain, at, rate).stop(at + length)
  }

  function glide(at, length, level, frequencies, attack = 0.004, pan = 0) {
    const tone = ctx.createOscillator()
    const gain = bus(output, 0, pan)
    tone.frequency.setValueAtTime(frequencies[0], at)
    frequencies.slice(1).forEach((frequency, i) => {
      tone.frequency.exponentialRampToValueAtTime(frequency, at + (length * (i + 1)) / (frequencies.length - 1))
    })
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(level, at + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
    tone.connect(gain)
    tone.start(at)
    tone.stop(at + length)
  }

  function beat(at) {
    const { bars, bpm } = score[playing]
    const bar = Math.floor(tick / 8) % bars.length
    const slot = tick % 8
    const [harmony, phrase] = bars[bar]
    const [root, ...strings] = chords[harmony]
    const lead = pitches[phrase[slot]]
    const bright = playing === 'day' || playing === 'finale'
    const night = playing === 'night'
    const answer = bar % 4 >= 2
    const eighth = 30 / bpm

    if (slot === 0) {
      note('bass', root, at, night ? 0.075 : 0.113, 0, music)
      if (playing !== 'day') {
        note('air', strings[0], at, 0.061, -0.32, music)
        note('air', strings[2], at + 0.07, 0.047, 0.32, music)
      }
    }
    if (slot === 4 && bright && bar % 4 !== 3) note('bass', root + 7, at, 0.064, 0, music)

    // A thumb stroke and a quieter upstroke, or sparse fingerpicking after dark.
    if (bright) {
      if (slot === 0 || slot === 3 || (slot === 5 && bar % 2)) {
        const up = slot === 3
        strings.forEach((key, i) => {
          note('uke', key, at + (up ? 3 - i : i) * 0.016, up ? 0.027 : 0.039, -0.29, music)
        })
      }
      if (slot % 2) rustle(at, 0.098, slot === 3 ? 0.039 : 0.023, 0.38, 1.48, music)
      if (slot === 2 || slot === 6) note('wood', strings[2] - 12, at, 0.033, 0.2, music)
    } else {
      const string = (night ? [0, , , , 2] : [0, , 2, , 1, , 3])[slot]
      if (string !== undefined) note('uke', strings[string], at + 0.016, night ? 0.031 : 0.055, -0.3, music)
    }

    if (lead) {
      const metal = night || (playing === 'day' ? answer : !answer)
      const level = night ? 0.063 : metal ? 0.088 : 0.097
      const time = at + (slot % 2 ? 0.008 : 0)
      note(metal ? 'box' : 'wood', lead, time, level * (slot % 2 ? 0.86 : 1), answer ? -0.14 : 0.18, music)
      if (playing === 'finale' && slot % 2 === 0) {
        note(metal ? 'wood' : 'box', lead - 12, time + 0.025, 0.041, -0.19, music)
      }
    } else if (slot === 6 && bar % 4 === 3 && !night) {
      note('box', strings[2] + 12, at, 0.036, 0.37, music)
    }
    // The long-short pair has one beat of exact duration.
    nextAt = at + eighth * (slot % 2 ? 0.91 : 1.09)
    tick++
  }

  function schedule() {
    if (!enabled()) return
    const now = ctx.currentTime
    if (playing !== selected) {
      if (music) fade(music, 0, 0.56)
      music = bus(room, 0)
      fade(music, 1, 0.48)
      playing = selected
      nextAt = now + 0.115
      tick = 0
    }
    // Never replay a backlog after a stalled frame or interrupted audio device.
    if (nextAt < now) nextAt = now + 0.02
    while (nextAt < now + 0.28) beat(nextAt)
  }

  function play(name, optionNumber = 0) {
    if (!enabled()) return
    const at = ctx.currentTime
    const option = Math.max(0, Math.min(4, Math.trunc(optionNumber) || 0))
    const id = name === 'note' ? name + option : name
    if (at - (last.get(id) ?? -1) < (name === 'step' ? 0.083 : 0.035)) return
    const ring = (voice, notes, spacing, level) =>
      notes.forEach((key, i) => {
        note(voice, key, at + i * spacing, level, i % 2 ? 0.15 : -0.15)
      })
    function clack(time, pitch, strength) {
      glide(time, 0.052, 0.17 * strength, [pitch, pitch * 0.56])
      glide(time, 0.026, 0.08 * strength, [pitch * 3.4, pitch * 2.6], 0.001)
      rustle(time, 0.035, 0.19 * strength, 0, 1.12)
    }
    switch (name) {
      case 'click':
        clack(at, 815, 0.6)
        break
      case 'back':
        ring('wood', [69, 64], 0.063, 0.106)
        break
      case 'change':
        clack(at, 660, 0.44)
        note('uke', 69, at + 0.018, 0.128, 0.1)
        break
      case 'start':
        ring('wood', [62, 69, 71], 0.091, 0.125)
        note('box', 74, at + 0.29, 0.14, 0.11)
        break
      case 'step': {
        const pan = ++foot % 2 ? -0.16 : 0.16
        rustle(at, 0.105, 0.076, pan, 0.31 + 0.04 * (foot % 3))
        glide(at, 0.083, 0.044, [163 + (foot % 4) * 9, 77], 0.007, pan)
        break
      }
      case 'pickup':
        ring('wood', [74, 81], 0.058, 0.128)
        break
      case 'snap':
        clack(at, 965, 0.69)
        clack(at + 0.021, 546, 1)
        glide(at + 0.019, 0.083, 0.086, [219, 106])
        note('uke', 74, at + 0.041, 0.091, 0.05)
        break
      case 'splash':
        rustle(at, 0.38, 0.25, -0.13, 0.52)
        glide(at, 0.155, 0.108, [343, 731], 0.015)
        glide(at + 0.076, 0.13, 0.073, [667, 1180], 0.012, 0.15)
        break
      case 'heart':
        ring('box', [71, 74, 78], 0.1, 0.122)
        break
      case 'note':
        note('wood', keys[option], at, 0.217, 0)
        note('box', keys[option] + 12, at + 0.011, 0.079, 0)
        break
      case 'error':
        ring('wood', [59, 57], 0.112, 0.125)
        break
      case 'success':
        ring('box', [69, 74, 76, 78, 81], 0.087, 0.123)
        break
      case 'page':
        rustle(at, 0.226, 0.108, -0.19, 0.68)
        rustle(at + 0.058, 0.16, 0.109, 0.19, 0.83)
        break
      case 'firework':
        glide(at, 0.28, 0.068, [577, 1120, 1670], 0.145, -0.24)
        glide(at + 0.24, 0.32, 0.174, [160, 62], 0.006)
        rustle(at + 0.236, 0.51, 0.23, 0.12, 0.63)
        ;[78, 81, 86, 83].forEach((key, i) =>
          note('box', key, at + 0.29 + 0.076 * i, 0.06, i % 2 ? 0.44 : -0.44)
        )
        break
      case 'meow':
        glide(at, 0.47, 0.112, [456, 765, 723, 483, 364], 0.146)
        glide(at, 0.4, 0.039, [912, 1530, 1310, 873], 0.115)
        break
      default:
        return
    }
    last.set(id, at)
  }

  function sync() {
    if (disposed) return
    if (!ctx) {
      if (requested) unlock()
      return
    }
    if (!enabled()) {
      if (interval === undefined) return
      clearInterval(interval)
      interval = undefined
      fade(output, 0, 0.024)
      suspendTimer = setTimeout(() => {
        if (!enabled() && !disposed) {
          // A second tap can arrive while the audio thread is suspending.
          ctx
            .suspend()
            .then(() => {
              if (enabled()) sync()
            })
            .catch(() => {})
        }
      }, 38)
      return
    }
    clearTimeout(suspendTimer)
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
    if (interval !== undefined) return
    fade(output, 0.21, 0.028)
    schedule()
    interval = setInterval(schedule, 90)
  }

  function unlock() {
    if (disposed) return
    requested = true
    if (muted || paused || page?.hidden) return
    if (!ctx) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Audio) return
      try {
        ctx = new Audio()
      } catch {
        return
      }

      // Leave headroom for simultaneous co-op actions and quickly repeated notes.
      const ceiling = ctx.createWaveShaper()
      ceiling.curve = Float32Array.from({ length: 1025 }, (_, i) => 0.8 * Math.tanh((i - 512) / 85))
      ceiling.connect(ctx.destination)
      output = bus(ceiling, 0)
      room = bus(output, 1)
      for (const [seconds, level, pan] of [
        [0.17, 0.12, -0.37],
        [0.315, 0.072, 0.41]
      ]) {
        const echo = ctx.createDelay()
        echo.delayTime.value = seconds
        room.connect(echo)
        echo.connect(bus(output, level, pan))
      }
      bank = makeSamples(ctx)
      const ocean = bus(output, 0)
      fade(ocean, 0.071, 1.8)
      sample(bank.surf[0], bus(ocean, 1, -0.68), ctx.currentTime, 1, true)
      sample(bank.surf[1], bus(ocean, 1, 0.68), ctx.currentTime, 1, true)
      page?.addEventListener('visibilitychange', sync)
    }
    sync()
  }

  function dispose() {
    if (disposed) return
    disposed = true
    page?.removeEventListener('visibilitychange', sync)
    clearInterval(interval)
    clearTimeout(suspendTimer)
    if (ctx) ctx.close().catch(() => {})
    ctx = bank = output = room = music = undefined
    last.clear()
  }

  return {
    unlock,
    mute(value) {
      muted = !!value
      sync()
    },
    pause(value) {
      paused = !!value
      sync()
    },
    scene(name) {
      if (!Object.hasOwn(score, name) || name === selected) return
      selected = name
      if (enabled()) schedule()
    },
    play,
    dispose
  }
}
