import test from 'node:test'
import assert from 'node:assert/strict'
import { cast } from '../src/actors.js'
import { route } from '../src/path.js'
import { makeWriter, readSave } from '../src/saves.js'
import { together, frameData } from '../src/together.js'
import {
  W,
  H,
  point,
  ground,
  legal,
  occupied,
  parcel,
  pads,
  garden,
  stage,
  doorstep,
  locks,
  shells,
  onString,
  activePoints,
  affordances,
  distance,
  hydrate,
  newState
} from '../src/world.js'

const pair = [
  { id: 0, name: 'Rae' },
  { id: 1, name: 'Тим' }
]
test('every character can be picked first and the two heroes keep their own names', () => {
  assert.equal(cast.length, 16)
  const labels = new Set()
  for (const [id, p] of cast.entries()) {
    assert.ok(p.en && p.ru)
    labels.add(p.en)
    for (const partner of cast.keys()) {
      if (partner === id) continue
      const heroes = [
        { id, name: 'Lee' },
        { id: partner, name: 'Ян' }
      ]
      const raw = newState(heroes)
      assert.deepEqual(hydrate(raw, heroes), raw)
    }
  }
  assert.equal(labels.size, cast.length)
})
test('the two bridges unlock in order; closed channels are not walkable', () => {
  const start = newState(pair).heroes[0]
  for (const [step, p, wanted] of [
    [0, garden[0], false],
    [1, garden[0], false],
    [2, garden[0], true],
    [2, stage[0], false],
    [3, stage[0], true]
  ]) {
    const path = route(start, p, step)
    assert.equal(distance(path.at(-1) || start, p) < 4, wanted)
  }
  assert.ok(!legal(191, 213, 1) && legal(191, 213, 2))
  assert.ok(!legal(455, 213, 2) && legal(455, 213, 3))
})
test('all story destinations and collectibles are reachable without entering the sea', () => {
  const start = newState(pair).heroes[0]
  for (const step of [0, 1, 2, 3, 4, 5, 6]) {
    const s = { ...newState(pair), step }
    for (const dest of activePoints(s)) {
      const path = route(start, dest, step)
      assert.ok(path.length > 0)
      assert.ok(path.every((p) => legal(p.x, p.y, step)))
      assert.ok(distance(path.at(-1), dest) < 2)
    }
  }
  for (const shell of shells) assert.ok(distance(route(start, shell, 6).at(-1), shell) < 2)
  for (const p of [point(294, 374), point(293.91, 373.86)])
    assert.ok(distance(route(p, parcel, 0).at(-1), parcel) < 2)
})
test('a player can reach the next objective from scattered positions, including coastlines', () => {
  let seed = 591
  const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296
  const destinations = [[point(320, 299)], pads, garden, stage, [point(320, 171)], locks]
  for (let step = 0; step < destinations.length; step++) {
    const choices = destinations[step]
    for (let trial = 0; trial < 450; trial++) {
      let from
      do {
        from = point(Math.floor(random() * W), Math.floor(random() * H))
      } while (!legal(from.x, from.y, step) || ground(from.x, from.y) > (step < 2 ? 1 : step === 2 ? 2 : 3))
      const goal = choices[trial % choices.length]
      const way = route(from, goal, step)
      assert.ok(distance(way.at(-1) || from, goal) < 4, JSON.stringify({ from, goal, step }))
    }
  }
})
test('standing side by side cannot substitute for two switches or a taut thread', () => {
  assert.deepEqual(occupied(pads, pads), [true, true])
  assert.deepEqual(occupied(pads, pads.slice().reverse()), [false, false])
  assert.deepEqual(occupied(pads, [pads[0], pads[0]]), [true, false])
  assert(!onString(point(12, 13), point(10, 12), point(14, 16)))
  assert(onString(point(54, 35), point(32, 30), point(80, 32)))
  assert(!onString(point(110, 35), point(32, 30), point(80, 32)))
})
test('retired props do not stay interactive and cleared shells stay collected', () => {
  const s = newState(pair)
  assert.equal(affordances(s, 0).filter((p) => p.kind === 'parcel').length, 1)
  s.step = 3
  s.shells = [2, 0]
  assert.equal(affordances(s, 0).filter((p) => p.kind === 'parcel').length, 0)
  assert.deepEqual(
    affordances(s, 0)
      .filter((p) => p.kind === 'shell')
      .map((p) => p.i),
    [1]
  )
})
test('tolerate partial saves and restore only valid positions and items', () => {
  const raw = {
    ...newState(pair),
    step: 6,
    inside: true,
    heroes: [null, { x: 1e5, y: -20 }],
    decor: [2, -1, null],
    notes: [99],
    mosaic: 'abc',
    shells: [0, 0, -1, 2],
    variant: 4000
  }
  const restored = hydrate(raw, pair)
  assert.equal(restored.heroes[1].x, 198)
  assert.equal(restored.heroes[1].y, 96)
  assert.deepEqual(restored.notes, [])
  assert.deepEqual(restored.shells, [0, 2])
  assert.deepEqual(restored.decor, [2, 0, 0])
  assert.equal(restored.variant, 0)
  assert.equal(restored.mosaic, '')
  assert.deepEqual(hydrate(null, pair), newState(pair))
})
test('a stale tab cannot overwrite progress and unavailable storage is recoverable', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  let stored = null
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: { setItem: (_, value) => (stored = value), getItem: () => stored }
    })
    const a = makeWriter(),
      b = makeWriter()
    assert.equal(a({ step: 1 }), 'saved')
    assert.equal(b({ step: 0 }), 'changed')
    assert.equal(readSave().step, 1)
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw Error('no storage')
      }
    })
    assert.equal(makeWriter()({ step: 2 }), 'blocked')
    assert.equal(readSave('fallback'), 'fallback')
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})
test('a queue of motion updates cannot swallow the start of a duet', () => {
  const fx = { t: 1, pose: [], walk: [true, true], hugUntil: 0, catUntil: 0 }
  const state = newState(pair),
    remote = newState(pair),
    queue = []
  let deliver,
    active = false
  state.step = 3
  const host = together(
    { seat: 0, send: (msg) => !!queue.push(structuredClone(msg)), listen() {} },
    state,
    fx,
    { held: () => false, finale: () => false }
  )
  together(
    {
      seat: 1,
      send: () => true,
      listen: (fn) => {
        deliver = fn
      }
    },
    remote,
    fx,
    { hold() {}, snapshot() {}, open: () => (active = true) }
  )
  for (let i = 0; i < 90; i++) {
    state.heroes[0].x = 264 + i
    host.tick(0.102)
  }
  host.miniature('duet', () => ({}))
  queue.forEach(deliver)
  assert.equal(remote.step, 3)
  assert.equal(active, true)
  assert.equal(frameData({ state: { ...state, heroes: [null, null] }, at: 0 }, pair), null)
})
test('old clicks are not interpreted in a different room', () => {
  const s = newState(pair)
  s.step = 6
  let deliver,
    count = 0
  together(
    {
      seat: 0,
      listen: (fn) => {
        deliver = fn
      }
    },
    s,
    {},
    {
      busy: () => false,
      action() {
        count++
        s.inside = true
      }
    }
  )
  const click = { t: 'action', action: 'go', step: 6, inside: false }
  deliver(click)
  deliver(click)
  deliver({ t: 'action', action: 'go', step: 5, inside: true })
  assert.equal(count, 1)
})
