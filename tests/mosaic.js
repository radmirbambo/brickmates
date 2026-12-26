// Run with npm start and visit /tests/mosaic.html. The two languages use
// separate documents. All packets are held locally until the test delivers them.
import { defaultMosaic, openMosaic } from '../src/mosaic.js'

const blank = '0'.repeat(96)
const check = (ok, msg) => {
  if (!ok) throw new Error(msg)
}
const tick = () => new Promise((resolve) => setTimeout(resolve, 100))

async function player(lang) {
  const frame = document.createElement('iframe')
  const ready = new Promise((resolve) => frame.addEventListener('ready', resolve, { once: true }))
  frame.hidden = true
  frame.src = './mosaic.html?player&lang=' + lang
  document.body.append(frame)
  await ready
  const doc = frame.contentDocument
  const events = [],
    packets = []
  let current, controller
  const button = (key) => doc.querySelector('[data-act="' + key + '"]')
  const click = (key) => button(key).click()
  return {
    events,
    packets,
    click,
    button,
    start(seat, value = blank) {
      controller?.destroy()
      packets.length = events.length = 0
      current = value
      controller = frame.contentWindow.startMosaic({
        value,
        peer:
          seat === undefined
            ? null
            : {
                seat,
                send(packet) {
                  packets.push(structuredClone(packet))
                  events.push('send')
                }
              },
        onChange(v) {
          check(/^[0-7]{96}$/.test(v) && v !== current, 'Duplicate or malformed change')
          events.push('change')
          current = v
        },
        onClose() {
          events.push('close')
        }
      })
      check(doc.querySelectorAll('[data-cell]').length === 96, 'Wrong grid size')
      check(doc.querySelector('h2').textContent === (lang === 'ru' ? 'Наша мозаика' : 'Our mosaic'), 'Locale')
    },
    paint(i, c) {
      click('paint' + c)
      doc.querySelector('[data-cell="' + i + '"]').click()
    },
    value: () => current,
    open: () => doc.querySelector('dialog').open,
    stop: () => controller.destroy(),
    accept: (packet) => controller.receive(packet),
    sendTo(other) {
      for (const packet of packets.splice(0)) {
        check(other.accept(packet), 'Rejected a valid packet')
        check(!other.accept(packet), 'Replayed a duplicate packet')
      }
    }
  }
}

async function test() {
  const [host, guest] = await Promise.all([player('ru'), player('en')])
  host.start(undefined, defaultMosaic)
  host.click('pattern0')
  check(!host.events.length, 'No-op generated an event')
  host.click('clear')
  for (let i = 1; i <= 7; i++) host.paint(i - 1, i)
  check(host.value().startsWith('1234567'), 'Missing palette colors')
  host.paint(0, 0)
  check(host.value().startsWith('0234567'), 'Eraser')
  host.click('undo')
  host.click('pattern1')
  const house = host.value()
  host.click('pattern2')
  check(house !== host.value(), 'Patterns did not change')
  host.click('undo')
  check(host.value() === house, 'Undo a pattern in one step')
  host.click('dismiss')
  host.stop()
  check(!host.open() && host.events.filter((e) => e === 'close').length === 1, 'Local dismissal')

  host.start(0)
  guest.start(1)
  const sync = async () => {
    guest.sendTo(host)
    await tick()
    host.sendTo(guest)
    check(host.value() === guest.value(), 'Devices diverged')
  }
  await sync()
  for (const bad of [
    null,
    [],
    {},
    { op: 'draw', n: 1, stroke: 1, cells: '8'.repeat(96) },
    { op: 'draw', n: 2, stroke: 1, cells: blank },
    { op: 'draw', n: 1, stroke: -1, cells: blank },
    { op: 'draw', n: 1, stroke: 1, cells: blank + '0' },
    { op: 'undo', n: 1, stroke: 1 }
  ]) {
    check(!host.accept(bad), 'Invalid guest edit')
  }
  check(!guest.accept({ op: 'board', n: 2, ack: 1, undo: 0, value: blank }), 'Ack ahead of sent edits')
  check(!guest.accept({ op: 'board', n: 2, ack: 0, undo: 0, value: '7'.repeat(97) }), 'Invalid snapshot')
  host.paint(4, 1)
  guest.paint(4, 2)
  host.sendTo(guest)
  check(guest.value()[4] === '2', 'Lost an unacknowledged brush mark')
  await sync()
  host.click('undo')
  await sync()
  check(host.value()[4] === '2', 'Undo erased a partner’s paint')
  guest.click('undo')
  await sync()
  check(host.value() === blank, 'Undo revived previously removed paint')

  guest.paint(6, 3)
  await sync()
  host.paint(23, 4)
  guest.paint(23, 4)
  guest.click('undo')
  await sync()
  check(guest.value()[6] === '3' && host.value()[23] === '4', 'Same-color race undid an older stroke')

  for (const [a, b] of [
    [host, guest],
    [guest, host]
  ]) {
    host.start(0)
    guest.start(1)
    await sync()
    a.paint(95, 7)
    a.click('done')
    check(a.events.slice(-2).join() === 'send,close', 'Closed before sending the last stroke')
    a.sendTo(b)
    b.stop()
    b.stop()
    await tick()
    check(!a.open() && !b.open() && !b.events.includes('close'), 'Silent teardown')
    check(a.value() === b.value() && b.value()[95] === '7', 'Lost the final stroke')
    check(!b.packets.length && !b.accept({ op: 'undo', n: 2, stroke: 1 }), 'Activity after teardown')
  }
  return 'Colors, templates, eraser, shared edits, invalid input, undo, simultaneous painting and immediate close'
}

if (new URL(location.href).searchParams.has('player')) {
  window.startMosaic = openMosaic
  window.frameElement?.dispatchEvent(new Event('ready'))
} else {
  const result = document.querySelector('#result')
  try {
    result.textContent = 'PASS\n' + (await test())
  } catch (error) {
    result.textContent = 'FAIL\n' + error + '\n' + error.stack
    throw error
  }
}
