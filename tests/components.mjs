import { once } from 'node:events'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

process.env.PORT = '0'
const { server } = await import('../tools/serve.mjs')
if (!server.listening) await once(server, 'listening')
const base = 'http://127.0.0.1:' + server.address().port + '/'
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  for (const module of ['mosaic', 'roof', 'audio', 'duet']) {
    const p = await browser.newPage({ locale: 'en-US' })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(base + 'tests/' + module + '.html')
    await p.waitForFunction(() => /^(PASS|FAIL)/.test(document.querySelector('#result')?.textContent), null, {
      timeout: 50000
    })
    const result = await p.locator('#result').textContent()
    assert.match(result, /^PASS/)
    assert.deepEqual(errors, [])
    console.log(module, result.split('\n')[0])
    await p.close()
  }
} finally {
  await browser.close()
  server.close()
}
