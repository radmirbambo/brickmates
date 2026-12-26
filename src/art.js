import { drawActor } from './actors.js'

// Letterpress for the snap-together title. The i wears the same heart as the parcel.
const letters = {
  B: [
    '########.',
    '#########',
    '###...###',
    '###...###',
    '########.',
    '########.',
    '###...###',
    '###...###',
    '###...###',
    '#########',
    '########.'
  ],
  R: [
    '########.',
    '#########',
    '###...###',
    '###...###',
    '###...###',
    '########.',
    '#######..',
    '###.####.',
    '###..####',
    '###...###',
    '###...###'
  ],
  I: ['....', '....', '....', '....', '####', '####', '####', '####', '####', '####', '####'],
  C: [
    '.#######',
    '########',
    '###..###',
    '###.....',
    '###.....',
    '###.....',
    '###.....',
    '###.....',
    '###..###',
    '########',
    '.#######'
  ],
  K: [
    '###...###',
    '###...###',
    '###..###.',
    '###.####.',
    '#######..',
    '######...',
    '#######..',
    '###.####.',
    '###..###.',
    '###...###',
    '###...###'
  ],
  M: [
    '###.....###',
    '####...####',
    '#####.#####',
    '###########',
    '###########',
    '###.###.###',
    '###..#..###',
    '###.....###',
    '###.....###',
    '###.....###',
    '###.....###'
  ],
  A: [
    '..#####..',
    '.#######.',
    '#########',
    '###...###',
    '###...###',
    '#########',
    '#########',
    '###...###',
    '###...###',
    '###...###',
    '###...###'
  ],
  T: [
    '#########',
    '#########',
    '#########',
    '...###...',
    '...###...',
    '...###...',
    '...###...',
    '...###...',
    '...###...',
    '...###...',
    '...###...'
  ],
  E: [
    '########',
    '########',
    '###.....',
    '###.....',
    '#######.',
    '#######.',
    '###.....',
    '###.....',
    '###.....',
    '########',
    '########'
  ],
  S: [
    '.#######',
    '########',
    '###..###',
    '###.....',
    '#######.',
    '.#######',
    '.....###',
    '.....###',
    '###..###',
    '########',
    '#######.'
  ]
}
export function wordmark(canvas) {
  const c = canvas.getContext('2d')
  const text = 'BRICKMATES',
    glyphs = [...text].map((ch) => letters[ch])
  const trueWidth = glyphs.reduce((n, g) => n + 2 * g[0].length + 3, -3)
  canvas.width = trueWidth + 34
  canvas.height = 45
  let left = 17
  const bits = new Map(),
    id = (x, y) => x + canvas.width * y
  function set(x, y, a) {
    bits.set(id(x, y), a)
  }
  let heartX
  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i]
    const top = 9 + Math.round(((i - 4.5) / 4.5) ** 2 * 5)
    if (i === 2) heartX = left + g[0].length
    for (let y = 0; y < 22; y++)
      for (let x = 0; x < g[0].length * 2; x++) {
        if (g[Math.floor(y / 2)][Math.floor(x / 2)] === '#') set(left + x, top + y, i)
      }
    left += g[0].length * 2 + 3
  }
  const paint = (x, y, color, w = 1, h = 1) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const ink = '#2d2340'
  for (const key of bits.keys()) {
    const x = key % canvas.width,
      y = Math.floor(key / canvas.width)
    paint(x - 2, y - 1, '#16538f66', 5, 11)
  }
  for (const key of bits.keys()) {
    const x = key % canvas.width,
      y = Math.floor(key / canvas.width)
    paint(x - 2, y - 2, ink, 5, 9)
    paint(x - 1, y - 3, ink, 3, 11)
  }
  for (const key of bits.keys()) {
    const x = key % canvas.width,
      y = Math.floor(key / canvas.width)
    paint(x - 1, y + 2, '#81354a', 3, 4)
    paint(x, y + 2, '#cf5135', 1, 3)
  }
  for (const [key, i] of bits) {
    const x = key % canvas.width,
      y = Math.floor(key / canvas.width)
    const test = (dx, dy) => bits.get(id(x + dx, y + dy)) === i
    const v = y - 9 - Math.round(((i - 4.5) / 4.5) ** 2 * 5)
    let color = v < 11 ? '#fffde2' : v < 16 ? '#ffed94' : '#ffdb5e'
    if (!test(0, 1) || !test(1, 0)) color = '#ff8c32'
    else if (!test(0, 2) || !test(2, 0)) color = '#ffc048'
    if (!test(-1, 0) || !test(0, -1)) color = '#fffefa'
    paint(x, y, color)
  }
  // Two studs interrupt the silhouette, like the spare bricks on the shore.
  function stud(x, y) {
    paint(x - 1, y - 1, ink, 10, 4)
    paint(x, y, '#ffb53e', 8, 3)
    paint(x, y, '#fff4b3', 8, 1)
    paint(x, y + 1, '#fff9db', 2, 2)
    paint(x + 6, y + 1, '#e37a34', 2, 2)
  }
  stud(20, 10)
  stud(110, 5)
  heart(c, heartX, 9, 1)
  for (const [x, y, s] of [
    [5, 21, 1],
    [12, 11, 0],
    [canvas.width - 6, 17, 1],
    [canvas.width - 12, 33, 0]
  ]) {
    sparkle(c, x, y, s * 2 + 2, '#fffce2', '#ffcd3e')
  }
}

export function sparkle(c, x, y, r = 3, col = '#fff6c5', base = '#ffde53') {
  c.fillStyle = base
  c.fillRect(x - 1, y - 1, 3, 3)
  c.fillStyle = col
  c.fillRect(x - r, y, 2 * r + 1, 1)
  c.fillRect(x, y - r, 1, 2 * r + 1)
}
const heartLines = [
  '...####...####...',
  '..######.######..',
  '.###############.',
  '#################',
  '#################',
  '#################',
  '#################',
  '.###############.',
  '..#############..',
  '...###########...',
  '....#########....',
  '.....#######.....',
  '......#####......',
  '.......###.......',
  '........#........'
]
export function heart(c, cx, cy, s = 1) {
  const baseX = Math.round(cx - 8 * s),
    baseY = Math.round(cy - 7 * s)
  c.save()
  c.translate(baseX, baseY)
  const paint = (x, y, w, h) => {
    const l = Math.round(x * s),
      top = Math.round(y * s)
    c.fillRect(l, top, Math.round((x + w) * s) - l, Math.round((y + h) * s) - top)
  }
  for (let j = 0; j < 2; j++)
    heartLines.forEach((row, y) => {
      for (let x = 0; x < row.length; x++)
        if (row[x] === '#') {
          if (!j) {
            c.fillStyle = '#321e3e'
            paint(x - 1, y - 1, 3, 4)
            continue
          }
          c.fillStyle =
            y > 10 || (y > 4 && row[x + 1] !== '#')
              ? '#b42147'
              : y > 7 || x >= 14
                ? '#e82e46'
                : y === 0 || row[x - 1] !== '#'
                  ? '#ff927b'
                  : '#ff4f5a'
          paint(x, y, 1, 1)
        }
    })
  c.fillStyle = '#fff4de'
  paint(3, 2, 3, 2)
  paint(2, 3, 2, 3)
  paint(12, 2, 2, 1)
  c.restore()
}

export function ellipse(c, x, y, rx, ry, color) {
  c.fillStyle = color
  for (let j = -ry; j <= ry; j++) {
    const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.2)) ** 2))
    c.fillRect(x - w, y + j, 2 * w + 1, 1)
  }
}
export function titlePair(canvas, players, time, waves = [0, 0], reduced = false) {
  const c = canvas.getContext('2d')
  const w = canvas.width,
    h = canvas.height
  c.clearRect(0, 0, w, h)
  c.imageSmoothingEnabled = false
  const t = reduced ? 0 : time
  for (let i = 0; i < 2; i++) {
    const wave = waves[i] > time
    const x = w / 2 + (i ? 1 : -1) * 19,
      y = h - 5
    ellipse(c, x, y, 13, 3, '#45432c50')
    ellipse(c, x, y, 9, 2, '#41353260')
    drawActor(
      c,
      players[i],
      x,
      y - (wave && !reduced ? Math.round(4 * Math.abs(Math.sin((waves[i] - time) * 7))) : 0),
      { time: t + i * 0.37, pose: wave ? 'wave' : 'idle', flip: i === 1 }
    )
  }
  const y = 14 + Math.round(Math.sin(t * 2.7) * 1.5)
  heart(c, w / 2, y, 0.84)
  for (const [x, dy, o] of [
    [-13, 1, 0],
    [12, -5, 1],
    [-8, -9, 2],
    [9, 6, 3]
  ]) {
    if (Math.sin(t * 4 + o * 1.7) > 0) sparkle(c, w / 2 + x, y + dy, 1, '#fffdf0', '#ffb926')
  }
}

export function petals(c, w, h, t, phone = false) {
  const raw = t
  t %= 2400
  for (let i = 0; i < (phone ? 15 : 28); i++) {
    const phase = i * 65.5
    const f = (t * (0.039 + (i % 7) * 0.006) + phase * 0.13) % 1
    const x = Math.floor(
      w * (((phase * 0.314 + f * (0.34 + (i % 3) * 0.035) + 0.033 * Math.sin(t * 0.8 + i * 40)) % 1.1) - 0.07)
    )
    const y = Math.floor((h + 5) * f)
    const wide = Math.cos(t * 3 + i * 3) > 0.3
    c.fillStyle = '#f999ac'
    c.fillRect(x, y, wide ? 3 : 1, 2)
    c.fillStyle = '#ffd1da'
    c.fillRect(x + 1, y - 1, wide ? 3 : 1, 2)
  }
  for (let i = 0; i < 45; i++) {
    const f = Math.sin(raw * 2.7 + i * 1.7)
    if (f < 0.45) continue
    const x = Math.floor(w * (0.232 + ((i * 1.197) % 1) * 0.51))
    const y = Math.floor(h * ((phone ? 0.592 : 0.577) + ((i * 2.348) % 1) * (phone ? 0.068 : 0.125)))
    c.fillStyle = '#e6ffffcc'
    c.fillRect(x, y, Math.round(f * 4), 1)
    if (f > 0.95) c.fillRect(x + 1, y - 1, 1, 3)
  }
}

// Three distant gulls, over the water and well clear of the controls.
export function gulls(c, w, h, t, portrait) {
  const u = ((t * 0.023 + 0.32) % 1.2) - 0.1
  const ink = '#305678'
  for (let i = 0; i < 3; i++) {
    const x = Math.round((portrait ? 1.17 - u : u) * w + (i - 1) * (portrait ? 14 : 19)),
      y = Math.round(
        (portrait ? 0.397 : 0.454) * h + Math.cos(t * 0.78 + i * 1.2) * 2.5 + (i === 0 ? -3 : i === 1 ? 4 : -4)
      )
    const up = Math.sin(t * 3.6 + i * 1.4)
    const n = i === 1 ? 4 : 3
    for (let dx = -n; dx <= n; dx++) {
      const off = dx === 0 ? 0 : Math.round(up * Math.sin(Math.abs(dx) * 0.47) * 2)
      c.fillStyle = ink
      c.fillRect(x + dx, y - off, 1, 1)
      c.fillStyle = '#fff9ea'
      c.fillRect(x + dx, y - off - 1, 1, 1)
    }
    c.fillStyle = '#fffff8'
    c.fillRect(x, y - 1, 2, 1)
  }
}
