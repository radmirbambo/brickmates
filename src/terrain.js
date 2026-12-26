import { W, H, ground } from './world.js'
import { ellipse, sparkle } from './art.js'
const int = Math.round
export function box(c, x, y, w, h, col) {
  c.fillStyle = col
  c.fillRect(int(x), int(y), w, h)
}
export function plate(c, x, y, w, h, color) {
  box(c, x + 1, y, w - 2, h, color)
  box(c, x, y + 1, w, h - 2, color)
}
const st = {
  ink: '#25213a',
  red: ['#902741', '#e53a44', '#ff8263', '#fff1b9'],
  blue: ['#204680', '#308bdd', '#67ccfa', '#edffed'],
  amber: ['#af5427', '#ffac27', '#ffe974', '#fffed1'],
  wood: ['#904735', '#e2904f', '#ffc46a', '#ffe59e'],
  white: ['#48557d', '#92b0cc', '#f3ebcd', '#fff9e4'],
  green: ['#1b6952', '#49bb69', '#b1e85b', '#edffa9']
}
export function stud(c, x, y, p) {
  if (typeof p === 'string') p = st[p]
  box(c, x - 3, y, 6, 2, p[0])
  box(c, x - 2, y + 2, 4, 1, p[0])
  box(c, x - 3, y - 1, 6, 2, p[1])
  box(c, x - 2, y - 2, 4, 3, p[2])
  box(c, x - 2, y - 2, 3, 1, p[3])
}
export function brick(c, x, y, tone = 'red', nx = 2, ny = 1) {
  const p = st[tone],
    w = nx * 9 + 2,
    h = ny * 7 + 1
  plate(c, x - 1, y - 1, w + 2, h + 8, st.ink)
  plate(c, x, y + 1, w, h + 5, p[0])
  box(c, x + 1, y + h, w - 3, 4, p[1])
  box(c, x + 2, y + h, 2, 4, p[2])
  plate(c, x, y, w, h, p[2])
  box(c, x + 1, y, w - 2, 1, p[3])
  for (let n = 0; n < nx; n++) for (let j = 0; j < ny; j++) stud(c, x + 5 + n * 9, y + 3 + j * 7, p)
}
export function random(seed = 41) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
function layer(w, h) {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  return a.getContext('2d')
}
function zig(c, x, y, len, col) {
  for (let i = 0; i < len; i += 2)
    box(c, x + i, y + Math.floor(Math.cos((x + i) * 0.27 + y * 0.15) * 1.3), 2, 1, col)
}
let waterTile
function water() {
  const c = layer(384, 256),
    r = random(591)
  box(c, 0, 0, 384, 256, '#24b6d8')
  // Long, broken ribbons make the sea read as one continuous surface.
  for (let y = 0; y < 256; y += 4)
    for (let x = 0; x < 384; x += 4) {
      const u = (x / 384) * Math.PI * 2,
        v = (y / 256) * Math.PI * 2
      const a = Math.sin(2 * u + Math.sin(v * 3)) * Math.cos(v * 2) + Math.cos(v * 5 + Math.sin(u * 3)) * 0.26
      if (a > 0.3) box(c, x, y, 4, 4, a > 0.65 ? '#119fce' : '#1aaad4')
      if (a < -0.3) box(c, x, y, 4, 4, a < -0.78 ? '#37c7da' : '#2ebed9')
    }
  for (let i = 0; i < 365; i++) {
    const x = Math.floor(r() * 384),
      y = Math.floor(r() * 256),
      len = Math.floor(r() * 31 + 4)
    const cc = ['#1aa8cf', '#38c4df', '#4ed0e3', '#169bc7', '#3fc9de'][i % 5]
    for (let j = 0; j < 2; j++) {
      zig(c, x - 384 * j, y, len, cc)
      if (i % 2 === 0) zig(c, x - 384 * j + 3, y + 1, len - 7, cc)
    }
  }
  for (let i = 0; i < 45; i++) {
    const x = ~~(r() * 374),
      y = ~~(r() * 244)
    if (i % 3 === 0) {
      zig(c, x, y, 9, '#86f4ef')
      zig(c, x + 6, y + 2, 6, '#68dfe6')
    } else {
      box(c, x, y, 4, 1, '#6ae5ef')
      box(c, x + 1, y + 1, 1, 1, '#45d5dd')
    }
  }
  return c.canvas
}
const waves = Array.from({ length: 150 }, (_, i) => [((i * 331) % 811) - 80, ((i * 319) % 487) - 40, i * 7.97])
export function sea(c, x0, y0, w, h, time) {
  if (!waterTile) waterTile = water()
  const xStart = Math.floor(x0 / 384) * 384,
    yStart = Math.floor(y0 / 256) * 256
  for (let y = yStart; y < y0 + h; y += 256)
    for (let x = xStart; x < x0 + w; x += 384) c.drawImage(waterTile, x, y)
  for (const [x, y, phase] of waves) {
    const a = Math.sin(time * 1.62 + phase)
    if (a < 0) continue
    const xx = x + int(Math.cos(phase + time * 1.24) * 3)
    if (a > 0.94 && phase % 3 > 1) sparkle(c, xx, y, 2, '#feffff', '#99f5f7')
    else {
      box(c, xx, y, Math.ceil(a * 7), 1, '#b4faff')
      if (a > 0.6) box(c, xx + 4, y - 1, 2, 1, '#eaffff')
    }
  }
}
function coast(c, r, x, y, where) {
  const sand = y >= 280 || (where === 3 && y > 230) || (where === 2 && y > 266)
  const col =
    where === 2 ? ['#85c753', '#8cd151', '#96d45d', '#90ce52'] : ['#9ade51', '#a1e255', '#9bd951', '#95d94d']
  const up = ground(x, y - 8),
    bottom = ground(x, y + 8),
    l = ground(x - 8, y),
    right = ground(x + 8, y)
  const fill = sand ? ['#ffd982', '#ffdf89', '#ffe18d', '#ffdc84'][~~(r() * 4)] : col[~~(r() * 4)]
  box(c, x, y, 8, 8, fill)
  if (!up) box(c, x, y, 8, 2, sand ? '#fff3af' : '#dffc72')
  if (!l) box(c, x, y, 2, 8, sand ? '#fff3af' : '#d3f66b')
  if (!right) box(c, x + 6, y, 2, 8, sand ? '#eda959' : '#62aa51')
  if (!bottom) box(c, x, y + 6, 8, 2, sand ? '#ebae5b' : '#60b544')
  if (r() > 0.75) {
    const x1 = x + 2 + ~~(r() * 4),
      y1 = y + 2 + ~~(r() * 4)
    box(c, x1, y1, 2, 1, sand ? '#f9b966' : '#71bd46')
    box(c, x1 + 2, y1 - 1, 1, 1, sand ? '#fff0b0' : '#bee855')
  }
}
function shore() {
  const ctx = layer(W + 80, H + 80)
  ctx.translate(40, 40)
  const r = random(70)
  const cells = []
  for (let y = 0; y < H; y += 8)
    for (let x = 0; x < W; x += 8) if (ground(x, y)) cells.push([x, y, ground(x, y)])
  for (const [width, dy, color] of [
    [19, 6, '#33ccd8'],
    [14, 7, '#4bded9'],
    [11, 9, '#69e7d7'],
    [7, 9, '#a3f4db'],
    [5, 9, '#d3fff0'],
    [4, 9, '#fffee5'],
    [2, 10, '#338b9c']
  ]) {
    for (const [x, y] of cells) box(ctx, x - width, y + dy - width, 8 + 2 * width, 8 + 2 * width, color)
  }
  for (const [x, y] of cells) {
    if (!ground(x, y + 8)) {
      const sand = y >= 280
      box(ctx, x, y + 4, 8, 15, sand ? '#ad5d43' : '#834b43')
      box(ctx, x, y + 6, 8, 11, sand ? '#ef9952' : '#c57949')
      box(ctx, x + 1, y + 12, 3, 5, sand ? '#ffbe68' : '#ec9b51')
      box(ctx, x, y + 8, 8, 4, sand ? '#ffd580' : '#85bd3d')
      if (!sand) box(ctx, x, y + 10, 8, 2, '#48884a')
      if (r() > 0.6) box(ctx, x + 5, y + 13, 2, 2, '#9f5845')
    }
  }
  for (const [x, y, where] of cells) coast(ctx, r, x, y, where)
  // At the rim the surface of each block rises into a little stud.
  for (const [x, y, where] of cells) {
    if (x % 16 || y % 16) continue
    if (ground(x + 8, y) && ground(x, y + 8) && ground(x - 8, y) && ground(x, y - 8) && r() > 0.15) continue
    const p =
      y >= 280 || (where === 3 && y > 230) || (where === 2 && y > 266)
        ? ['#de9253', '#eeb557', '#ffe18b', '#fff3aa']
        : ['#519849', '#6eb940', '#a8e759', '#dbf575']
    stud(ctx, x + 4, y + 4, p)
  }
  // Worn crossing paths made of warm, interlocking paving slabs.
  function path(x, y, x1, y1, half) {
    const n = Math.ceil(Math.hypot(x1 - x, y1 - y) / 4)
    for (let i = -1; i <= n + 1; i++) {
      for (let j = -half; j <= half; j++) {
        if (Math.abs(j) === half && r() > 0.64) continue
        const xx = x + ((x1 - x) * i) / n + (y1 !== y ? j * 4 : 0),
          yy = y + ((y1 - y) * i) / n + (x1 !== x ? j * 4 : 0)
        if (!ground(xx, yy)) continue
        const a = r()
        box(ctx, xx, yy, 5, 5, a < 0.03 ? '#f6bd65' : a < 0.25 ? '#ffd47d' : a < 0.6 ? '#ffde8a' : '#ffe194')
        if (a < 0.06) box(ctx, xx + 1, yy, 3, 1, '#fff0aa')
      }
    }
  }
  path(318, 150, 318, 310, 5)
  path(206, 214, 432, 214, 4)
  path(104, 214, 172, 214, 3)
  path(478, 214, 548, 214, 4)
  path(546, 130, 546, 214, 3)
  path(76, 156, 76, 208, 2)
  const berry = ['#65ab42', '#83c548', '#a9e055', '#d8f77a']
  for (const [x, y, dx, dy] of [
    [48, 219, 2, 1],
    [133, 167, 2, 2],
    [95, 266, 1, 1],
    [269, 105, 3, 1],
    [352, 99, 2, 2],
    [224, 192, 2, 1],
    [370, 252, 3, 1],
    [505, 193, 2, 1],
    [569, 247, 2, 1],
    [602, 181, 1, 2]
  ]) {
    for (let i = 0; i < dx; i++) for (let j = 0; j < dy; j++) stud(ctx, x + i * 10, y + j * 9, berry)
  }
  // Sun-bleached pavers and crooked patches of sand down the middle.
  for (const [x, y] of [
    [322, 170],
    [315, 184],
    [326, 198],
    [312, 225],
    [325, 240],
    [314, 256],
    [329, 267],
    [321, 304],
    [293, 211],
    [352, 217],
    [365, 211],
    [181, 223],
    [112, 219],
    [491, 220],
    [501, 211],
    [542, 164],
    [554, 153]
  ]) {
    if (!ground(x, y)) continue
    plate(ctx, x - 5, y - 3, 11, 7, '#e6ac5e')
    plate(ctx, x - 5, y - 4, 11, 6, '#ffebaf')
    box(ctx, x - 4, y - 4, 7, 1, '#fffbc9')
  }
  for (const [x, y] of [
    [65, 268],
    [118, 294],
    [283, 293],
    [537, 287],
    [579, 264],
    [389, 285]
  ]) {
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5 - 1.57
      for (let l = 1; l < 5; l++)
        box(ctx, x + l * Math.cos(a), y + l * Math.sin(a), l < 3 ? 3 : 2, 2, l > 2 ? '#e6773e' : '#ff9050')
    }
    box(ctx, x, y, 2, 2, '#ffd675')
  }
  for (let i = 0; i < 730; i++) {
    const x = ~~(r() * W),
      y = ~~(r() * H),
      which = ground(x, y)
    if (
      !which ||
      !ground(x + 4, y + 2) ||
      !ground(x - 4, y - 2) ||
      y >= 275 ||
      Math.abs(y - 216) < 19 ||
      Math.abs(x - 320) < 23 ||
      (Math.abs(x - 548) < 17 && y < 214)
    )
      continue
    const color = which === 2 ? '#4ba247' : '#68b846'
    box(ctx, x - 2, y - 1, 1, 2, color)
    box(ctx, x, y - 2, 1, 3, color)
    box(ctx, x + 1, y - 2, 1, 1, color)
    box(ctx, x + 2, y, 1, 1, color)
    box(ctx, x, y - 3, 1, 1, '#e3f870')
    if (r() < 0.24) {
      const tone = ['#ff8ca8', '#fffdcc', '#ffdb42'][i % 3]
      box(ctx, x - 1, y - 4, 3, 1, tone)
      box(ctx, x, y - 5, 1, 3, tone)
      box(ctx, x, y - 4, 1, 1, '#ffad28')
    }
  }
  return ctx.canvas
}
let island
export function terrain(c, step, t) {
  if (!island) island = shore()
  c.drawImage(island, -40, -40)
  for (let i = 0; i < 14; i++) {
    const x = 292 + (i % 2) * 28,
      y = 318 + Math.floor(i / 2) * 8
    box(c, x, y + 2, 28, 10, '#714343')
    box(c, x + 1, y, 27, 7, i % 5 ? '#cd7e48' : '#c76e40')
    box(c, x + 1, y, 27, 2, '#f3ab60')
    box(c, x + 3, y + 5, 16, 1, '#d99051')
    box(c, x + 1, y + 3, 1, 2, '#814845')
  }
  for (const x of [292, 348])
    for (const y of [324, 366]) {
      plate(c, x - 4, y - 5, 9, 16, '#593443')
      plate(c, x - 3, y - 4, 7, 12, '#ab5b3c')
      plate(c, x - 4, y - 6, 9, 5, '#ffe798')
      box(c, x - 2, y - 5, 5, 2, '#ba7646')
    }
  if (step >= 2) bridge(c, 158, 200)
  if (step >= 3) bridge(c, 430, 200)
  const foam = Math.round(Math.sin(t * 1.7) * 1.5)
  for (const [x, y] of [
    [350, 364],
    [364, 377],
    [274, 344],
    [448, 300],
    [88, 329],
    [516, 311],
    [63, 325],
    [276, 349],
    [138, 323],
    [177, 276],
    [416, 312]
  ]) {
    zig(c, x + foam, y, 10, '#a5f6e8')
    box(c, x + 2, y + 2, 5, 1, '#d4fff8')
  }
}
function bridge(c, x, y) {
  plate(c, x - 2, y - 1, 62, 40, '#2b566a')
  for (let i = 0; i < 6; i++) {
    const xx = x + 10 * i
    box(c, xx, y, 10, 37, '#894638')
    box(c, xx, y, 9, 32, '#db8744')
    box(c, xx, y, 2, 32, '#ffc164')
    box(c, xx + 3, y + 2, 4, 25, i % 2 ? '#eda653' : '#ed9a4f')
    stud(c, xx + 4, y + 4, 'wood')
    stud(c, xx + 4, y + 27, 'wood')
  }
  box(c, x - 1, y - 2, 62, 4, '#8d493a')
  box(c, x, y - 2, 60, 2, '#f9bb68')
  for (const xx of [x - 2, x + 54])
    for (const yy of [y - 6, y + 26]) {
      plate(c, xx, yy, 8, 12, '#663744')
      plate(c, xx + 1, yy, 6, 10, '#ba6040')
      stud(c, xx + 4, yy, 'wood')
    }
}

// Dark darting silhouettes live just below the moving highlights.
export function shoals(c, t) {
  for (const [x, y, span, k] of [
    [84, 51, 73, 0],
    [195, 354, 68, 2.3],
    [515, 349, 70, 2],
    [457, 51, 62, 4],
    [423, 331, 16, 1.3],
    [185, 124, 13, 0.5],
    [33, 316, 31, 3.3]
  ]) {
    for (let i = 0; i < 3; i++) {
      const a = t * 0.4 + k - i * 0.32,
        f = Math.cos(a) > 0 ? 1 : -1
      const px = int(x + Math.sin(a) * span),
        py = int(y + Math.cos(a) * 8 + (i % 2 ? 5 : 0))
      const w = i === 0 ? 4 : 3
      ellipse(c, px, py, w, 1, '#11699575')
      box(c, px - w * f - (f > 0 ? 2 : 0), py - 1 + int(Math.sin(t * 6 - i)), 2, 3, '#117e9d78')
      box(c, px + f, py - 1, 2, 1, '#76e8de80')
      if (Math.sin(t * 0.7 + x) > 0.8) box(c, px + w * f, py - 2, 1, 1, '#b4ffeda1')
    }
  }
}
export function pennants(c, xa, ya, xb, yb, t, night = false) {
  const length = xb - xa
  const n = Math.max(3, int(length / 12))
  for (let i = 0; i <= length; i++) {
    const v = i / length,
      y = int(ya + (yb - ya) * v + Math.sin(Math.PI * v) * 8)
    box(c, xa + i, y, 1, 1, '#753949')
  }
  for (let j = 1; j < n; j++) {
    const v = j / n
    const x = int(xa + v * length),
      y = int(ya + (yb - ya) * v + Math.sin(Math.PI * v) * 8) + 1
    if (night) {
      box(c, x, y, 1, 2, '#713246')
      plate(c, x - 2, y + 1, 5, 5, '#ffc043')
      box(c, x - 1, y + 1, 3, 3, '#fffa9b')
      continue
    }
    const p = [
      ['#ba3240', '#ff5d51'],
      ['#d27c35', '#ffdd4b'],
      ['#197086', '#5de2eb']
    ][j % 3]
    const nudge = int(Math.sin(t * 2.6 + j * 0.5))
    for (let h = 0; h < 6; h++) {
      const half = 3 - Math.floor((h + 1) / 2),
        dx = int((h * nudge) / 4)
      box(c, x - half + dx, y + h, half * 2 + 1, 1, p[0])
      if (half) box(c, x - half + dx, y + h, 2 * half, 1, p[1])
    }
  }
}
