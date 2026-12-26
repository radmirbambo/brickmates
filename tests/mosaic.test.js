import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultMosaic, drawMosaic } from '../src/mosaic.js'

function render(value, cell) {
  const pixels = new Map()
  const ctx = {
    fillStyle: '#c0ffee',
    fillRect(x, y, w, h) {
      assert.match(this.fillStyle, /^#[a-f0-9]{6}$/i)
      assert.ok([x, y, w, h].every(Number.isInteger))
      for (let v = 0; v < h; v++)
        for (let u = 0; u < w; u++) {
          const a = x + u - 17,
            b = y + v - 9
          assert.ok(a >= 0 && a < 12 * cell && b >= 0 && b < 8 * cell)
          pixels.set(a + 12 * cell * b, this.fillStyle)
        }
    }
  }
  drawMosaic(ctx, value, 17, 9, cell)
  assert.equal(ctx.fillStyle, '#c0ffee')
  return pixels
}

test('Mosaic paints at room and postcard scales, leaving empty cells untouched', () => {
  assert.match(defaultMosaic, /^[0-7]{96}$/)
  const allColors = '01234567'.repeat(12)
  for (const cell of [1, 2, 3, 4, 16]) {
    const pixels = render(allColors, cell)
    assert.equal(pixels.size, 84 * cell * cell)
    for (let i = 0; i < 96; i += 8) {
      const offset = (i % 12) * cell + Math.floor(i / 12) * 12 * cell * cell
      assert.equal(pixels.has(offset), false)
    }
    assert.equal(render('0'.repeat(96), cell).size, 0)
  }
  assert.equal(new Set(render(allColors, 1).values()).size, 7)
})

test('Mosaic rejects invalid lengths, digits and non-string save values', () => {
  const reference = render(defaultMosaic, 2)
  for (const input of ['', null, undefined, {}, '0'.repeat(95), '8'.repeat(96), defaultMosaic + '\n']) {
    assert.deepEqual(render(input, 2), reference)
  }
})
