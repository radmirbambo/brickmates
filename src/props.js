// Brickmates • island scenery. Coordinates are pixels from the centre of the feet.
// All outlines, including curves and diagonals, land on the game's integer grid.
const ink = '#33283d'
const wood = ['#513242', '#80403b', '#b86440', '#e89a54', '#ffd98a', '#fff1b6']
const metal = ['#262940', '#38415a', '#516382', '#8396a1', '#c3d4cf', '#fff1cc']
const teal = ['#24344c', '#215162', '#247886', '#2fa99c', '#6ae2c2', '#c2ffe0']
const roofs = [
  ['#72293f', '#a22940', '#d23743', '#f55741', '#ff8352', '#ffbe71'],
  ['#26365d', '#294977', '#3165a0', '#378ed0', '#62c6ee', '#acfff9'],
  ['#883435', '#ad4d2d', '#e07826', '#fba934', '#ffcf51', '#fff395']
]
const coral = roofs[0]
const gold = roofs[2]
const leaf = ['#173c42', '#175647', '#1d8052', '#39a952', '#79cb46', '#c4ed57', '#fff98c']
const cherry = ['#652f4f', '#963758', '#c84871', '#ec6680', '#ff96a2', '#ffc4b8', '#fff4ce']
const shadow = '#1644494d'

function brush(ctx) {
  const rect = (c, x, y, w = 1, h = 1) => {
    if (w < 1 || h < 1) return
    ctx.fillStyle = c
    ctx.fillRect(x, y, w, h)
  }
  // A rectangular plate with its four outside pixels clipped off.
  const cut = (c, x, y, w, h) => {
    rect(c, x + 1, y, w - 2)
    rect(c, x, y + 1, w, h - 2)
    rect(c, x + 1, y + h - 1, w - 2)
  }
  const oval = (c, x, y, rx, ry) => {
    for (let i = -ry; i <= ry; i++) {
      const dx = Math.floor((rx + 0.5) * Math.sqrt(1 - (i / (ry + 0.5)) ** 2))
      rect(c, x - dx, y + i, dx * 2 + 1)
    }
  }
  // Stepped lines let three-pixel timbers follow the exact slope of their trim.
  const line = (c, x, y, ex, ey, w = 1, h = w) => {
    const length = Math.max(1, Math.abs(ex - x), Math.abs(ey - y))
    for (let i = 0; i <= length; i++) {
      rect(c, x + Math.round(((ex - x) * i) / length), y + Math.round(((ey - y) * i) / length), w, h)
    }
  }
  const stud = (p, x, y) => {
    cut(p[1], x - 3, y - 1, 7, 5)
    cut(p[3], x - 3, y - 1, 6, 4)
    cut(p[4], x - 3, y - 1, 6, 3)
    rect(p[5], x - 2, y - 1, 3)
    rect(p[5], x - 3, y)
    rect(p[2], x + 2, y + 1, 1, 2)
  }
  const plate = (p, x, y, w, h, depth = 3) => {
    cut(ink, x, y, w, h)
    rect(p[1], x + 1, y + 1, w - 2, h - 2)
    rect(p[2], x + 1, y + 1, w - 4, h - 3)
    rect(p[3], x + 1, y + 1, w - 2, depth)
    rect(p[4], x + 1, y + 1, w - 3, depth - 1)
    rect(p[5], x + 2, y + 1, w - 5)
    rect(p[3], x + 1, y + depth + 1, 1, h - depth - 3)
  }
  const flower = (x, y, p = cherry) => {
    rect(p[1], x - 1, y, 3, 3)
    rect(p[2], x - 2, y, 5, 2)
    rect(p[4], x - 2, y - 1, 5, 2)
    rect(p[5], x - 1, y - 2, 2, 2)
    rect('#ffed7f', x, y, 2, 1)
  }
  return { rect, cut, oval, line, stud, plate, flower }
}

function heart({ rect }, x, y, p) {
  // A split at the top and one pixel of reflected light under the seal.
  rect(p[0], x - 4, y - 1, 9, 3)
  for (const dx of [-4, 1]) {
    rect(p[2], x + dx, y - 2, 4, 3)
    rect(p[4], x + dx + 1, y - 3, 2)
  }
  rect(p[3], x - 3, y - 1, 6, 3)
  for (let i = 0; i <= 3; i++) rect(p[1], x - 3 + i, y + 1 + i, 7 - 2 * i)
  rect(p[2], x - 2, y + 1, 5)
  rect(p[2], x - 1, y + 2, 3)
  rect('#fff2bc', x - 3, y - 2, 2)
  rect(p[5], x - 3, y - 1)
}

function flowerBox(b, x, y, variant) {
  const { rect, cut, flower, plate } = b
  plate(wood, x - 10, y, 21, 7, 2)
  for (const d of [-8, -3, 2, 7]) {
    rect(wood[1], x + d, y + 3, 1, 3)
    rect(wood[3], x + d + 1, y + 3, 1, 2)
  }
  cut(leaf[1], x - 11, y - 3, 23, 5)
  for (const d of [-10, -6, -2, 2, 6]) {
    cut(leaf[3], x + d, y - 4 - (d % 3), 5, 5)
    rect(leaf[5], x + d + 1, y - 4 - (d % 3), 2)
  }
  for (const [dx, dy] of [
    [-7, -3],
    [-2, -5],
    [4, -3],
    [8, -5]
  ]) {
    flower(x + dx, y + dy, (dx + variant) % 3 ? cherry : coral)
  }
  rect(leaf[2], x + 6, y, 2, 4)
  rect(leaf[4], x + 7, y, 2, 2)
}

function cottage(b, level, variant) {
  const { rect, cut, line, oval, plate, stud } = b
  const p = roofs[variant]
  oval(shadow, 3, -5, 54, 10)
  cut(shadow, -43, -18, 90, 19)
  // Grey footings, staggered floor bricks and the front three steps.
  plate(metal, -44, -30, 89, 25, 17)
  for (let x = -39; x < 44; x += 12) {
    rect(metal[1], x, -12, 1, 6)
    rect(metal[3], x + 1, -11, 1, 4)
    if (!level) for (const y of [-28, -22, -16]) stud(metal, x, y)
  }
  plate(wood, -46, -14, 93, 8)
  for (let x = -39; x <= 39; x += 8) rect(wood[2], x, -13, 1, 3)
  for (let i = 0; i < 3; i++) {
    const half = 11 + i * 2
    plate(wood, -half, -11 + i * 4, half * 2 + 1, 6, 3)
  }
  if (!level) {
    for (const [x, y] of [
      [-43, -32],
      [29, -32],
      [-43, -21],
      [29, -21]
    ]) {
      plate(wood, x, y, 15, 9, 4)
      stud(wood, x + 4, y + 1)
      stud(wood, x + 10, y + 1)
    }
    return
  }

  // Warm plaster, timber frame and a recessed, arched sea-green door.
  cut(ink, -43, -49, 87, 36)
  rect('#ffd28c', -42, -48, 85, 34)
  rect('#fff0b6', -39, -45, 77, 29)
  for (let y = -43; y < -15; y += 6) {
    rect('#efba7a', -42, y, 83)
    rect('#ffdda1', -37, y + 1, 73)
  }
  for (const x of [-43, -13, 9, 39]) {
    rect(wood[0], x, -48, 5, 34)
    rect(wood[2], x + 1, -47, 3, 32)
    rect(wood[3], x + 1, -47, 1, 32)
    plate(wood, x - 1, -19, 7, 6, 2)
  }
  rect(wood[1], -42, -48, 85, 8)
  rect('#b36345', -40, -40, 79, 2)
  for (const x of [-26, 26]) {
    cut(ink, x - 10, -38, 21, 19)
    rect(wood[2], x - 9, -37, 19, 17)
    rect(wood[4], x - 8, -36, 17, 15)
    for (const dx of [-7, 1])
      for (const y of [-35, -28]) {
        rect(wood[0], x + dx, y, 7, 6)
        rect(level === 3 ? '#ffaf3c' : teal[2], x + dx + 1, y + 1, 6, 5)
        rect(level === 3 ? '#ffeb71' : teal[3], x + dx + 1, y + 2, 5, 4)
        rect(level === 3 ? '#fff9bd' : teal[4], x + dx + 1, y + 3, 3, 3)
      }
    for (const dx of [-13, 10]) {
      cut(teal[0], x + dx, -36, 4, 16)
      rect(teal[3], x + dx + 1, -35, 2, 13)
      for (let j = -34; j < -22; j += 3) rect(teal[1], x + dx + 1, j, 2)
    }
    plate(wood, x - 11, -22, 23, 5, 2)
    if (level === 3) flowerBox(b, x, -21, x < 0 ? 0 : 1)
  }
  oval(ink, 0, -34, 10, 9)
  rect(ink, -10, -34, 21, 22)
  oval(wood[3], 0, -34, 9, 8)
  rect(wood[3], -9, -34, 19, 20)
  oval(teal[0], 0, -34, 8, 7)
  rect(teal[0], -8, -34, 17, 22)
  oval(teal[2], 0, -33, 7, 7)
  rect(teal[2], -7, -33, 15, 19)
  for (let x = -6; x <= 4; x += 3) {
    rect(teal[3], x, -34, 2, 19)
    rect(teal[4], x, -23, 1, 7)
  }
  cut(teal[1], -6, -37, 13, 12)
  cut(teal[0], -5, -36, 11, 10)
  heart(b, 0, -32, gold)
  cut(ink, 3, -23, 5, 5)
  cut(gold[4], 4, -22, 3, 3)
  rect(wood[5], 4, -22)
  if (level === 1) {
    plate(wood, -45, -49, 91, 9, 4)
    for (let x = -40; x <= 40; x += 8) stud(wood, x, -48)
    for (const x of [-44, 38]) {
      plate(wood, x, -56, 7, 12)
      stud(wood, x + 3, -55)
    }
    return
  }

  // Brick stove flue behind the ridge.
  cut(ink, 24, -91, 14, 30)
  rect('#ffe0a3', 25, -90, 12, 26)
  rect('#c78060', 33, -90, 4, 26)
  for (let j = 0; j < 5; j++) {
    rect('#df9562', 25, -88 + j * 4, 12)
    rect('#a8473b', 25 + (j % 2) * 5, -87 + j * 4, 5, 3)
  }
  plate(wood, 22, -92, 18, 6)
  rect(ink, 25, -91, 12, 2)

  // Six interlocking courses. Staggered seams keep the silhouette legible at 1×.
  for (let j = 0; j < 6; j++) {
    const y = -79 + j * 6
    const half = 36 + j * 3
    cut(ink, -half - 2, y - 1, 2 * half + 5, 11)
    rect(p[1], -half - 1, y, 2 * half + 3, 8)
    for (let x = -48 - (j % 2) * 6; x < half; x += 12) {
      const left = Math.max(x, -half - 1)
      const w = Math.min(half + 1, x + 12) - left
      if (w < 2) continue
      const lit = x < 20 || x < 31 - j * 4
      rect(p[lit ? 2 : 1], left, y, w - 1, 7)
      rect(p[lit ? 3 : 2], left, y, w - 1, 5)
      rect(p[lit ? 4 : 3], left, y, w - 1)
      rect(p[lit ? 4 : 3], left, y + 1, 1, 3)
      if (x < -12 && j < 2) rect(p[5], left, y, Math.min(5, w - 1))
      if (w >= 10 && (x + j * 6) % 24 === 0) stud(p, left + 5, y + 1)
    }
    rect(p[0], half, y + 1, 2, 6)
  }
  plate(p, -38, -82, 77, 7)
  for (let x = -33; x < 36; x += 11) stud(p, x, -82)
  plate(wood, -52, -42, 105, 6, 2)
  rect(wood[0], -45, -37, 91, 2)
  for (const x of [-46, -18, 13, 41]) plate(wood, x, -39, 6, 6, 2)

  // A projecting gable breaks the long roof plane. Copper rim around the attic.
  for (let j = 0; j <= 27; j++) {
    const r = Math.min(18, Math.floor(j * 0.85))
    rect(wood[0], -r - 1, j - 66, r * 2 + 3)
    rect(j % 5 ? '#ffd992' : '#edab65', -r, j - 66, r * 2 + 1)
  }
  for (const side of [-1, 1]) {
    line(ink, -4, -71, 23 * side - 4, -47, 9, 9)
    line(wood[4], -3, -68, 23 * side - 3, -44, 7, 4)
    line(p[1], -3, -70, 23 * side - 3, -46, 7, 5)
    line(side < 0 ? p[4] : p[3], -2, -70, 23 * side - 2, -46, 5, 3)
    line(side < 0 ? p[5] : p[4], 0, -70, 23 * side, -46, 2, 1)
    for (let j = 0; j < 4; j++) rect(p[2], side * (5 + 6 * j) - 1, -64 + j * 6, 3)
  }
  plate(p, -5, -73, 11, 7)
  stud(p, 0, -73)
  oval(ink, 0, -51, 9, 9)
  oval(wood[2], 0, -51, 8, 8)
  oval(wood[4], 0, -52, 7, 7)
  oval(teal[0], 0, -51, 6, 6)
  oval(level === 3 ? '#ffbf3e' : teal[3], 0, -51, 5, 5)
  oval(level === 3 ? '#fff49a' : teal[4], -1, -50, 4, 4)
  rect(wood[1], -6, -52, 13, 2)
  rect(wood[1], -1, -57, 2, 13)
  rect(wood[4], -1, -56, 1, 10)
  if (level === 3) {
    // Climbing rose on the western post, training along the eave.
    for (const [x, y] of [
      [-42, -23],
      [-43, -27],
      [-41, -31],
      [-43, -35],
      [-39, -37],
      [-35, -36],
      [-31, -37]
    ]) {
      cut(leaf[0], x - 3, y - 2, 7, 5)
      cut(leaf[3], x - 3, y - 2, 6, 4)
      rect(leaf[5], x - 2, y - 2, 3)
      rect(leaf[4], x - 3, y - 1, 2)
    }
    b.flower(-43, -30)
    b.flower(-39, -37)
    b.flower(-32, -37, coral)
    for (const s of [-1, 1]) {
      const left = s < 0 ? -44 : 18
      for (let i = 0; i < 4; i++) plate(wood, left + i * 7, -15, 4, 8, 1)
      plate(wood, left, -16, 27, 5, 2)
      for (const x of [left - 1, left + 21]) {
        plate(wood, x, -18, 7, 13)
        stud(wood, x + 3, -18)
      }
    }
  }
}

function lighthouse(b, level, variant, lit) {
  const { rect, cut, oval, line, plate, stud } = b
  oval(shadow, 2, -2, 26, 7)
  oval(shadow, 1, -1, 19, 5)
  const ivory = ['#56526d', '#828aa4', '#b4c7d0', '#ffedc5', '#ffffe9']
  // Successively wider rings give the tower a gentle taper and curved stripes.
  for (let i = 0; i < 5; i++) {
    const y = -64 + 12 * i
    const r = 11 + 2 * i
    const p = i % 2 === 0 ? ivory : coral
    for (let x = -r; x <= r; x++) {
      const u = x / r
      const dy = 2 - Math.round(2 * u * u)
      rect(ink, x, y + dy, 1, 14)
      if (Math.abs(x) === r) continue
      const light = u < -0.87 ? 2 : u < -0.69 ? 3 : u < -0.33 ? 4 : u < 0.34 ? 3 : u < 0.7 ? 2 : 1
      rect(p[light], x, y + dy + 1, 1, 11)
      rect(p[Math.max(0, light - 1)], x, y + dy + 11)
    }
    for (const x of [-r + 1, r - 3]) rect(p[1], x, y + 8, 3)
    rect(p[2], -r + 4, y + 5, 4)
    rect(p[2], -r + 4, y + 4)
    if (i === 0 || i === 2) {
      oval(ink, -1, y + 8, 4, 5)
      oval(wood[3], -1, y + 8, 3, 4)
      oval(teal[1], -1, y + 8, 2, 3)
      rect(teal[4], -2, y + 6, 2, 3)
      rect('#fffbd6', -2, y + 6)
      plate(metal, -6, y + 11, 11, 4, 2)
    }
  }
  for (const x of [-16, 6]) {
    plate(metal, x - 4, -7, 15, 7)
    stud(metal, x, -7)
    stud(metal, x + 7, -7)
  }
  oval(ink, 0, -14, 7, 7)
  rect(ink, -7, -14, 15, 12)
  oval(wood[4], 0, -14, 6, 6)
  oval(teal[0], 0, -13, 5, 6)
  rect(teal[2], -5, -13, 11, 10)
  for (const x of [-4, -1, 2]) rect(teal[3], x, -12, 2, 8)
  oval(wood[3], 0, -14, 3, 3)
  oval(ink, 0, -14, 2, 2)
  rect(lit ? gold[5] : teal[4], -1, -15, 2, 2)
  rect(gold[5], 3, -9, 2, 2)
  plate(metal, -8, -4, 17, 5, 2)
  plate(metal, -10, -1, 21, 4, 2)

  // Lantern gallery and cast iron struts.
  for (const s of [-1, 1]) {
    line(metal[0], 9 * s - 1, -54, 16 * s - 1, -66, 4)
    line(metal[2], 10 * s, -54, 16 * s, -65, 2)
  }
  plate(metal, -19, -68, 39, 7, 2)
  plate(teal, -22, -70, 45, 6, 2)
  cut(ink, -12, -88, 25, 20)
  rect(lit ? '#ffa121' : '#295677', -10, -86, 21, 16)
  rect(lit ? '#ffe65f' : '#408ea6', -9, -85, 15, 15)
  for (let i = -10; i < 9; i += 6) {
    rect(lit ? gold[5] : '#6fd3d6', i + 1, -84, 2, 3)
    rect(lit ? gold[5] : '#6fd3d6', i, -81, 2, 2)
  }
  if (lit) {
    oval('#fff099', 0, -78, 7, 7)
    oval('#fffddd', -1, -79, 5, 5)
  } else {
    oval(teal[1], 0, -78, 5, 7)
    oval(teal[3], 0, -78, 4, 6)
    oval(teal[4], -1, -79, 3, 4)
    rect('#fff8c9', -3, -81, 2, 3)
  }
  for (const x of [-12, -7, 6, 11]) {
    rect(metal[0], x, -86, 2, 17)
    rect(metal[2], x, -86, 1, 15)
  }
  for (let x = -20; x <= 20; x += 5) {
    rect(metal[0], x - 1, -73, 2, 5)
    rect(metal[3], x - 1, -72, 1, 3)
  }
  cut(ink, -22, -74, 45, 3)
  rect(metal[3], -21, -74, 43)
  rect(metal[5], -20, -74, 18)
  for (const x of [-20, 20]) {
    cut(metal[0], x - 2, -76, 5, 5)
    cut(gold[4], x - 1, -75, 3, 3)
  }

  // A tiny swallowtail pennant catches the sea breeze.
  rect(ink, -1, -107, 3, 14)
  rect(wood[5], -1, -106, 1, 12)
  for (let x = 1; x <= 17; x++) {
    const y = -106 + (x < 9 ? 0 : x < 13 ? 1 : 2)
    rect(coral[0], x, y, 1, 8)
    rect(coral[3], x, y + 1, 1, 5)
    if (x <= 6) rect(coral[4], x, y + 1, 1, 2)
  }
  for (let x = 18; x < 22; x++) {
    rect(coral[1], x, -104, 1, 22 - x)
    rect(coral[1], x, -97 - (21 - x), 1, 22 - x)
  }
  cut(ink, -2, -109, 5, 5)
  cut(gold[4], -1, -108, 3, 3)
  for (let i = 0; i < 4; i++) {
    const r = 3 + i * 3
    plate(coral, -r, -98 + 3 * i, 2 * r + 1, 6, 2)
  }
  plate(coral, -16, -87, 33, 5, 2)
  stud(coral, -12, -87)
  stud(coral, 12, -87)
  if (lit) {
    oval('#fff07830', 0, -79, 24, 21)
    oval('#fff39f30', 0, -79, 14, 12)
  }
}
const lime = ['#1b4341', '#176146', '#2d8953', '#59af42', '#98d449', '#d9ee64', '#fffaa4']
const jade = ['#193945', '#135253', '#146e59', '#209760', '#55c264', '#9ce362', '#e5f87c']

function trunk({ rect, cut, line, oval }, wide) {
  oval(shadow, 2, -2, wide ? 26 : 22, 8)
  oval(shadow, 0, -1, 13, 5)
  for (const side of [-1, 1]) {
    line(ink, -3, -20, side * (wide ? 19 : 14) - 3, -34, 7)
    line(wood[1], -2, -20, side * (wide ? 19 : 14) - 2, -34, 5)
    line(wood[3], -2, -20, side * (wide ? 19 : 14) - 2, -34, 2)
  }
  for (let y = -26; y <= 0; y++) {
    const r = y < -18 ? 6 : y < -7 ? 5 : 5 + Math.floor((y + 7) ** 2 / 9)
    rect(ink, -r, y, 2 * r + 1)
    if (y === 0) break
    rect(wood[1], -r + 1, y, 2 * r - 2)
    rect(wood[2], -r + 1, y, r - 1)
    if (y > -16) rect(wood[3], -r + 1, y, 2)
    if (y < -15) rect(wood[0], -r + 1, y, 2 * r - 1)
  }
  line(wood[0], -1, -10, -3, -2, 1, 2)
  line(wood[2], 1, -7, 2, -2)
  cut(wood[0], -1, -14, 4, 5)
  rect(wood[2], 0, -12, 1, 2)
  cut(ink, -6, -3, 7, 6)
  rect(wood[2], -4, -4, 3, 5)
  rect(wood[3], -4, -4, 1, 4)
  rect(wood[1], -2, -4, 2, 5)
}

// Cluster edges use a few straight runs and overlapping stepped leaves. Each
// crown is assembled back-to-front so branches can show through the lower edge.
function cluster(b, x, y, r, p, shade, seed) {
  const { rect, cut, oval } = b
  const ry = Math.round(r * 0.72)
  const base = shade ? 1 : 2
  const path = [
    [-0.6, -0.39, 0.4],
    [-0.95, 0.1, 0.31],
    [-0.61, 0.67, 0.38],
    [-0.13, 0.72, 0.44],
    [0.4, 0.67, 0.36],
    [0.84, 0.32, 0.45],
    [0.89, -0.26, 0.3],
    [0.37, -0.69, 0.48],
    [-0.18, -0.83, 0.42]
  ].map(([u, v, f], i) => [
    x + Math.round(r * u) + ((seed + i) % 2),
    y + Math.round(ry * v) + ((seed * 3 + i) % 3) - 1,
    Math.round(r * f),
    Math.round(ry * f)
  ])
  oval(p[0], x, y, r + 1, ry + 1)
  for (const [cx, cy, w, h] of path) cut(p[0], cx - w - 1, cy - h - 1, w * 2 + 3, h * 2 + 3)
  oval(p[base], x, y, r, ry)
  for (const [cx, cy, w, h] of path) cut(p[base], cx - w, cy - h, w * 2 + 1, h * 2 + 1)
  for (const [i, [cx, cy, w, h]] of path.entries()) {
    const c = i <= 1 || i >= 7 ? base + 2 : base + 1
    cut(p[c], cx - w, cy - h, w * 2, h + 1)
    rect(p[c], cx - 1, cy, 2, 2)
    rect(p[c - 1], cx + 1, cy + 1, w - 1)
    if (c > base + 1) {
      rect(p[c + 1], cx - w + 1, cy - h, w + 1)
      rect(p[c + 1], cx - w, cy - h + 1, 2, 1)
    }
  }
  oval(p[base + 1], x - 1, y - 1, r - 2, ry - 1)
  for (let j = 0; j < r; j++) {
    const dx = ((5 * j + j * j + seed * 3) % (2 * r - 2)) - r + 1
    const dy = ((11 * j + seed * 7) % (2 * ry - 2)) - ry + 1
    const c = dx + 2 * dy < 0 ? base + 2 : base
    rect(p[c], x + dx - 1, y + dy, 3)
    rect(p[c], x + dx, y + dy + 1, 2)
    if (c === base + 2) rect(p[c + 1], x + dx - 1, y + dy, 2)
  }
}

function tree(b, level, variant, lit, pink = false) {
  const p = pink ? cherry : [leaf, lime, jade][variant]
  trunk(b, pink)
  const spread = pink ? 4 : 0
  const clusters = [
    [3, -31, 10, 1],
    [13 + spread, -39, 9, 1],
    [-11 - spread, -40, 9, 1],
    [-4, -49, 11, 0],
    [9, -49, 9, 1],
    [-15 - spread, -32, 9, 0],
    [14 + spread, -30, 9, 1],
    [0, -29, 11, 0],
    [-6, -43, 10, 0],
    [9 + spread, -40, 8, 0],
    [-2, -51, 9, 0]
  ]
  if (pink) {
    clusters.splice(5, 0, [-23, -40, 7, 0], [22, -36, 8, 1])
  }
  clusters.forEach(([x, y, r, shade], i) => {
    cluster(b, x + ((i * variant) % 3) - 1, y + (((variant + i) % 3) - 1), r, p, shade, i + variant)
  })
  // Low sprays lean out past the woody stalks, exposing pockets of cool shade.
  for (const [i, [x, y]] of [
    [-22 - spread, -29],
    [-12 - spread, -25],
    [-5, -23],
    [3, -26],
    [7, -22],
    [17 + spread, -26],
    [9, -38],
    [-15, -45]
  ].entries()) {
    const color = i % 3 ? 3 : 4
    b.cut(p[1], x - 3, y - 1, 8, 5)
    b.cut(p[color], x - 3, y - 2, 7, 4)
    b.rect(p[color + 1], x - 2, y - 2, 4)
    b.rect(p[color + 1], x - 3, y - 1, 2)
    b.rect(p[2], x + 1, y + 1, 2, 2)
  }
  if (pink)
    for (const [i, x] of [-26, -20, 17, 24, 29].entries()) {
      const y = -28 + (i % 3)
      for (let j = 0; j < 5 + (i % 3); j++) {
        b.rect(p[0], x - 1, y + j, 3)
        b.rect(p[2], x, y + j)
      }
      b.flower(x, y + 2)
      b.flower(x + 1, y + 5 + (i % 3))
    }
  for (const [x, y] of [
    [-4, -56],
    [4, -54],
    [-15 - spread, -40],
    [11, -43],
    [-3, -34]
  ])
    b.stud(p, x, y)
  const fruit = [
    [-18, -33],
    [4, -46],
    [-10, -41],
    [15, -31],
    [0, -26],
    [11, -49],
    [8, -37]
  ]
  fruit.forEach(([x, y], i) => {
    if (pink) {
      b.flower(x, y, [cherry[0], cherry[2], cherry[3], cherry[4], cherry[5], cherry[6]])
      if (i % 2 === 0) b.flower(x + 5, y - 2)
    } else if ((variant === 1 && i % 2) || (variant === 2 && i % 3 === 0)) {
      const f = variant === 1 ? gold : coral
      b.oval(f[0], x, y, 3, 3)
      b.oval(f[3], x, y, 2, 2)
      b.rect(f[5], x - 1, y - 1, 2)
      b.rect(leaf[4], x + 1, y - 3, 3)
    }
  })
}

function bush(b, level, variant) {
  const p = [leaf, jade, lime][variant]
  cluster(b, -7, -8, 6, p, 0, variant)
  cluster(b, 7, -7, 6, p, 1, 2)
  cluster(b, 0, -11, 7, p, 0, 3)
  b.stud(p, 0, -15)
  if (variant !== 2) {
    for (const [x, y] of [
      [-8, -8],
      [1, -9],
      [7, -5]
    ])
      b.flower(x, y, variant ? gold : cherry)
  }
}
function pine(b, level, variant) {
  const { rect, cut, line, stud } = b
  const p = [jade, leaf, lime][variant]
  trunk(b, false)
  // Shingled spruce needles turn down at the tips of each terrace.
  for (let j = 0; j < 4; j++) {
    const r = 21 - 3 * j
    const y = -16 - 11 * j
    for (let x = -r; x <= r; x++) {
      const d = Math.abs(x)
      const t = Math.round(19 * (d / r) ** 1.55)
      const tip = (d + j) % 7
      const bottom = y + (tip < 2 ? 2 : tip < 4 ? 1 : tip < 6 ? 0 : 1) - Math.round((4 * d) / r)
      const top = y - 23 + t
      rect(p[0], x, top - 1, 1, bottom - top + 3)
      if (d === r) continue
      const color = x < -r * 0.8 ? 2 : x < -r * 0.12 ? 3 : x < r * 0.48 ? 2 : 1
      rect(p[color], x, top, 1, bottom - top + 1)
      rect(p[color + 1], x, top, 1, Math.min(4, bottom - top))
      rect(p[color - 1], x, bottom - 1, 1, 2)
      if ((d + j * 2) % 7 < 3) rect(p[color + 1], x, bottom - 5, 1, 3)
    }
    for (const side of [-1, 1]) {
      for (let i = 3; i < r - 4; i += 6) {
        const c = side < 0 ? 4 : 3
        const dx = i * side
        const dy = y - 14 + Math.floor(i / 3)
        line(p[c - 1], dx - 2 * side, dy, dx + 3 * side, dy + 5, 3, 4)
        line(p[c], dx - side, dy, dx + 3 * side, dy + 4, 2, 3)
        rect(p[c + 1], dx + side, dy + 2, 2)
      }
    }
    if (j < 3) stud(p, j % 2 ? 5 : -7, y - 6)
  }
  cut(p[0], -3, -74, 7, 8)
  stud(p, 0, -74)
}

function palm(b, level, variant) {
  const { rect, oval, cut, stud } = b
  const sign = variant === 1 ? -1 : 1
  const p = variant === 2 ? jade : leaf
  oval(shadow, 3, -1, 16, 6)
  oval(shadow, 1, -1, 9, 4)
  const bend = (i) => sign * Math.round(i * i * 0.13 - i * 0.6)
  for (let i = 0; i <= 9; i++) {
    const x = bend(i)
    const y = -i * 5 - 7
    const w = 6 - Math.min(3, Math.round(i / 3))
    cut(ink, x - w, y, 2 * w + 1, 9)
    rect(wood[1], x - w + 1, y + 1, w * 2 - 1, 6)
    rect(wood[2], x - w + 1, y + 1, w + 1, 5)
    rect(wood[3], x - w + 1, y + 1, 2, 4)
    rect(wood[4], x - w + 1, y + 2, 2)
    rect(wood[0], x + w - 3, y + 5, 2)
    rect(wood[0], x + w - 2, y + 4)
  }
  const cx = bend(9)
  // Each frond is a row of bent blades. The arc and notches are asymmetric.
  const frond = (len, rise, end, thick, sun, n) => {
    const spans = []
    for (let u = 0; u <= Math.abs(len); u++) {
      const t = u / Math.abs(len)
      const x = cx + sign * Math.sign(len) * u
      const y = -49 + Math.round(end * t - rise * 4 * t * (1 - t))
      const w = Math.round(thick * Math.sin(Math.PI * (0.09 + 0.91 * t)))
      const notch = (u + n) % 6
      const bottom = y + w - (notch < 2 ? Math.min(3 - notch, w) : 0)
      spans.push([x, y, bottom, w])
      cut(p[0], x - 1, y - 1, 3, bottom - y + 3)
    }
    for (const [x, y, bottom, w] of spans) {
      const i = sun ? 3 : 2
      rect(p[i - 1], x, y, 1, bottom - y + 1)
      rect(p[i], x, y, 1, bottom - y - 1)
      rect(p[i + 1], x, y, 1, Math.min(Math.ceil(w / 3), bottom - y))
      if (w > 4) rect(p[i + 2], x, y)
    }
  }
  frond(12, 8, -12, 6, false, 2)
  frond(-17, 9, -9, 7, true, 3)
  frond(24, 7, 4, 7, false, 1)
  frond(-28, 9, 4, 8, true, 2)
  frond(20, 7, 16, 8, false, 4)
  frond(-21, 5, 16, 9, true, 5)
  for (const [dx, dy] of [
    [4, 1],
    [-4, 2],
    [1, 5]
  ]) {
    const x = cx + dx,
      y = -47 + dy
    oval(ink, x, y, 4, 4)
    oval(wood[1], x, y, 3, 3)
    oval(wood[2], x - 1, y - 1, 2, 2)
    rect(wood[4], x - 2, y - 2, 2)
    rect(wood[0], x + 1, y + 1)
  }
  stud(p, cx, -51)
}
function rock({ rect, line, cut, stud }, level, variant) {
  const stone = (x, y, r) => {
    const h = Math.ceil(1.4 * r)
    for (let i = 0; i <= h; i++) {
      const left = Math.round(Math.max(0, 0.66 * r - i, i - h + 2))
      const right = Math.ceil(Math.max(0, 0.5 * (h - i) - 1, i - h + 3))
      const split = Math.floor(i * 0.5)
      const w = 2 * r - left - right + 1
      rect(metal[0], x - r + left, y - h + i, w)
      if (i === 0 || i === h) continue
      rect(metal[1], x - r + left + 1, y - h + i, w - 2)
      rect(metal[2], x - r + left + 1, y - h + i, w - split - 1)
      rect(metal[3], x - r + left + 1, y - h + i, Math.max(0, r - left - split))
      if (i <= r / 2) rect(metal[4], x - r + left + 1, y - h + i, w - 3)
    }
    if (r > 6) {
      cut(metal[3], x - 5, y - h + 1, 10, 5)
      stud(metal, x, y - h + 1)
      line(metal[1], x, y - 1, x + 2, y - 5)
      rect(metal[3], x, y - 6, 2)
    }
  }
  if (variant !== 1) stone(5, -3, 7)
  stone(-3, -1, variant === 1 ? 7 : 9)
  stone(9, 0, 5)
  if (variant === 2) {
    cut(leaf[2], -5, -9, 5, 3)
    rect(leaf[4], -4, -9, 3)
    rect(leaf[3], -6, -8, 2, 2)
  }
}

function lamp({ rect, cut, oval, plate, stud }, level, variant, lit) {
  cut(ink, -3, -30, 7, 29)
  rect(metal[1], -2, -29, 5, 27)
  rect(metal[3], -2, -28, 1, 25)
  rect(metal[2], -1, -27, 1, 23)
  plate(metal, -5, -6, 11, 6, 2)
  plate(gold, -4, -9, 9, 4, 1)
  plate(gold, -4, -21, 9, 6, 1)
  cut(ink, -7, -34, 15, 15)
  rect(metal[2], -6, -33, 13, 12)
  const p = lit ? gold : teal
  rect(p[1], -5, -33, 11, 12)
  rect(p[3], -5, -32, 10, 10)
  rect(p[4], -5, -32, 7, 9)
  rect(p[5], -4, -30, 4, 6)
  rect(metal[1], 2, -33, 2, 12)
  rect(metal[3], -7, -30, 1, 8)
  plate(metal, -8, -22, 17, 5, 2)
  plate(metal, -9, -35, 19, 5, 2)
  plate(metal, -6, -38, 13, 5, 2)
  stud(gold, 0, -39)
  if (lit) {
    oval('#ffd14627', 0, -27, 15, 15)
    oval('#ffcf4a35', 0, -27, 10, 10)
  }
}

function bench({ rect, cut, stud, plate }) {
  for (const x of [-15, 11]) {
    plate(teal, x, -19, 5, 19, 2)
    cut(teal[0], x - 1, -3, 7, 3)
  }
  for (const y of [-21, -15]) {
    plate(wood, -18, y, 37, 6, 2)
    for (const x of [-14, 13]) {
      rect(wood[0], x, y + 2, 2, 2)
      rect(wood[5], x, y + 2)
    }
  }
  plate(wood, -18, -10, 37, 8, 4)
  rect(wood[2], -17, -8, 35)
  for (const x of [-18, 13]) {
    plate(teal, x, -12, 6, 9)
    stud(teal, x + 3, -13)
  }
}

function mailbox(b, level, variant, lit) {
  const { rect, cut, plate, oval, stud } = b
  plate(wood, -3, -15, 7, 15)
  plate(wood, -11, -13, 23, 5, 2)
  const p = roofs[variant]
  cut(ink, -10, -24, 21, 13)
  cut(ink, -8, -26, 17, 6)
  rect(p[1], -9, -23, 19, 11)
  rect(p[3], -9, -23, 18, 7)
  rect(p[4], -8, -24, 16, 3)
  rect(p[5], -7, -24, 12)
  stud(p, 2, -26)
  oval(ink, -4, -20, 6, 6)
  rect(ink, -10, -20, 13, 8)
  oval(p[2], -4, -20, 5, 5)
  rect(p[2], -9, -20, 11, 7)
  rect(p[3], -9, -20, 9, 6)
  rect(ink, -8, -20, 9, 3)
  rect(p[5], -7, -21, 7)
  rect(metal[0], 6, -29, 2, 13)
  cut(ink, 5, -31, 9, 6)
  rect(gold[3], 6, -30, 7, 4)
  rect(gold[5], 6, -30, 6)
  cut(ink, 5, -19, 4, 4)
  rect(gold[5], 6, -18, 2, 2)
  if (lit) letter(b, -4, -16)
}

function crate({ rect, stud, plate, line }) {
  plate(wood, -11, -19, 23, 19, 6)
  for (let x = -7; x <= 7; x += 5) rect(wood[1], x, -12, 1, 10)
  for (const sign of [-1, 1]) {
    line(wood[0], 8 * sign - 1, -12, -8 * sign - 1, -3, 3)
    line(wood[3], 8 * sign - 1, -12, -8 * sign - 1, -3, 2)
    line(wood[4], 8 * sign - 1, -12, -8 * sign - 1, -3)
    rect(wood[3], 9 * sign - 1, -12, 2, 11)
    stud(wood, 5 * sign, -18)
  }
  rect(wood[4], -10, -13, 21)
  rect(wood[3], -10, -2, 20)
  for (const x of [-9, 8]) for (const y of [-12, -3]) rect(wood[0], x, y, 2)
}

function sign(b, level, variant) {
  const { rect, line, plate, stud } = b
  plate(wood, -3, -23, 7, 23)
  stud(wood, 0, -23)
  plate(wood, -11, -21, 23, 13)
  rect(wood[3], -10, -17, 20, 7)
  if (variant === 2) {
    heart(b, 0, -15, coral)
  } else {
    const s = variant ? -1 : 1
    rect(wood[0], -6, -15, 13, 2)
    for (const dy of [-3, 3]) {
      line(wood[0], 3 * s - 1, -15 + dy, 6 * s - 1, -15, 2)
    }
  }
}

function fence({ rect, plate, stud }) {
  for (const y of [-13, -7]) {
    rect(wood[0], -16, y, 32, 5)
    rect(wood[3], -16, y + 1, 32, 2)
    rect(wood[4], -16, y + 1, 32)
  }
  plate(wood, -12, -17, 8, 17)
  plate(wood, 4, -17, 8, 17)
  for (const x of [-8, 8]) {
    stud(wood, x, -17)
    rect(wood[0], x - 1, -11, 2, 2)
    rect(wood[4], x - 1, -11)
  }
}

function flowers({ rect, line, flower }, level, variant) {
  const petals = [cherry, gold, ['#422f62', '#775290', '#9a78b8', '#b887e5', '#e1a3f5', '#fff3f3']]
  for (const [i, [x, y]] of [
    [-6, -5],
    [1, -9],
    [6, -5]
  ].entries()) {
    line(leaf[1], x, y, Math.trunc(0.7 * x), 0, 2, 1)
    line(leaf[2], x - 3, -3, x, 0, 2, 1)
    rect(leaf[4], x - 3, -3, 2)
    rect(leaf[3], x + 1, -2, 3)
    flower(x, y, petals[(i === 1 ? variant + 1 : variant) % 3])
  }
}
function letter({ rect, cut, line }, x, y) {
  cut(ink, x - 6, y - 4, 13, 9)
  rect('#fff3cf', x - 5, y - 3, 11, 7)
  for (const side of [-1, 1]) {
    line(wood[3], x + side * 5, y - 3, x, y + 1)
    line(wood[4], x + side * 5, y + 3, x + side * 3, y + 1)
  }
  rect(coral[2], x - 1, y, 3, 2)
  rect(coral[4], x - 1, y)
  rect(coral[1], x, y + 2)
}

function boat(b, level, variant) {
  const { rect, cut, oval, line, stud, plate } = b
  const p = roofs[variant]
  oval('#0e5b7970', 2, -3, 25, 6)
  oval('#116488a0', 0, -3, 20, 5)
  for (let row = 0; row < 14; row++) {
    const l = -24 + Math.floor((row * row) / 24)
    const r = 23 - Math.floor((row * row) / 19)
    const y = -14 + row
    const w = r - l + 1
    rect(ink, l, y, w)
    if (row > 0 && row < 13) {
      rect(row < 7 ? wood[2] : p[1], l + 1, y, w - 2)
      rect(row < 7 ? wood[4] : p[3], l + 2, y, w - 7)
      if (row === 9) rect(wood[5], l + 1, y, w - 2)
      if (row === 11) rect(p[2], l + 1, y, w - 2)
    }
    if (row >= 2 && row <= 4) {
      rect(wood[0], l + 4, y, w - 9)
      rect(wood[1], l + 7, y, w - 14)
      for (const dx of [-13, 9]) rect(wood[3], dx, y, 3)
    }
  }
  rect(wood[0], -21, -8, 42)
  rect(wood[5], -21, -9, 42)
  for (const x of [-17, 14]) stud(wood, x, -12)
  plate(wood, -4, -47, 4, 36, 2)
  // Curved cream mainsail and a striped jib.
  for (let i = 0; i < 25; i++) {
    const y = i - 41
    const r = 2 + Math.round(17 * (1 - (1 - i / 24) ** 1.7))
    const l = -6 - Math.round((14 * i) / 24)
    rect(teal[0], 0, y, r)
    rect(teal[0], l, y, -4 - l)
    if (i > 0 && i < 24) {
      rect('#d7bb90', 1, y, r - 2)
      rect('#fff2c2', 1, y, r - 5)
      rect('#fffde9', 2, y, Math.round(r * 0.45))
      rect(i % 10 < 5 ? p[3] : '#fff3ca', l + 1, y, -6 - l)
      rect(i % 10 < 5 ? p[4] : '#fffde9', l + 1, y)
    }
  }
  heart(b, 8, -24, p)
  for (let i = 0; i < 13; i++) {
    const h = 3 - Math.floor(i / 4)
    rect(p[0], i - 1, -45 - h, 1, h * 2 + 1)
    rect(p[3], i - 1, -44 - h, 1, h * 2 - 1)
  }
  line('#c6fcf1', -25, -2, -19, -2)
  line('#c6fcf1', -16, 1, -10, 1)
  line('#c6fcf1', 9, 1, 19, 1)
  line('#c6fcf1', 21, -2, 25, -2)
}
function chest(b, level, variant, lit) {
  const { plate, rect, oval, cut, stud } = b
  plate(wood, -13, -13, 27, 13, 4)
  rect(wood[1], -12, -5, 25)
  for (const x of [-12, 9]) {
    plate(gold, x, -12, 4, 11, 2)
    rect(gold[5], x + 1, -5)
  }
  if (lit) {
    plate(wood, -13, -25, 27, 14)
    cut(ink, -11, -22, 23, 9)
    rect(coral[0], -10, -21, 21, 8)
    rect(coral[1], -9, -19, 18, 5)
    for (const x of [-12, 9]) plate(gold, x, -25, 4, 13, 2)
    cut(ink, -11, -15, 23, 7)
    for (const [x, y] of [
      [5, -14],
      [-6, -14],
      [0, -16],
      [-8, -11],
      [0, -11],
      [7, -11]
    ]) {
      oval(gold[1], x, y, 3, 2)
      oval(gold[4], x, y - 1, 3, 1)
      rect(gold[5], x - 2, y - 2, 3)
    }
    cut(teal[0], 1, -16, 6, 6)
    cut(teal[4], 2, -15, 4, 4)
    rect(teal[5], 2, -14, 3)
    rect(wood[4], -11, -9, 23)
  } else {
    cut(ink, -13, -19, 27, 10)
    plate(wood, -13, -18, 27, 10, 5)
    rect(wood[1], -12, -16, 25)
    for (const x of [-11, 7]) {
      plate(gold, x, -19, 5, 11, 4)
      stud(gold, x + 2, -18)
    }
    rect(ink, -13, -9, 27)
  }
  plate(gold, -4, -12, 9, 9)
  cut(ink, -1, -10, 3, 3)
  rect(ink, 0, -8, 1, 3)
}

function campfire({ rect, oval, line, cut }, level, variant, lit, phase) {
  for (const [x, y] of [
    [-8, -9],
    [0, -10],
    [8, -9],
    [-11, -5],
    [11, -5],
    [-7, -2],
    [7, -2],
    [0, -2]
  ]) {
    cut(metal[0], x - 3, y - 2, 7, 5)
    cut(metal[2], x - 2, y - 2, 5, 4)
    rect(metal[4], x - 2, y - 2, 3)
  }
  for (const sign of [-1, 1]) {
    line(ink, -8 * sign - 2, -12, 8 * sign - 2, -6, 5)
    line(wood[1], -8 * sign - 1, -11, 8 * sign - 1, -5, 3)
    line(wood[3], -8 * sign - 1, -11, 8 * sign - 1, -5)
    oval(wood[0], 8 * sign, -4, 2, 2)
    oval(wood[3], 8 * sign, -4, 1, 1)
  }
  if (!lit) {
    oval(coral[0], 0, -8, 6, 3)
    for (const [x, y] of [
      [-5, -8],
      [-1, -10],
      [1, -7],
      [4, -9],
      [-2, -6]
    ]) {
      cut(coral[2], x - 1, y - 1, 4, 3)
      rect(coral[4], x - 1, y, 2)
      rect(gold[5], x, y - 1)
    }
    return
  }
  oval('#ffad3334', 0, -12, 15, 13)
  for (const [dx, h, w] of [
    [-5, 9, 4],
    [4, 12, 4],
    [0, 17, 6]
  ]) {
    const t = (phase + dx + 6) % 6
    const height = h + [0, 2, 1, 0, -2, -1][t]
    const lean = [-2, -1, 0, 1, 0, -1][t]
    for (let j = 0; j <= height; j++) {
      const y = -6 - j
      const f = j / height
      const x = dx + Math.round(f * f * lean + Math.sin(f * 7) * 1.3)
      const r = Math.floor(w * Math.sin((0.24 + f * 0.76) * Math.PI) * (1 - f / 2))
      rect(coral[1], x - r, y, 2 * r + 1)
      rect(coral[3], x - r + 1, y, 2 * r - 1)
      rect(gold[4], x - r + 2, y, 2 * r - 3)
      rect(gold[5], x - r + 3, y, 2 * r - 5)
    }
  }
  rect(gold[4], -5 + phase, -25 - phase, 2, 2)
  rect(coral[4], 6 - phase, -22 - ((phase + 2) % 6), 1, 2)
}

function parcel(b, level, variant, lit) {
  const { rect, cut, line, plate } = b
  const paper = ['#633947', '#995338', '#d98944', '#efac5c', '#ffda86', '#fff0b1']
  plate(paper, -12, -15, 25, 15, 4)
  rect(paper[3], -11, -10, 20, 8)
  rect(paper[4], -11, -10, 2, 7)
  if (lit) {
    plate(paper, -11, -21, 23, 9)
    cut(ink, -11, -15, 23, 7)
    rect(wood[1], -10, -14, 21, 5)
    for (const side of [-1, 1]) {
      line(ink, 10 * side - 1, -16, 16 * side - 1, -12, 3, 7)
      line(paper[4], 10 * side, -15, 16 * side, -11, 1, 5)
    }
    letter(b, 0, -16)
    rect(paper[5], -11, -9, 23)
  } else {
    plate(paper, -13, -17, 27, 9, 5)
    rect(coral[2], -12, -15, 25, 2)
    rect(coral[4], -12, -15, 24)
    rect(coral[1], -2, -16, 5, 15)
    rect(coral[3], -1, -16, 3, 14)
    // Satin bow, with a visible gap in each loop.
    for (const side of [-1, 1]) {
      const x = side < 0 ? -8 : 0
      cut(ink, x, -22, 9, 7)
      cut(coral[2], x + 1, -21, 7, 5)
      rect(coral[4], x + 2, -21, 4)
      rect(coral[5], x + 1, -20, 2)
      rect(coral[0], x + 3, -19, 3, 2)
      line(coral[1], -1, -17, 6 * side - 1, -12, 3)
      line(coral[3], -1, -17, 6 * side - 1, -12, 2)
    }
    cut(coral[0], -2, -20, 5, 5)
    cut(coral[3], -1, -19, 3, 3)
    rect(coral[5], -1, -19, 2)
  }
  cut(wood[0], -5, -10, 11, 9)
  cut(paper[5], -4, -9, 9, 7)
  heart(b, 0, -6, coral)
}
function cat(b, level, variant, lit, phase) {
  const { rect, cut, line, oval } = b
  const cream = '#fff3ce',
    soft = '#eab58c',
    fur = '#fa9938',
    dark = '#c9592d'
  const eye = '#221931'
  const wash = !lit && phase >= 9 && phase <= 12
  const blink = !lit && phase === 5
  const leap = lit ? [0, 1, 4, 6, 6, 4, 1, 0][phase % 8] : 0
  const y = -leap,
    head = y + (wash ? 1 : 0)
  // White-tipped tail follows the jump with a slight delay.
  const wave = [0, 1, 1, 2, 2, 1, 0, -1][phase % 8]
  const tail = [
    [4, -3],
    [8, -3],
    [10, -5],
    [10 + wave, -8],
    [9 + wave, -10]
  ]
  for (const outline of [true, false]) {
    for (let i = 1; i < tail.length; i++) {
      const [ax, ay] = tail[i - 1]
      const [bx, by] = tail[i]
      const n = outline ? 2 : 1
      line(outline ? eye : [null, dark, fur, dark, cream][i], ax - n, y + ay - n, bx - n, y + by - n, n * 2 + 1)
    }
  }
  // Round belly, hind paws and an oxblood leather mail sling.
  oval(eye, 0, y - 5, 7, 5)
  oval(fur, 0, y - 5, 6, 4)
  oval(cream, -1, y - 6, 4, 4)
  rect(coral[0], -5, y - 10, 11, 3)
  rect(coral[3], -4, y - 9, 8)
  for (const s of [-1, 1]) {
    const dx = s * (leap > 1 ? 4 : 3)
    cut(eye, dx - 2, y - 4, 5, 5)
    rect(soft, dx - 1, y - 3, 3, 3)
    rect(cream, dx - 1, y - 3, 3, 2)
    rect(cream, dx - 1, y - 1, 1)
  }
  line(wood[0], 2, y - 10, -6, y - 5, 2, 3)
  line(wood[3], 2, y - 10, -6, y - 5)
  cut(eye, -10, y - 9, 10, 8)
  rect(wood[2], -9, y - 8, 8, 6)
  rect(cream, -9, y - 8, 8, 5)
  line(wood[3], -9, y - 8, -6, y - 5)
  line(wood[3], -2, y - 8, -5, y - 5)
  rect(coral[2], -6, y - 6, 2, 2)

  // The ears stay above the face silhouette in every expression.
  const face = [
    '.##...........##.',
    '.#f#.........#f#.',
    '.#fh#########hf#.',
    '.#fp#hfffffdfpf#.',
    '.#fphffdfdfdfpf#.',
    '.#hfffdfffdfdff#.',
    '#hhfffhcccfffffd#',
    '#hfffhcccccffffd#',
    '#fffccccccccfffd#',
    '#ffccccccccccffd#',
    '.#ccccccccccccc#.',
    '..#ccccccccccs#..',
    '...##sssssss##...',
    '.....#######.....'
  ]
  const palette = { '#': eye, f: fur, d: dark, h: '#ffd277', c: cream, p: '#ed677a', s: soft }
  for (const [i, row] of face.entries()) {
    for (let j = 0; j < row.length; j++) {
      if (row[j] !== '.') rect(palette[row[j]], j - 9, head - 23 + i)
    }
  }
  for (const s of [-1, 1]) {
    const x = -1 + s * 4
    if (wash || lit) {
      rect(eye, x - 1, head - 16, 3)
      rect(eye, x - 2, head - 15)
      rect(eye, x + 2, head - 15)
    } else if (blink) {
      rect(eye, x - 1, head - 15, 3)
    } else {
      rect(eye, x - 1, head - 17, 3, 4)
      rect('#ffffe4', x - 1, head - 17)
      rect(teal[3], x, head - 14)
    }
    rect('#ef8b75', x - 1, head - 13, 3)
    const whiskerX = s === 1 ? 5 : -10
    rect(wood[0], whiskerX, head - 14, 4)
    rect(wood[0], whiskerX + s, head - 12, 3)
  }
  rect(wood[0], -2, head - 15, 3)
  rect('#ed6b74', -1, head - 15)
  rect(eye, -1, head - 14)
  rect(eye, -3, head - 13, 2)
  rect(eye, 0, head - 13, 2)
  if (lit || wash) {
    rect(coral[0], -2, head - 13, 3, 2)
    rect(cherry[4], -1, head - 12, 2, 1)
  }
  if (wash) {
    const lick = phase % 2
    cut(eye, 0, -10 - lick, 5, 7)
    cut(cream, 1, -10 - lick, 3, 5)
    rect(cherry[3], 0, -10 - lick, 2)
    rect(soft, 2, -6 - lick, 2)
  } else if (leap > 1) {
    for (const s of [-1, 1]) {
      const px = s * 8 - 1
      cut(eye, px - 2, y - 12, 5, 5)
      cut(cream, px - 1, y - 11, 3, 3)
      rect(cherry[4], px, y - 10)
    }
  }
}

// Width × height includes the eight rows below the feet reserved for shadows.
const scenery = {
  cat: [36, 42, cat],
  chest: [34, 37, chest],
  campfire: [36, 42, campfire],
  parcel: [40, 37, parcel],
  boat: [60, 61, boat],
  rock: [34, 28, rock],
  lamp: [36, 54, lamp],
  bench: [44, 34, bench],
  mailbox: [32, 44, mailbox],
  crate: [28, 30, crate],
  sign: [28, 36, sign],
  fence: [36, 29, fence],
  flowers: [24, 22, flowers],
  pine: [56, 88, pine],
  palm: [76, 86, palm],
  tree: [68, 78, tree],
  sakura: [80, 78, (b, level, v, lit) => tree(b, level, v, lit, true)],
  bush: [38, 31, bush],
  cottage: [120, 104, cottage],
  lighthouse: [64, 124, lighthouse]
}
const cache = new Map()
const switchable = new Set(['lamp', 'mailbox', 'chest', 'parcel', 'cat', 'lighthouse', 'campfire'])
const singlePalette = new Set([
  'cat',
  'chest',
  'campfire',
  'parcel',
  'lamp',
  'bench',
  'crate',
  'fence',
  'lighthouse'
])
// Small contact shadows are baked into each sprite just once. Tall buildings,
// boats and trees paint their own footprints as part of the silhouette.
const footprints = {
  cat: [11, 3],
  chest: [15, 4],
  campfire: [15, 4],
  parcel: [14, 4],
  rock: [14, 4],
  lamp: [7, 3],
  bench: [20, 4],
  mailbox: [7, 3],
  crate: [12, 4],
  sign: [7, 3],
  flowers: [9, 2],
  bush: [16, 4]
}

export function prop(ctx, kind, x, y, { time = 0, level = 3, variant = 0, lit = false, scale = 1 } = {}) {
  if (!Object.hasOwn(scenery, kind)) return
  const [w, h, paint] = scenery[kind]
  const stage = kind === 'cottage' ? Math.max(0, Math.min(3, level | 0)) : 3
  const style = singlePalette.has(kind) ? 0 : Math.abs(variant | 0) % 3
  const active = lit && switchable.has(kind)
  time = Number.isFinite(time) ? Math.max(0, time) : 0
  const phase =
    kind === 'campfire' && active
      ? Math.floor(time * 8) % 6
      : kind === 'cat'
        ? Math.floor(time * (lit ? 10 : 5)) % (lit ? 8 : 16)
        : 0
  const key = kind + ':' + stage + ':' + style + ':' + Number(!!active) + ':' + phase
  let sprite = cache.get(key)
  if (!sprite) {
    sprite =
      typeof OffscreenCanvas === 'function'
        ? new OffscreenCanvas(w, h)
        : Object.assign(document.createElement('canvas'), { width: w, height: h })
    const pen = sprite.getContext('2d')
    pen.translate(w / 2, h - 8)
    const b = brush(pen)
    if (kind === 'fence') {
      for (const x of [-8, 8]) b.oval(shadow, x + 1, 0, 6, 2)
      b.rect('#1644492a', -16, -2, 32, 2)
    } else if (footprints[kind]) {
      const [rx, ry] = footprints[kind]
      const airborne = kind === 'cat' && active && phase >= 2 && phase <= 5
      if (airborne) b.oval('#16444938', 1, 0, rx - 3, ry - 1)
      else {
        b.oval(shadow, 1, 0, rx, ry)
        b.oval('#25304132', 0, -1, rx - 3, ry - 1)
      }
    }
    paint(b, stage, style, active, phase)
    cache.set(key, sprite)
  }
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.translate(Math.round(x), Math.round(y))
  if (scale !== 1) ctx.scale(scale, scale)
  ctx.drawImage(sprite, -w / 2, 8 - h)
  if (kind === 'cottage' && stage === 3) {
    const { oval } = brush(ctx)
    const alpha = ctx.globalAlpha
    for (let i = 0; i < 3; i++) {
      const t = (time * 0.38 + i / 3) % 1
      const r = 2 + Math.floor(t * 4)
      const dx = 31 + Math.round(10 * t + 2 * Math.sin(t * 7))
      const dy = -94 - Math.round(19 * t)
      ctx.globalAlpha = alpha * 0.59 * (1 - t)
      oval('#fff3e2', dx, dy, r, r - 1)
      ctx.globalAlpha *= 0.5
      oval('#fff8eb', dx + r - 1, dy - 1, r - 1, r - 1)
    }
  }
  ctx.restore()
}

// Shared with the cutaway interior for matching plastic, timber and flowers.
export { brush, heart, ink, wood, metal, teal, roofs, coral, gold, leaf, cherry }
