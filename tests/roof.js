// Open /tests/roof.html with npm start. Two isolated documents stand in for
// two devices. The test transports plain data directly, with no room server.
import { openRoof } from '../src/roof.js'

const check = (ok, note) => {
  if (!ok) throw new Error(note)
}
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function player(lang) {
  const frame = document.createElement('iframe')
  frame.hidden = true
  const ready = new Promise((resolve) => {
    frame.onload = resolve
  })
  frame.src = './roof.html?player&lang=' + lang
  document.body.append(frame)
  await ready
  const page = frame.contentDocument
  const button = (a) => page.querySelector('[data-act="' + a + '"]')
  const click = (a) => button(a).click()
  const calls = [],
    packets = []
  let session
  return {
    calls,
    packets,
    click,
    button,
    open(seat) {
      calls.length = packets.length = 0
      session = frame.contentWindow.startRoof({
        names: ['<b>Ruby</b>', 'Finn & Kai'],
        peer: seat === undefined ? null : { seat, send: (packet) => packets.push(structuredClone(packet)) },
        onWin: (variant) => calls.push(variant),
        onClose: () => calls.push('close')
      })
    },
    active: () => page.querySelector('dialog').open,
    turn: () => page.querySelector('.roof-turn').textContent,
    destroy: () => session.destroy(),
    receive: (p) => session.receive(p),
    place(id) {
      click('piece' + id)
      click('slot' + id)
    },
    sendTo(other) {
      check(packets.length === 1, 'Unexpected packet count')
      const packet = packets.shift()
      check(other.receive(packet), 'Valid packet rejected')
      check(!other.receive(packet), 'Duplicate accepted')
      check(!other.packets.length, 'Packet echoed')
    }
  }
}

async function test() {
  const [host, guest] = await Promise.all([player('ru'), player('en')])
  for (let color = 0; color < 3; color++) {
    host.open()
    host.click('paint' + color)
    check(host.turn().includes('<b>Ruby</b>'), 'Name inserted as markup')
    host.click('piece1')
    host.click('slot2')
    check(host.button('undo').disabled, 'Mismatch consumed a turn')
    host.click('hint')
    host.click('slot1')
    check(host.turn().includes('Finn & Kai'), 'Turn did not advance')
    host.click('undo')
    for (const i of [3, 0, 1, 2, 5, 4]) host.place(i)
    await delay(390)
    check(!host.active() && host.calls.join() === String(color), 'Wrong local result')
  }

  host.open(0)
  guest.open(1)
  check(guest.button('paint1').disabled, 'Guest can choose the roof')
  host.click('paint0')
  host.sendTo(guest)
  check(host.turn().includes('Ваш ход') && guest.turn().includes('Waiting for'), 'First turn')
  const invalid = [
    null,
    [],
    {},
    { seq: 2, op: 'place', id: 0 },
    { seq: 1, op: 'place', id: '1' },
    { seq: 1, op: 'place', id: 6 },
    { seq: 1, op: 'place', id: -1 },
    { seq: 1, op: 'place', id: 0.5 },
    { seq: 1, op: 'paint', id: 1 },
    { seq: 1, op: 'undo', id: 1 },
    { seq: 1, op: 'unknown', id: 1 }
  ]
  for (const packet of invalid) check(!guest.receive(packet), 'Bad packet accepted')
  check(!host.receive({ seq: 1, op: 'place', id: 0 }), 'Out-of-turn placement')
  host.place(0)
  host.click('undo')
  host.sendTo(guest)
  check(guest.turn().includes('Your turn') && host.button('hint').disabled, 'Second turn')
  guest.click('undo')
  guest.sendTo(host)
  check(!host.button('piece0').disabled && guest.button('piece0').disabled, 'Undo missed the turn')

  for (const [i, id] of [2, 5, 1, 3, 0, 4].entries()) {
    const [a, b] = i % 2 ? [guest, host] : [host, guest]
    if (i === 2) {
      host.click('colors')
      host.sendTo(guest)
      host.click('paint2')
      host.sendTo(guest)
      check(host.button('piece2').disabled && host.button('piece5').disabled, 'Repaint lost moves')
    }
    a.place(id)
    a.sendTo(b)
  }
  await delay(390)
  for (const seat of [host, guest]) check(!seat.active() && seat.calls.join() === '2', 'Peer win mismatch')

  host.open(0)
  host.click('dismiss')
  check(host.calls.join() === 'close', 'Close was not reported')
  guest.open(1)
  guest.destroy()
  guest.destroy()
  check(
    !guest.active() && !guest.calls.length && !guest.receive({ seq: 0, op: 'paint', id: 0 }),
    'Destroy leaked'
  )

  host.open()
  host.click('paint0')
  for (let i = 0; i < 6; i++) host.place(i)
  host.destroy()
  await delay(390)
  check(!host.active() && !host.calls.length, 'Late win after destroy')
  return 'Local colors, turns, undo, hints, two locales, replay rejection, repaint, close and destroy'
}

if (new URL(location.href).searchParams.has('player')) {
  window.startRoof = openRoof
} else {
  const result = document.querySelector('#result')
  try {
    result.textContent = 'PASS\n' + (await test())
  } catch (error) {
    result.textContent = 'FAIL\n' + error + '\n' + error.stack
    throw error
  }
}
