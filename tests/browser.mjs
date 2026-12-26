import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'

const { chromium } = await import(process.env.PLAYWRIGHT_CORE || 'playwright-core')
const online = process.argv.includes('--online'),
  phone = process.argv.includes('--phone')
const record = process.argv.includes('--save')
let base = process.env.GAME_URL
if (!base) {
  process.env.PORT = '0'
  const { server } = await import('../tools/serve.mjs')
  if (!server.listening) await once(server, 'listening')
  server.unref()
  base = 'http://127.0.0.1:' + server.address().port + '/'
}
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
  args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding']
})
const errors = [],
  external = new Set(),
  screens = []
const root = 'review/' + (online ? 'online' : phone ? 'phone' : 'desktop')
if (record) await mkdir(root, { recursive: true })
let current = 'launch'
const log = (msg) => {
  current = msg
  console.log(msg)
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
async function client(mobile, language) {
  const context = await browser.newContext({
    locale: language,
    hasTouch: mobile,
    isMobile: mobile,
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  })
  const p = await context.newPage()
  screens.push(p)
  p.setDefaultTimeout(10000)
  p.on('pageerror', (e) => {
    console.warn(e.message)
    errors.push(e.message)
  })
  p.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.status() + ' ' + new URL(r.url()).pathname)
  })
  p.on('websocket', () => external.add('socket'))
  p.on('request', (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(base).origin)
      external.add(new URL(r.url()).host)
  })
  return p
}
const act = (p, key) => p.locator('[data-act="' + key + '"]:visible').last()
const click = async (p, key) => {
  if ((await p.viewportSize()).width < 500) await act(p, key).tap()
  else await act(p, key).click()
}
const until = (p, q) => p.waitForSelector(q, { timeout: 14000 })
const shot = async (p, name) => {
  if (!record) return
  await p.evaluate(() => document.fonts.ready)
  const w = p.viewportSize().width
  await p.screenshot({ path: root + '/' + name + '-' + w + '.png', animations: 'disabled' })
}
const waitGoal = (p, text) => p.getByText(text, { exact: true }).first().waitFor({ state: 'visible' })
const text = async (p, sel) => p.locator(sel).innerText()
const story = async (p) => {
  await until(p, 'dialog.letter[open]')
  await click(p, 'continue')
}
async function clickWorld(p, x, y) {
  const coords = await p.locator('#scene').evaluate(
    (c, [x, y]) => {
      const t = c.getContext('2d').getTransform(),
        r = c.getBoundingClientRect()
      return [((x + t.e) * r.width) / c.width, ((y + t.f) * r.height) / c.height]
    },
    [x, y]
  )
  if (p.viewportSize().width < 500) await p.touchscreen.tap(...coords)
  else await p.mouse.click(...coords)
}
const pages = async (fn) => {
  await Promise.all(screens.map(fn))
}
async function start() {
  const p = await client(phone, phone ? 'ru' : 'en')
  await p.goto(base)
  await until(p, '#start')
  await shot(p, 'title')
  await click(p, 'sound')
  await click(p, 'sound')
  await click(p, 'lang')
  await click(p, 'lang')
  await click(p, 'help')
  await until(p, 'dialog.help[open]')
  await click(p, 'ok')
  await click(p, 'start')
  await shot(p, 'setup')
  await click(p, 'list0')
  assert.equal(await p.locator('.grid-hero').count(), 16)
  await shot(p, 'heroes')
  await click(p, 'id4')
  await click(p, 'switch1')
  await click(p, 'id9')
  await click(p, 'done')
  await p.locator('#player0').fill(phone ? 'Майя' : 'Maya')
  await p.locator('#player1').fill(phone ? 'Лев' : 'Leon')
  assert.equal(external.size, 0)
  if (online) {
    log('Connecting two independent contexts')
    const q = await client(true, 'ru')
    await click(p, 'online')
    assert.equal(external.size, 0)
    await click(p, 'start')
    await until(p, '#invite-link')
    const url = await p.inputValue('#invite-link')
    await q.goto(url)
    await until(q, 'dialog.lobby[open]')
    assert(!q.url().includes('join='))
    await click(q, 'start')
    await until(q, '.join-pick')
    await click(q, 'newer')
    await q.locator('.join-pick input').fill('Том')
    await click(q, 'ready')
    await pages((c) => until(c, 'body[data-side] #to-target'))
    await until(p, '[data-act=seat1] bdi')
    assert.equal(await text(p, '[data-act=seat1] bdi'), 'Том')
    assert.equal(await q.getAttribute('body', 'data-side'), '1')
  } else await click(p, 'sail')
  await pages((c) => until(c, '#goal'))
  await pages((c) => shot(c, 'parcel'))
  return [p, screens.at(-1)]
}

try {
  const [p, q] = await start()
  log('Parcel and bridge')
  await click(p, 'go')
  await pages((c) => until(c, '.letter[open]'))
  await pages((c) => shot(c, 'letter'))
  await pages(story)
  await wait(350)
  await click(p, 'go')
  await click(q, 'go')
  await pages(story)
  log('Orchard')
  await wait(400)
  await click(p, 'go')
  await click(q, 'go')
  await pages((c) => waitGoal(c, c === p && !phone ? 'Catch the fireflies' : 'Поймайте светлячков'))
  await wait(400)
  await pages((c) => shot(c, 'orchard'))
  if (!online) await click(p, 'seat0')
  for (let trial = 0; trial < 2; trial++) {
    for (const [x, y] of [
      [71, 176],
      [65, 240],
      [119, 232]
    ]) {
      if (await p.locator('dialog[open]').count()) break
      await clickWorld(p, x, y)
      await wait(1150)
    }
    if (await p.locator('dialog[open]').count()) break
  }
  await pages(story)
  log('Lighthouse')
  await wait(450)
  await click(p, 'go')
  await click(q, 'go')
  await pages((c) => until(c, 'dialog.duet[open]'))
  await pages((c) => shot(c, 'duet'))
  for (const i of [1, 2, 4, 5]) await p.keyboard.press(String(i))
  await click(p, 'pass')
  await until(q, '.duet-key:enabled')
  await q.locator('[data-tone="4"].duet-key').click()
  await click(q, 'hint')
  for (const i of [0, 1, 3, 4]) await q.locator('[data-tone="' + i + '"].duet-key').click()
  await pages(story)
  log('Roof')
  await wait(400)
  await click(q, 'go')
  await pages((c) => until(c, 'dialog.roof-pick[open]'))
  await click(p, 'paint1')
  await pages((c) => until(c, 'dialog.roof-build[open]'))
  for (let i = 0; i < 6; i++) {
    const t = i % 2 ? q : p
    await click(t, 'piece' + i)
    await click(t, 'slot' + i)
    if (i === 2) await pages((c) => shot(c, 'roof'))
  }
  await pages(story)
  log('Keys and postcard')
  await wait(450)
  await click(p, 'go')
  await click(q, 'go')
  await pages((c) => until(c, '#map-switch [data-act="picture"]'))
  await wait(1200)
  await pages((c) => shot(c, 'night'))
  await pages(story)
  await pages((c) => until(c, '#print'))
  await pages((c) => shot(c, 'card'))
  await p.locator('.dedication input').fill('Our first <3')
  await click(p, 'sky')
  const download = await Promise.all([p.waitForEvent('download'), click(p, 'save')]).then((r) => r[0])
  assert.equal(download.suggestedFilename(), 'brickmates.png')
  if (record) await download.saveAs(root + '/postcard.png')
  await pages((c) => click(c, 'back'))
  log('Visit the house')
  await click(p, 'go')
  await pages((c) =>
    until(
      c,
      '#map-switch [data-act="map"][aria-label*="' + (c === p && !phone ? 'Furnish' : 'Обставить') + '"]'
    )
  )
  log('Shared mosaic')
  await click(q, 'mosaic')
  await pages((c) => until(c, '.mosaic-grid'))
  await click(p, 'pattern2')
  await wait(270)
  await click(q, 'paint3')
  await q.locator('[data-cell="0"]').click()
  await wait(300)
  await pages((c) => shot(c, 'mosaic'))
  await click(q, 'done')
  await pages((c) => c.locator('dialog').waitFor({ state: 'hidden' }))
  await wait(430)
  await clickWorld(q, 53, 121)
  await wait(420)
  await pages((c) => shot(c, 'house'))
  await click(p, 'hug')
  await wait(800)
  await pages((c) => shot(c, 'hug'))
  if (online) {
    assert.equal(await q.evaluate(() => localStorage.getItem('brickmates.story.v1')), null)
    await click(q, 'pause')
    await click(q, 'leave')
    await until(p, 'body:not([data-side]) #to-target')
    await until(q, '#start')
  }
  const load = () => p.evaluate(() => JSON.parse(localStorage.getItem('brickmates.story.v1')))
  const state = await load()
  assert.equal(state.mosaic.length, 96)
  assert.equal(state.mosaic[0], '3')
  assert.equal(state.step, 6)
  assert.deepEqual(state.notes, [0, 1, 3, 4])
  assert.equal(state.variant, 1)
  assert.equal(state.inside, true)
  assert.equal(state.decor[0], 1)
  assert(state.cuddles >= 1)
  log('Reload saved island')
  await p.reload()
  await until(p, '#start')
  await shot(p, 'resume')
  await click(p, 'start')
  await until(p, '#map-switch [data-act="picture"]')
  assert.deepEqual((await load()).decor, state.decor)
  await click(p, 'go')
  await click(p, 'pause')
  await click(p, 'day')
  await wait(300)
  await shot(p, 'built')
  await click(p, 'pause')
  await click(p, 'exit')
  await until(p, '#start')
  assert.equal((await load()).inside, false)
  log('Cancel new game without changing names')
  await click(p, 'new')
  await p.locator('dialog[open] [data-act=new]').click()
  await p.locator('#player0').fill('Not my save')
  await click(p, 'prev0')
  await click(p, 'back')
  await click(p, 'start')
  await until(p, '#goal')
  assert.deepEqual(
    (await load()).heroes.map(({ id, name }) => [id, name]),
    state.heroes.map(({ id, name }) => [id, name])
  )
  if (!online) assert.equal(external.size, 0)
  assert.deepEqual(errors, [])
  console.log(
    'PASS',
    online ? 'two devices' : phone ? 'phone' : 'desktop',
    state.heroes.map((h) => h.id),
    state.notes,
    state.variant
  )
} catch (e) {
  console.error('Failed at', current, e.message.split('Call log:')[0])
  for (const p of screens) {
    console.error((await p.locator('body').innerText()).slice(0, 500).replace(/#join=\w+/g, '#join=(private)'))
    if (record && !(await p.locator('#invite-link').count())) await shot(p, 'fail')
  }
  process.exitCode = 1
} finally {
  await browser.close()
}
