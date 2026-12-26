// The host owns movement and progression. The visitor sends game actions,
// never keyboard events, DOM selectors or arbitrary state replacements.
import { hydrate, W, H } from './world.js'

const allowedPose = ['idle', 'wave', 'build', 'hug', 'cheer', 'sit']
const finite = (value, max) => Number.isFinite(value) && value >= 0 && value < max
export function frameData(packet, heroes) {
  const raw = packet?.state
  if (
    raw?.v !== 1 ||
    !Number.isInteger(raw.step) ||
    raw.step < 0 ||
    raw.step > 6 ||
    !Array.isArray(raw.heroes) ||
    raw.heroes.length !== 2 ||
    !raw.heroes.every((h) => finite(h?.x, W) && finite(h?.y, H)) ||
    !finite(packet.at, 1e7)
  )
    return null
  const s = hydrate(raw, heroes)
  s.selected = 1
  const poses = [0, 1].map((i) => {
    const pt = packet.pose?.[i]
    return pt && allowedPose.includes(pt.kind) && finite(pt.end, packet.at + 14)
      ? { kind: pt.kind, end: pt.end }
      : null
  })
  return {
    s,
    at: packet.at,
    pose: poses,
    walk: [!!packet.walk?.[0], !!packet.walk?.[1]],
    hug: finite(packet.hug, packet.at + 2) ? packet.hug : 0,
    cat: finite(packet.cat, packet.at + 3) ? packet.cat : 0,
    ending: packet.ending === true,
    hold: packet.hold === true
  }
}
export function together(channel, s, fx, handlers) {
  if (!channel) return null
  const { seat, send } = channel,
    guest = seat === 1
  const heroes = s.heroes.map(({ id, name }) => ({ id, name }))
  let epoch = 0,
    subgame = null,
    elapsed = 0,
    last = '',
    since = 0,
    stopped = false
  let budget = 48,
    prev = performance.now(),
    transition = 0,
    dest = null,
    hold = false
  function transmit(data) {
    if (stopped) return false
    // Two quick taps on “Go inside” must not map to “Go outside” on arrival.
    if (guest && ['action', 'tap', 'decor', 'keys'].includes(data.t)) {
      data = { ...data, step: s.step, inside: s.inside }
    }
    return send(data)
  }
  function sync(force = false) {
    if (guest || stopped) return
    const signature = [
      s.step,
      s.inside,
      s.night,
      ...s.heroes.flatMap((p) => [p.x, p.y, p.dir]),
      s.flies.length,
      s.shells.length,
      s.decor.join(''),
      s.mosaic,
      fx.hugUntil,
      fx.catUntil,
      fx.walk[0],
      fx.walk[1],
      handlers.held(),
      handlers.finale()
    ].join('/')
    if (!force && signature === last && since < 1.1) return
    if (
      transmit({
        t: 'frame',
        state: s,
        at: fx.t,
        pose: fx.pose,
        walk: fx.walk,
        hug: fx.hugUntil,
        cat: fx.catUntil,
        ending: handlers.finale(),
        hold: handlers.held()
      })
    ) {
      last = signature
      since = 0
    }
  }
  function miniature(kind, open, id) {
    if (subgame) subgame.destroy?.()
    if (!guest) {
      sync(true)
      epoch += 1
      transmit({ t: 'mini', id: epoch, kind })
    } else epoch = id
    const n = epoch
    subgame = open({ seat, send: (packet) => transmit({ t: 'turn', id: n, packet }) })
  }
  function done(cancel = false) {
    if (cancel && subgame) transmit({ t: 'stop', id: epoch })
    subgame = null
  }
  function disconnect() {
    if (stopped) return
    stopped = true
    subgame?.destroy?.()
    subgame = null
    handlers.leave()
  }
  function incoming(packet) {
    if (stopped || !packet || typeof packet !== 'object') return
    const { t, id } = packet
    // Background tabs can receive minutes of ordered events in a burst.
    // Never discard a phase transition or a turn behind movement packets.
    if (!guest && ['tap', 'action', 'decor', 'keys'].includes(t)) {
      if (packet.step !== s.step || packet.inside !== s.inside) return
      if (t !== 'keys' || packet.mask !== 0) {
        const now = performance.now()
        budget = Math.min(48, budget + (now - prev) * 0.08)
        prev = now
        if (budget < 1) return
        budget--
      }
    }
    if (t === 'turn' && subgame && id === epoch) {
      subgame.receive(packet.packet)
      return
    }
    if (t === 'stop' && subgame && id === epoch) {
      subgame.destroy()
      subgame = null
      handlers.cancel()
      return
    }
    if (guest) {
      if (t === 'frame') {
        const snap = frameData(packet, heroes)
        if (!snap) return
        const changed = s.inside !== snap.s.inside || s.step !== snap.s.step
        const old = s.heroes.map(({ x, y }) => ({ x, y }))
        Object.assign(s, snap.s)
        if (!changed) {
          dest = s.heroes.map(({ x, y }) => ({ x, y }))
          s.heroes.forEach((h, i) => Object.assign(h, old[i]))
          transition = 0.084
        } else {
          dest = null
          transition = 0
        }
        fx.t = snap.at
        fx.pose = snap.pose
        fx.walk = snap.walk
        fx.hugUntil = snap.hug
        fx.catUntil = snap.cat
        if (snap.hold !== hold) {
          hold = snap.hold
          handlers.hold(hold)
        }
        handlers.snapshot(changed, snap.ending)
        return
      }
      if (
        t === 'mini' &&
        Number.isInteger(id) &&
        id > epoch &&
        id < 1e7 &&
        ((packet.kind === 'duet' && s.step === 3) ||
          (packet.kind === 'roof' && s.step === 4) ||
          (packet.kind === 'mosaic' && s.inside))
      )
        handlers.open(packet.kind, id)
      if (t === 'piano' && s.inside) handlers.piano()
      if (t === 'endQuestion') handlers.finishQuestion()
      if (t === 'chest' && !subgame) handlers.chest()
      if (t === 'salute') handlers.salute()
      if (t === 'page' && Number.isInteger(packet.id) && id >= 0 && id < 6) handlers.read(id)
      if (t === 'question' && Number.isInteger(id) && id >= 0 && id < 10) handlers.ask(id)
      return
    }
    if (t === 'light') handlers.light()
    if (t === 'more' && Number.isInteger(id)) handlers.more(id)
    if (t === 'keys' && Number.isInteger(packet.mask) && packet.mask >= 0 && packet.mask <= 15)
      handlers.keys(packet.mask)
    if (handlers.busy()) return
    if (t === 'tap' && finite(packet.x, W) && finite(packet.y, H)) handlers.tap({ x: packet.x, y: packet.y })
    if (t === 'action' && ['go', 'hug', 'use', 'mosaic'].includes(packet.action)) handlers.action(packet.action)
    if (t === 'decor' && [0, 1, 2].includes(id) && s.inside) handlers.cycle(id)
  }
  channel.listen(incoming, disconnect)
  return {
    guest,
    seat,
    sync,
    miniature,
    done,
    transmit,
    close() {
      stopped = true
      subgame?.destroy?.()
      subgame = null
      channel.close()
    },
    tick(dt) {
      if (!guest) {
        since += dt
        elapsed += dt
        if (elapsed >= 0.09) {
          elapsed = 0
          sync()
        }
        return
      }
      if (!hold && !subgame) fx.t += dt
      if (transition > 0) {
        const f = Math.min(1, dt / transition)
        for (let i = 0; i < 2; i++) {
          const h = s.heroes[i]
          h.x += (dest[i].x - h.x) * f
          h.y += (dest[i].y - h.y) * f
        }
        transition = Math.max(0, transition - dt)
      }
    }
  }
}
