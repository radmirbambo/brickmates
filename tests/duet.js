// Open /tests/duet.html on the local game server. Each frame runs the same
// dialog as the game, with its own language and a simulated ordered link.
import { openDuet } from '../src/duet.js'
import { audio } from '../src/ui.js'

const result = document.querySelector('#result')
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
function check(condition, reason) {
  if (!condition) throw new Error(reason)
}

async function until(test) {
  const end = performance.now() + 15000
  while (!test()) {
    check(performance.now() < end, 'Timed out waiting for the next turn')
    await sleep(40)
  }
}

async function device(lang) {
  const frame = document.createElement('iframe')
  frame.style.cssText = 'width:50%;height:90vh;border:0'
  frame.src = './duet.html?device&lang=' + lang
  const loaded = new Promise((resolve) => {
    frame.onload = resolve
  })
  document.body.append(frame)
  await loaded
  const page = frame.contentWindow
  const find = (selector) => page.document.querySelector(selector)
  return {
    page,
    find,
    events: [],
    popup: find('dialog'),
    press(action) {
      find(
        typeof action === 'number' ? '.duet-key[data-tone="' + action + '"]' : '[data-act="' + action + '"]'
      ).click()
    },
    score() {
      return find('.duet-score').textContent
    },
    ready() {
      return find('[data-act="replay"]:not([hidden]):not(:disabled)')
    }
  }
}

async function run() {
  const devices = await Promise.all(['ru', 'en'].map(device))
  const [host, guest] = devices
  const sent = []
  const melody = [4, 2, 2, 3]
  function start(connected) {
    sent.length = 0
    devices.slice(0, connected ? 2 : 1).forEach((device, seat) => {
      device.events.length = 0
      const peer = connected
        ? {
            seat,
            send(data) {
              const packet = JSON.parse(JSON.stringify(data))
              const receiver = devices[1 - seat].control
              queueMicrotask(() => sent.push({ packet, accepted: receiver.receive(packet) }))
            }
          }
        : null
      device.control = device.page.startDuet({
        names: ['<b>Ruby</b>', '<img src="test">'],
        peer,
        onWin: (notes) => device.events.push(notes),
        onClose: () => device.events.push('close')
      })
    })
  }

  start(true)
  check(host.find('html').lang === 'ru' && guest.find('html').lang === 'en', 'Mixed locales')
  guest.press(2)
  check(!guest.score() && !sent.length, 'Guest could play before handoff')
  for (const notes of [[1], [1, 2, 3, '4'], [0, 1, 2, 5], [1, , 2, 3], [-1, 0, 0, 0]]) {
    check(!guest.control.receive({ op: 'melody', notes }), 'Accepted malformed melody')
  }
  melody.forEach(host.press)
  check(!sent.length, 'Sent the tune before handoff')
  host.press('pass')
  await until(() => sent.length > 0)
  check(!guest.control.receive(sent[0].packet), 'Accepted a second handoff')
  check(!host.control.receive({ op: 'ready', seq: 1 }), 'Skipped playback')
  await until(guest.ready)
  check(
    devices.every((d) => !d.find('bdi *')),
    'Player name injected markup'
  )
  const seq = sent.at(-1).packet.seq + 1
  for (const bad of [
    null,
    [],
    {},
    { op: 'win', seq },
    { op: 'key', seq, key: 5 },
    { op: 'key', seq, key: '4' },
    { op: 'key', seq, key: 4, progress: 4 },
    { op: 'key', seq: seq + 1, key: 4 },
    { op: 'key', seq: seq - 1, key: 4 }
  ]) {
    check(!host.control.receive(bad), 'Accepted an invalid or out-of-order event')
  }
  host.press(4)
  check(!host.score(), 'Host could answer for the guest')
  guest.press(4)
  guest.press(1)
  guest.press('hint')
  await Promise.resolve()
  check(
    devices.every((d) => d.score() === '5' && d.find('.suggested')?.textContent === '3'),
    'Hint mismatch'
  )
  guest.press('replay')
  await until(guest.ready)
  check(
    devices.every((d) => d.score() === '5'),
    'Replay lost the matching prefix'
  )
  melody.slice(1).forEach(guest.press)
  await until(() => devices.every((d) => !d.popup.open))
  check(
    sent.every((x) => x.accepted),
    'Dropped a valid packet'
  )
  check(
    devices.every((d) => JSON.stringify(d.events) === JSON.stringify([melody])),
    'Peers did not win exactly once'
  )
  check(!host.control.receive(sent.at(-1).packet), 'Repeated win')

  start(true)
  melody.forEach(host.press)
  host.press('pass')
  await until(() => sent.length >= 2)
  devices.forEach((d) => d.control.destroy())
  const before = sent.length
  await sleep(850)
  check(
    devices.every((d) => !d.popup.open && !d.events.length) && before === sent.length,
    'Destroy leaked a callback'
  )

  start(false)
  check(!host.control.receive({ op: 'melody', notes: melody }), 'Local game accepted a packet')
  for (const key of ['1', 'Backspace', '5', '3', '3', '4']) {
    host.popup.dispatchEvent(new host.page.KeyboardEvent('keydown', { key, bubbles: true }))
  }
  host.press('pass')
  await until(host.ready)
  melody.forEach(host.press)
  await until(() => !host.popup.open)
  check(JSON.stringify(host.events) === JSON.stringify([melody]) && !sent.length, 'Local game failed')
  start(false)
  host.press('dismiss')
  check(host.events.join() === 'close', 'Close did not notify exactly once')
  return 'PASS · two locales, both turns, packet order, errors, hints, replay, cleanup and local keyboard'
}

if (new URLSearchParams(location.search).has('device')) {
  result.hidden = true
  audio.mute(true)
  window.startDuet = openDuet
} else {
  try {
    result.textContent = await run()
  } catch (error) {
    result.textContent = 'FAIL\n' + error + '\n' + error.stack
    throw error
  }
}
