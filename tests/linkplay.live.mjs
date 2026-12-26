// Optional. With playwright-core and Chrome installed, run
// node tests/linkplay.live.mjs --live
// Uses the real public PeerServer and STUN. No game saves or personal profiles.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

async function exercise(browser) {
  const source = await readFile(new URL('../src/linkplay.js', import.meta.url), 'utf8')
  const sockets = new Set()
  async function client() {
    const page = await (await browser.newContext()).newPage()
    page.on('websocket', (ws) => {
      sockets.add(ws)
      ws.on('close', () => sockets.delete(ws))
    })
    // No local server or deployment. Only the module and a blank document.
    await page.route('http://localhost/**', (route) =>
      route.fulfill(
        route.request().url().endsWith('.js')
          ? { body: source, contentType: 'text/javascript' }
          : { body: '<!doctype html><title>RTC</title>', contentType: 'text/html' }
      )
    )
    await page.goto('http://localhost/game/')
    await page.evaluate(async () => {
      const { openLink, readInvite } = await import('./linkplay.js')
      window.states = []
      window.inbox = []
      window.start = (hash) => {
        const invite = readInvite(hash)
        if (hash && !invite) throw new Error('Malformed invitation')
        window.link = openLink({
          invite,
          onState(state, detail) {
            states.push(state)
            if (state === 'waiting') window.invitation = new URL(detail).hash
            if (state === 'open' && invite) link.send({ hello: true })
            if (state === 'closed') window.reason = detail
          },
          onMessage(message) {
            if (message.hello) link.send({ welcome: true })
            else if (message.welcome) window.welcomed = true
            else inbox.push(message)
          }
        })
      }
    })
    return page
  }
  async function wait(page, state) {
    await page.waitForFunction((s) => states.includes(s) || states.includes('closed'), state)
    assert.equal(await page.evaluate(() => states.at(-1)), state)
  }
  const [host, guest, third] = await Promise.all([client(), client(), client()])
  assert.equal(sockets.size, 0)
  await host.evaluate(() => start())
  await wait(host, 'waiting')
  const hash = await host.evaluate(() => invitation)
  await guest.evaluate((hash) => start(hash), hash)
  await Promise.all([wait(guest, 'open'), wait(host, 'open')])
  await guest.waitForFunction(() => window.welcomed)

  await Promise.all(
    [host, guest].map(async (page) => {
      const result = await page.evaluate(async () => {
        if (link.send('💛'.repeat(4096))) return false
        for (let i = 0; i < 20; i++) {
          if (!link.send({ i, text: 'Маяк' })) return false
          await new Promise((resolve) => setTimeout(resolve, 100))
        }
        return true
      })
      assert.equal(result, true)
    })
  )
  for (const page of [host, guest]) {
    await page.waitForFunction(() => inbox.length >= 20)
    assert.equal(
      await page.evaluate(() => inbox.length === 20 && inbox.every((m, i) => m.i === i && m.text === 'Маяк')),
      true
    )
  }
  assert.equal(sockets.size, 0)
  await third.evaluate((hash) => start(hash), hash)
  await wait(third, 'closed')
  assert.equal(await third.evaluate(() => states.includes('open')), false)
  assert.equal(await host.evaluate(() => link.send({ i: 20 })), true)
  await guest.waitForFunction(() => inbox[20]?.i === 20)
  await host.evaluate(() => link.close())
  await wait(guest, 'closed')
  assert.equal(await guest.evaluate(() => reason), 'disconnected')
}

if (process.argv.includes('--live')) {
  const { chromium } = await import(process.env.PLAYWRIGHT_CORE || 'playwright-core')
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await exercise(browser)
    console.log('WebRTC passed: two peers, 43 messages, rejected third, clean shutdown.')
  } finally {
    await browser.close()
  }
}
