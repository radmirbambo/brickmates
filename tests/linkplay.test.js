import test from 'node:test'
import assert from 'node:assert/strict'
import { setTimeout as pause } from 'node:timers/promises'
import { openLink, readInvite } from '../src/linkplay.js'

const sample = 'ab'.repeat(32)

async function until(done) {
  for (let n = 0; n < 250; n++) {
    if (done()) return
    await pause(2)
  }
  assert.fail('Missing transport event')
}

// No external calls. Drive the signaling socket, data channel and timers by hand.
// Keep the actual Web Crypto operations so changed descriptions are rejected.
function fixture(t, gathering = 'complete') {
  const sockets = [],
    peers = [],
    timers = new Set()
  function replace(name, value) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { value, configurable: true })
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original)
      else delete globalThis[name]
    })
  }
  replace('location', new URL('https://example.test/game/?private=1#old'))
  replace(
    'WebSocket',
    class {
      sent = []
      constructor(url) {
        this.id = new URL(url).searchParams.get('id')
        sockets.push(this)
      }
      receive(message) {
        this.onmessage?.({ data: JSON.stringify(message) })
      }
      send(data) {
        this.sent.push({ ...JSON.parse(data), src: this.id })
      }
      close() {
        this.closed = true
      }
    }
  )
  replace(
    'RTCPeerConnection',
    class {
      iceGatheringState = gathering
      localDescription = { sdp: 'test only' }
      constructor() {
        peers.push(this)
      }
      createDataChannel(label) {
        this.channel = {
          label,
          bufferedAmount: 0,
          readyState: 'open',
          sent: [],
          send(data) {
            this.sent.push(data)
          },
          close() {
            this.closed = true
          }
        }
        return this.channel
      }
      async setRemoteDescription(sdp) {
        this.remote = sdp
      }
      async setLocalDescription() {}
      close() {
        this.closed = true
      }
    }
  )
  for (const kind of ['Timeout', 'Interval']) {
    t.mock.method(globalThis, 'set' + kind, (run, ms) => {
      const timer = { run, ms }
      timers.add(timer)
      return timer
    })
    t.mock.method(globalThis, 'clear' + kind, (timer) => timers.delete(timer))
  }
  function fire(ms) {
    const timer = [...timers].find((item) => item.ms === ms)
    assert.ok(timer, 'Timer ' + ms)
    timers.delete(timer)
    timer.run()
  }
  function start(invite) {
    const states = [],
      inbox = []
    const link = openLink({
      invite,
      onState: (state, detail) => states.push([state, detail]),
      onMessage: (message) => inbox.push(message)
    })
    t.after(link.close)
    return { ...link, states, inbox }
  }
  return { start, peers, sockets, timers, fire }
}

test('only the exact fragment can invite a guest, parsing and early cancellation are offline', async (t) => {
  const { start, sockets, timers } = fixture(t)
  assert.equal(readInvite('#join=' + sample), sample)
  for (const hash of [
    '#join=',
    sample,
    '#join=' + sample + '&x',
    '#join=' + sample.slice(1),
    '#other=' + sample
  ]) {
    assert.equal(readInvite(hash), null)
  }
  const link = start()
  link.close()
  link.close()
  const bad = start('bad')
  await pause(0)
  assert.deepEqual(link.states, [['closed', 'cancelled']])
  assert.deepEqual(bad.states.at(-1), ['closed', 'invalid'])
  assert.equal(sockets.length + timers.size, 0)
})

test('unsupported browser', async () => {
  if (globalThis.RTCPeerConnection) return
  const states = []
  openLink({ onState: (state, detail) => states.push([state, detail]) })
  await pause(0)
  assert.deepEqual(states.at(-1), ['closed', 'unsupported'])
})

test('network refusal, setup timeout and unused invitation expiry close once and unsubscribe', async (t) => {
  const { start, sockets, timers, fire } = fixture(t)
  for (const action of ['refuse', 'connect', 'wait']) {
    const index = sockets.length
    const link = start()
    await until(() => sockets[index])
    const ws = sockets[index]
    if (action === 'refuse') ws.onerror()
    if (action === 'connect') fire(15000)
    if (action === 'wait') {
      ws.receive({ type: 'OPEN' })
      const url = new URL(link.states.at(-1)[1])
      assert.equal(url.search, '')
      assert.equal(url.pathname, '/game/')
      assert.ok(readInvite(url.hash))
      fire(300000)
    }
    link.close()
    assert.deepEqual(link.states.at(-1), ['closed', action === 'refuse' ? 'unavailable' : 'timeout'])
    assert.equal(link.states.filter(([s]) => s === 'closed').length, 1)
    assert.ok(ws.closed && !ws.onerror && !ws.onmessage && !ws.onclose)
    assert.equal(timers.size, 0)
  }
})

test('cancel while collecting candidates, no late offer or listeners', async (t) => {
  const { start, sockets, peers, timers } = fixture(t, 'gathering')
  const link = start(sample)
  await until(() => sockets[0])
  sockets[0].receive({ type: 'OPEN' })
  await until(() => peers[0].onicegatheringstatechange)
  link.close()
  await pause(0)
  assert.equal(sockets[0].sent.length, 0)
  assert.equal(peers[0].onicegatheringstatechange, null)
  assert.ok(peers[0].closed && peers[0].channel.closed)
  assert.equal(timers.size, 0)
})

test('expired invitation and unreachable guest have bounded waits', async (t) => {
  const { start, sockets, timers, fire } = fixture(t)
  for (const reason of ['unavailable', 'timeout']) {
    const index = sockets.length
    const link = start(sample)
    await until(() => sockets[index])
    const ws = sockets[index]
    ws.receive({ type: 'OPEN' })
    await until(() => ws.sent.length)
    if (reason === 'timeout') fire(25000)
    else ws.receive({ type: 'EXPIRE', src: ws.sent[0].dst })
    assert.deepEqual(link.states.at(-1), ['closed', reason])
    assert.equal(timers.size, 0)
  }
})

test('authenticated pairing, duplicate offers, byte bounds, backpressure and disconnect', async (t) => {
  const { start, sockets, peers, timers, fire } = fixture(t)
  const host = start()
  assert.equal(host.send({}), false)
  await until(() => sockets[0])
  sockets[0].receive({ type: 'OPEN' })
  const token = readInvite(new URL(host.states.at(-1)[1]).hash)
  start(token)
  await until(() => sockets[1])
  sockets[1].receive({ type: 'OPEN' })
  await until(() => sockets[1].sent.length)
  const offer = sockets[1].sent[0]
  assert.equal(JSON.stringify(offer).includes(token.slice(32)), false)
  const changed = structuredClone(offer)
  changed.payload.sdp.sdp = 'different'
  sockets[0].receive(changed)
  sockets[0].receive(offer)
  sockets[0].receive(offer)
  await until(() => sockets[0].sent.length)
  assert.equal(peers.length, 2)
  assert.equal(peers[1].remote.sdp, 'test only')
  sockets[1].receive(sockets[0].sent[0])
  await until(() => peers[0].remote)
  const pc = peers[1],
    channel = pc.channel
  for (const peer of peers) peer.channel.onopen()
  assert.ok(sockets.every((ws) => ws.closed))
  assert.equal(timers.size, 0)
  const fits = 'Я'.repeat(8191),
    tooBig = fits + 'Я'
  assert.equal(host.send(fits), true)
  assert.equal(host.send(tooBig), false)
  assert.equal(host.send(1n), false)
  channel.bufferedAmount = 65536
  assert.equal(host.send({ x: 1 }), false)
  for (const data of [1, '{', JSON.stringify(tooBig), '{"x":2}']) channel.onmessage({ data })
  assert.deepEqual(host.inbox, [{ x: 2 }])
  pc.iceConnectionState = 'disconnected'
  pc.oniceconnectionstatechange()
  pc.iceConnectionState = 'connected'
  pc.oniceconnectionstatechange()
  assert.equal(timers.size, 0)
  pc.iceConnectionState = 'disconnected'
  pc.oniceconnectionstatechange()
  fire(10000)
  assert.deepEqual(host.states.at(-1), ['closed', 'disconnected'])
  assert.ok(pc.closed && !pc.oniceconnectionstatechange && !pc.ondatachannel)
  assert.ok(channel.closed && !channel.onmessage && !channel.onopen && !channel.onerror && !channel.onclose)
  assert.equal(host.send({}), false)
})
