// The house opens like a toy set. All positions below are in the 288 × 212
// interior canvas. Actors use the same foot coordinates as the island.
import { drawMosaic } from './mosaic.js'
import { brush, heart, ink, wood, metal, teal, roofs, coral, gold, leaf, cherry } from './props.js'

export const roomBounds = { left: 90, right: 198, top: 96, bottom: 184 }
export const roomSpots = [
  { x: 92, y: 134 },
  { x: 196, y: 134 },
  { x: 144, y: 96 }
]

const cream = '#fff3cd'
const ebony = '#2b213b'
const shade = '#552a414f'
const paper = ['#694158', '#a15f51', '#c58562', '#eeb681', '#ffdda1', '#fff1c7']
const velvet = ['#612746', '#8b2e49', '#bf4052', '#e55556', '#ff8572', '#ffb79a']
const blue = roofs[1]
const width = 288,
  height = 212

function flooring(b, night) {
  const { rect, cut } = b
  const planks = night
    ? ['#974648', '#a45149', '#914347', '#9f4a47', '#a55248']
    : ['#dc8955', '#e39458', '#d47e51', '#e18a52', '#da8150']
  const gap = night ? '#693543' : '#ae5940'
  const glint = night ? '#bb6851' : '#f6ac62'
  cut(ebony, 6, 74, 276, 132)
  rect(gap, 17, 75, 254, 122)
  for (let j = 0; j < 12; j++) {
    const y = 76 + j * 10
    let x = 17 - ((j * 27) % 53)
    for (let i = 0; x < 271; i++) {
      const k = i + j * 5
      const len = 42 + ((k * 71) % 22)
      const l = Math.max(17, x)
      const w = Math.min(x + len, 271) - l
      if (w >= 2) {
        rect(planks[(i * 3 + j) % 5], l + 1, y, w - 1, 9)
        rect(glint, l + 1, y, w - 2)
        if (w >= 18) {
          rect(gap, l + 3, y + 4, 2)
          rect(glint, l + 3, y + 5, 2)
          const streak = l + 6 + ((k * 17) % (w - 15))
          rect(glint, streak, y + 2 + (k % 5), 3 + (k % 6))
          rect(glint, streak + 2, y + 3 + (k % 5), 3)
          if (k % 4 === 0) rect(gap, streak, y + 3, 4)
        }
      }
      x += len
    }
  }
  rect('#55233355', 16, 77, 256, 9)
  rect(shade, 16, 80, 12, 116)
  rect(shade, 260, 80, 12, 116)
  if (!night) {
    for (const x of [56, 203]) {
      for (let y = 84; y < 124; y++) {
        const left = x + Math.floor((y - 84) / 2)
        for (const dx of [0, 17]) rect(y < 112 ? '#ffe27a39' : '#ffe27a25', left + dx, y, 14)
      }
    }
  }
}

function gingham({ rect, cut }, night) {
  const p = night
    ? ['#673342', '#934047', '#b45451', '#d67b60', '#e9ae82', '#faca85']
    : ['#8a3847', '#bd444d', '#de665b', '#f49578', '#ffd7a2', '#fff0bf']
  cut(shade, 88, 105, 115, 76)
  for (let x = 91; x <= 196; x += 4) {
    rect(p[4], x, 99, 2, 4)
    rect(p[1], x, 100, 2)
    rect(p[0], x, 176, 2, 5)
    rect(p[4], x, 176, 2, 4)
    rect(p[1], x, 178, 2)
  }
  cut(p[0], 88, 102, 112, 76)
  rect(p[2], 89, 103, 110, 73)
  rect(p[5], 90, 104, 108, 71)
  rect(p[2], 91, 105, 106, 69)
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 8; j++) {
      const x = 96 + 8 * i,
        y = 108 + 8 * j
      rect(p[4 - (i % 2) - (j % 2)], x, y, 8, 8)
    }
  for (const x of [92, 193]) for (let y = 109; y < 173; y += 6) rect(p[5], x, y, 3)
  for (const x of [92, 191])
    for (const y of [105, 169]) {
      cut(p[1], x - 1, y - 1, 7, 7)
      rect(p[5], x + 2, y, 1, 5)
      rect(p[5], x, y + 2, 5)
    }
}

function shell(b, p, night) {
  const { rect, cut, plate, stud } = b
  cut(ebony, 5, 9, 278, 76)
  rect(night ? '#b96653' : '#ffe4a5', 14, 14, 260, 62)
  // Spaced wallpaper sprigs between the windows and the beams.
  for (let row = 0; row < 5; row++) {
    for (let x = 26 + 8 * (row % 2); x < 265; x += 16) {
      const y = 21 + row * 10
      rect(night ? '#cd7760' : '#f5c585', x, y, 2, 4)
      rect(night ? '#cd7760' : '#f5c585', x - 1, y + 1, 4, 2)
    }
  }
  rect('#612c4540', 14, 16, 260, 7)
  plate(wood, 12, 63, 264, 19, 3)
  for (let x = 14; x < 272; x += 10) {
    rect(wood[1], x, 67, 1, 12)
    rect(wood[3], x + 1, 67, 1, 11)
  }
  plate(wood, 12, 77, 264, 7, 2)
  for (const x of [18, 108, 170, 260]) {
    plate(wood, x, 16, 10, 65)
    rect(wood[3], x + 2, 20, 2, 56)
    rect(wood[1], x + 7, 20, 1, 56)
    plate(wood, x - 2, 70, 14, 14, 4)
    plate(wood, x - 2, 19, 14, 9, 2)
    rect(wood[0], x + 4, 74, 2, 3)
  }
  // The low side walls and the two front blocks leave the doormat unobstructed.
  for (const x of [5, 269]) {
    plate(wood, x, 9, 14, 194, 4)
    for (let y = 21; y < 194; y += 16) {
      plate(p, x, y, 14, 17, 12)
      rect(p[3], x + 2, y + 3, 10, 11)
      stud(p, x + 7, y + 6)
    }
    for (const y of [69, 187]) {
      plate(wood, x - 2, y, 18, 18, 6)
      plate(p, x - 3, y, 20, 12, 6)
      stud(p, x + 2, y + 1)
      stud(p, x + 11, y + 1)
    }
  }
  for (const x of [17, 167]) {
    plate(wood, x, 193, 104, 13, 4)
    for (let i = 0; i < 6; i++) {
      const dx = x + 1 + i * 17
      plate(p, dx, 192, 18, 10, 5)
      stud(p, dx + 5, 193)
      stud(p, dx + 13, 193)
    }
  }
  plate(wood, 118, 195, 52, 8, 4)
  plate(wood, 116, 201, 56, 8, 4)
  for (let i = 0; i < 14; i++) {
    const x = 4 + i * 20
    plate(p, x, 6, 21, 13, 6)
    stud(p, x + 5, 6)
    stud(p, x + 15, 6)
  }
  plate(wood, 4, 16, 281, 6, 2)
}

function seascape(b, x, night, east) {
  const { rect, cut, oval, plate, stud } = b
  const curtain = night ? ['#37263f', '#3c395d', '#405273', '#576590', '#887f9b', cream] : teal
  plate(wood, x - 24, 25, 49, 42)
  rect(wood[4], x - 22, 28, 45, 36)
  rect(ink, x - 21, 29, 43, 34)
  rect(night ? '#342d65' : '#6acde3', x - 20, 30, 41, 31)
  rect(night ? '#64528e' : '#afe7e3', x - 20, 38, 41, 8)
  rect(night ? '#be708e' : '#fff7c2', x - 20, 46, 41, 5)
  if (east) {
    oval(night ? '#ffe9ae' : '#fff59c', x + 9, 38, 5, 5)
    if (night) oval('#342d65', x + 11, 36, 4, 4)
  }
  if (night) {
    for (const [dx, y] of [
      [-13, 35],
      [-5, 41],
      [4, 33],
      [12, 41],
      [-8, 32]
    ])
      rect('#ffeaba', x + dx, y, 2)
  } else {
    cut('#ffffed', x - 14, 38, 10, 4)
    cut('#ffffed', x - 11, 36, 5, 5)
    cut('#ffffed', x - 5, 40, 6, 2)
  }
  rect(night ? '#255774' : '#41b8d9', x - 20, 51, 41, 10)
  for (const [dx, y] of [
    [-9, 53],
    [-5, 57],
    [4, 55],
    [11, 53],
    [14, 58]
  ]) {
    rect(night ? '#5b93a6' : '#b5f8ee', x + dx, y, 4)
  }
  const edge = east ? -1 : 1
  for (let i = 0; i < 16; i++) {
    const h = Math.round(10 * (1 - i / 16) ** 1.25)
    rect(night ? '#263953' : '#409479', x + (20 - i) * edge, 52 - h, 1, h + 2)
  }
  rect(wood[0], x - 1, 29, 3, 33)
  rect(wood[4], x - 1, 29, 1, 32)
  rect(wood[0], x - 20, 44, 41, 3)
  rect(wood[4], x - 20, 44, 41)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 35; i++) {
      const width = i < 21 ? 13 - Math.floor((8 * i) / 21) : 5 + Math.floor((i - 21) / 2)
      const left = x + (s === -1 ? -25 : 26 - width)
      rect(ink, left, 28 + i, width)
      rect(curtain[2], left + 1, 28 + i, width - 2)
      rect(curtain[3], left + 1, 28 + i, Math.max(2, width - 6))
      if (i < 31) rect(curtain[4], left + 1, 28 + i)
    }
    plate(gold, x + 22 * s - 4, 48, 9, 5, 2)
  }
  plate(wood, x - 28, 24, 57, 6, 2)
  for (let i = 0; i < 6; i++) {
    const xx = x - 24 + i * 8
    cut(curtain[0], xx, 27, 9, 6)
    cut(curtain[3], xx + 1, 27, 7, 5)
    rect(curtain[4], xx + 1, 27, 6)
  }
  plate(wood, x - 27, 63, 55, 7)
  for (const s of [-1, 1]) stud(wood, x + s * 22, 63)
}

function picture(b) {
  const { rect, cut, plate, line, stud } = b
  line(wood[1], 128, 36, 144, 21)
  line(wood[1], 144, 21, 160, 36)
  stud(gold, 144, 22)
  plate(wood, 124, 32, 41, 30)
  rect(wood[4], 127, 35, 35, 23)
  rect(wood[0], 128, 36, 33, 21)
  rect(cream, 129, 37, 31, 19)
  rect('#ffaa78', 130, 38, 29, 17)
  rect('#ffce80', 130, 46, 29, 6)
  rect(teal[2], 130, 52, 29, 3)
  rect(teal[4], 132, 53, 8)
  rect(teal[4], 150, 54, 5)
  cut(wood[4], 135, 51, 20, 3)
  heart(b, 144, 44, coral)
  for (const x of [137, 150]) {
    rect(cream, x, 42, 1, 3)
    rect(cream, x - 1, 43, 3)
  }
  plate(wood, 122, 63, 45, 7)
}

function wallLamp({ cut, oval, rect, plate, stud }, x, night) {
  plate(wood, x - 4, 37, 9, 23, 2)
  plate(teal, x - 6, 54, 13, 6, 2)
  cut(ebony, x - 5, 40, 11, 15)
  rect(night ? '#ffc634' : '#ffcf74', x - 4, 41, 9, 13)
  rect(night ? '#fff180' : '#ffedaa', x - 4, 42, 7, 11)
  rect(night ? '#ffffdc' : '#fff6d2', x - 3, 43, 4, 9)
  plate(teal, x - 7, 38, 15, 6, 2)
  stud(gold, x, 37)
  if (night) {
    oval('#ffae3335', x, 48, 19, 19)
    oval('#ffb63930', x, 48, 14, 14)
    oval('#fff37c39', x, 48, 9, 10)
  }
}

function sprig({ rect, cut }, x, y, cool) {
  const p = cool ? teal : leaf
  cut(p[0], x - 3, y - 2, 7, 6)
  rect(p[1], x - 2, y - 1, 5, 4)
  rect(p[3], x - 2, y - 1, 4, 3)
  rect(p[4], x - 2, y - 1, 3)
  rect(p[5], x - 2, y - 1)
  rect(p[2], x, y + 2, 2, 2)
}

function star({ rect, line }, x, y, p = gold) {
  for (let i = 0; i <= 10; i++) {
    const w = [0, 1, 1, 5, 5, 4, 3, 3, 3, 3, 4][i]
    rect(p[0], x - w, y - 5 + i, 2 * w + 1)
    if (w > 0) rect(p[3], x - w + 1, y - 5 + i, 2 * w - 1)
    if (i === 9 || i === 10) rect(p[0], x - (i - 9), y - 5 + i, 1 + (i - 9) * 2)
  }
  line(p[5], x - 1, y - 3, x - 1, y)
  rect(p[5], x - 4, y - 1, 4)
  line(p[4], x, y, x - 2, y + 3)
  line(p[2], x, y + 1, x + 2, y + 4)
}

function garland(b, decor, night) {
  const { rect, cut, oval, flower, line } = b
  if (decor === 0) {
    for (const [i, [x, n]] of [
      [24, 4],
      [49, 2],
      [89, 3],
      [103, 6],
      [120, 2],
      [169, 3],
      [183, 5],
      [201, 2],
      [244, 3],
      [264, 4]
    ].entries()) {
      for (let j = 0; j < n; j++) {
        const y = 21 + 5 * j
        rect(leaf[1], x - 1, y - 3, 2, 7)
        sprig(b, x + ((j + i) % 2 ? -2 : 2), y, j % 3 === 0)
      }
      if (i % 2 || n > 3) flower(x, 21 + 5 * n, i % 3 ? cherry : gold)
    }
    for (const x of [123, 165]) {
      cut(ink, x - 4, 58, 9, 7)
      rect(velvet[3], x - 3, 59, 7, 5)
      rect(velvet[5], x - 3, 60, 6)
      sprig(b, x - 2, 56)
      sprig(b, x + 3, 55)
      flower(x, 52, cherry)
    }
    return
  }

  for (const [x1, x2] of [
    [20, 113],
    [113, 175],
    [175, 267]
  ]) {
    const arch = (t) => Math.round(19 + 10 * 4 * t * (1 - t))
    for (let x = x1; x <= x2; x++) {
      const y = arch((x - x1) / (x2 - x1))
      rect(ebony, x, y, 1, 2)
    }
    const count = decor === 1 ? (x1 === 113 ? 4 : 6) : x1 === 113 ? 2 : 3
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count
      const x = Math.round(x1 + (x2 - x1) * t)
      const y = arch(t) + 1
      if (decor === 1) {
        const p = [gold, velvet, teal, gold][(i + x1) % 4]
        rect(metal[0], x - 1, y, 3, 4)
        oval(ebony, x, y + 5, 3, 3)
        oval(p[3], x, y + 5, 2, 2)
        rect(p[5], x - 1, y + 4, 2, 2)
        if (night) {
          oval(p[4] + '44', x, y + 5, 7, 7)
          rect(cream, x - 1, y + 4, 2, 2)
        }
      } else {
        const length = i % 2 ? 9 : 5
        rect(wood[1], x, y, 1, length + 2)
        star(b, x, y + length + 5, [gold, velvet, blue][(x1 + i) % 3])
      }
    }
  }
  for (const x of [123, 165]) {
    if (decor === 1) {
      cut(wood[0], x - 3, 57, 7, 8)
      rect(paper[5], x - 2, 58, 5, 6)
      rect(paper[3], x + 1, 58, 2, 6)
      rect(wood[0], x, 56, 1, 3)
      oval(gold[2], x, 54, 2, 3)
      rect(gold[5], x, 53, 1, 3)
      if (night) oval('#ffb93d36', x, 55, 10, 10)
    } else {
      line(ink, x - 5, 60, x, 63, 2)
      line(ink, x + 4, 60, x, 63, 2)
      rect(ink, x - 5, 59, 11, 2)
      rect(cream, x - 4, 60, 9, 2)
      rect(cream, x - 2, 62, 5)
      rect(wood[1], x, 54, 1, 6)
      line(velvet[3], x - 5, 58, x - 1, 54, 1, 2)
      rect(velvet[4], x - 3, 57, 3, 2)
    }
  }
}

function cushion({ rect, cut }, x, y, w, h, p) {
  cut(p[0], x, y, w, h)
  cut(p[2], x + 1, y + 1, w - 2, h - 2)
  cut(p[3], x + 1, y + 1, w - 3, h - 4)
  cut(p[4], x + 2, y + 1, w - 6, Math.floor(h / 3))
  rect(p[5], x + 3, y + 1, w - 8)
  rect(p[4], x + 1, y + 3, 1, h - 8)
  rect(p[1], x + w - 4, y + h - 2, 2)
}

function bed(b) {
  const { rect, cut, oval, plate, stud } = b
  oval(shade, 54, 147, 31, 9)
  cut(shade, 31, 91, 53, 61)
  plate(wood, 28, 79, 50, 61, 4)
  for (let x = 31; x < 76; x += 9) {
    plate(wood, x, 80, 8, 19)
    rect(wood[4], x + 1, 85, 1, 10)
  }
  plate(wood, 27, 80, 51, 7)
  for (const x of [26, 71]) {
    plate(wood, x, 76, 9, 24)
    stud(wood, x + 4, 76)
  }
  const pillow = ['#743f4b', '#ce8064', '#e5b690', '#fff1cf', '#fff6de', '#fffdfa']
  cushion(b, 31, 91, 44, 49, pillow)
  for (const x of [33, 53]) {
    cushion(b, x, 92, 19, 14, pillow)
    rect('#f3d4ab', x + 6, 100, 7)
    rect(cream, x + 8, 101, 3)
  }
  cut(ink, 29, 105, 48, 36)
  rect(teal[1], 30, 106, 46, 34)
  rect(teal[2], 30, 106, 43, 31)
  rect(teal[3], 33, 106, 39, 29)
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      const x = 33 + i * 8,
        y = 107 + j * 7
      if ((i + j) % 2) rect('#229288', x, y, 7, 6)
      if (i % 2 === 0) rect(teal[4], x + 3, y + 3, 2)
    }
  cut(teal[0], 28, 103, 50, 9)
  rect(teal[3], 29, 104, 48, 6)
  rect(teal[5], 29, 104, 46)
  rect(teal[4], 29, 105, 44, 2)
  cut(paper[5], 45, 115, 16, 14)
  heart(b, 53, 121, velvet)
  plate(wood, 27, 134, 52, 14)
  for (let x = 31; x < 77; x += 6) {
    rect(wood[1], x, 138, 1, 8)
    rect(wood[3], x + 1, 138, 1, 7)
  }
  plate(wood, 26, 133, 54, 7)
  for (const x of [25, 72]) {
    plate(wood, x, 131, 9, 21)
    stud(gold, x + 4, 131)
  }
}

function sofa(b) {
  const { oval, rect, cut, plate, stud } = b
  oval(shade, 53, 143, 32, 10)
  for (const x of [30, 68]) plate(wood, x, 136, 8, 13, 2)
  cut(ink, 24, 103, 57, 40)
  cushion(b, 25, 101, 55, 41, velvet)
  for (const x of [28, 53]) {
    cushion(b, x, 99, 24, 24, velvet)
    rect(velvet[2], x + 10, 109, 3, 4)
    rect(velvet[5], x + 11, 113, 3)
    cushion(b, x, 122, 24, 15, velvet)
  }
  for (const x of [23, 71]) {
    cushion(b, x, 116, 11, 26, velvet)
    stud(velvet, x + 5, 118)
  }
  cushion(b, 31, 111, 15, 16, gold)
  rect(gold[5], 35, 118, 7)
  rect(gold[5], 38, 115, 1, 7)
  cushion(b, 56, 111, 15, 16, teal)
  heart(b, 63, 118, coral)
  for (let j = 0; j < 20; j++) {
    const x = 43 + Math.round(j / 6)
    rect(teal[0], x, 124 + j, 17)
    rect(teal[3], x + 1, 124 + j, 15)
    rect(teal[4], x + 2, 124 + j, 3)
    if (j % 5 === 0) rect(teal[1], x + 1, 124 + j, 15)
    if (j % 5 === 1) rect(cream, x + 1, 124 + j, 15)
  }
  for (let i = 0; i < 8; i++) rect(cream, 47 + 2 * i, 144, 1, 2 + (i % 2))
}

function hammock(b) {
  const { rect, line, oval, plate, stud } = b
  oval(shade, 52, 139, 31, 9)
  for (const [x, y] of [
    [28, 134],
    [75, 144]
  ]) {
    plate(wood, x - 7, y - 4, 14, 9, 4)
    plate(wood, x - 3, y - 44, 8, 45)
    plate(wood, x - 4, y - 46, 10, 7)
    stud(gold, x, y - 46)
    for (let j = 0; j < 3; j++) {
      rect(wood[1], x - 4, y - 39 + 2 * j, 10, 2)
      rect(cream, x - 4, y - 39 + 2 * j, 9)
    }
    const sign = x === 28 ? 1 : -1
    for (let j = 0; j < 4; j++) {
      line(wood[1], x, y - 35, x + 9 * sign, y - 31 + j * 5, 1, 2)
      line(cream, x, y - 36, x + 9 * sign, y - 31 + j * 5)
    }
  }
  for (let x = 36; x <= 68; x++) {
    const f = (x - 36) / 32
    const arc = 4 * f * (1 - f)
    const top = 102 + Math.round(10 * f + 8 * arc)
    const span = 15 + Math.round(6 * arc)
    rect(ink, x, top, 1, span + 1)
    if (x === 36 || x === 68) continue
    rect(teal[3], x, top + 1, 1, span - 1)
    for (let j = 0; j < 4; j++) {
      const y = top + 1 + Math.floor((j * span) / 4)
      rect(j % 2 ? gold[3] : velvet[3], x, y, 1, 3)
      rect(cream, x, y, 1, 1)
    }
    rect(teal[1], x, top + span - 2, 1, 2)
    if (x % 3 === 0) rect(cream, x, top + span, 1, 3)
  }
  cushion(b, 37, 104, 13, 11, paper)
}

function stool(b, x, y, p) {
  const { oval, rect, cut } = b
  oval(shade, x + 1, y, 13, 4)
  for (const dx of [-8, 5]) {
    cut(ink, x + dx, y - 12, 4, 13)
    rect(wood[2], x + dx + 1, y - 10, 2, 10)
  }
  cushion(b, x - 11, y - 16, 23, 13, p)
  rect(p[2], x - 8, y - 8, 17)
  rect(p[4], x - 8, y - 7, 17)
}

function synth(b, night) {
  const { rect, cut, line, oval, plate, stud } = b
  oval(shade, 237, 133, 31, 8)
  for (const s of [-1, 1]) {
    const x = 235 + s * 17
    line(ebony, x - 2, 131, 233 - s * 16, 106, 5)
    line(metal[2], x - 1, 131, 234 - s * 16, 106, 3)
    line(metal[3], x, 132, 235 - s * 16, 107)
    plate(metal, x - 5, 131, 11, 5, 2)
  }
  cut(metal[0], 233, 118, 6, 5)
  rect(metal[4], 234, 119, 3, 2)
  // A little blue stage keyboard; each octave groups black keys in twos and threes.
  plate(teal, 206, 91, 59, 23, 11)
  cut(metal[0], 209, 93, 53, 18)
  rect(metal[1], 210, 94, 51, 7)
  for (let i = 0; i < 16; i++) {
    const x = 212 + i * 3
    rect('#ffc883', x, 101, 3, 9)
    rect(cream, x, 101, 2, 8)
    if ([0, 1, 3, 4, 5].includes(i % 7)) rect(ebony, x + 2, 101, 2, 5)
  }
  for (const x of [211, 253]) {
    rect(metal[0], x, 95, 7, 5)
    rect(metal[2], x + 1, 96, 5)
    rect(metal[2], x + 1, 98, 5)
  }
  for (const [i, p] of [blue, gold, coral, leaf].entries()) rect(p[4], 220 + i * 3, 97, 2, 2)
  rect(teal[5], 243, 96, 7, 3)
  rect(teal[2], 243, 97, 5)
  stud(teal, 210, 92)
  stud(teal, 260, 92)
  // Two pages of staff paper with hand-inked notes.
  for (const x of [225, 236]) {
    cut(ebony, x, 80, 12, 16)
    rect(cream, x + 1, 81, 10, 14)
    rect('#e4b682', x + 1, 92, 10, 2)
    for (let j = 0; j < 3; j++) rect('#dca884', x + 2, 84 + j * 2, 8)
    const dy = x === 225 ? 2 : 0
    rect(ink, x + 3, 87 + dy, 3, 2)
    rect(ink, x + 5, 83 + dy, 1, 5)
    rect(ink, x + 6, 83 + dy, 2)
  }
  if (night) oval('#77e9cf2a', 246, 97, 7, 4)
  stool(b, 235, 151, velvet)
}

function books(b, x, y, n, shift) {
  const { rect, cut } = b
  const colors = [velvet, teal, gold, paper, blue, leaf]
  let k = x
  for (let i = 0; i < n; i++) {
    const p = colors[(i + shift) % colors.length]
    const h = 10 + ((shift + i * 3) % 5)
    const w = 4 + ((shift + i) % 3)
    cut(ink, k, y - h, w + 1, h)
    rect(p[2], k + 1, y - h + 1, w - 1, h - 1)
    rect(p[4], k + 1, y - h + 1, 1, h - 2)
    rect(p[5], k + 1, y - h + 3, w - 2)
    rect(p[4], k + 1, y - 3, w - 1)
    k += w
  }
}

function stack({ rect, cut }, x, y, count) {
  for (let i = 0; i < count; i++) {
    const p = [velvet, teal, gold][i % 3]
    const dx = x + (i === 1 ? -1 : i)
    const dy = y - 5 * (i + 1)
    cut(ink, dx, dy, 16, 6)
    rect(p[2], dx + 1, dy + 1, 14, 4)
    rect(p[4], dx + 1, dy + 1, 13)
    rect(cream, dx + 3, dy + 2, 12, 2)
  }
}

function desk(b, night) {
  const { rect, plate, cut, oval, line, stud } = b
  oval(shade, 237, 135, 30, 8)
  for (const x of [211, 254]) {
    plate(wood, x, 104, 7, 34)
    rect(wood[3], x + 1, 113, 2, 18)
    plate(wood, x - 1, 131, 9, 7)
  }
  plate(wood, 211, 102, 49, 17)
  for (const x of [212, 236]) {
    plate(wood, x, 111, 23, 10)
    cut(wood[0], x + 9, 114, 6, 4)
    rect(gold[4], x + 10, 115, 4)
  }
  plate(wood, 207, 92, 57, 22, 15)
  rect('#efad62', 208, 94, 52, 12)
  rect(wood[3], 209, 99, 53)
  for (const x of [211, 259]) stud(wood, x, 94)
  stack(b, 209, 104, 2)
  // An open journal, quill and blue inkwell.
  for (const x of [226, 235]) {
    cut(wood[1], x, 98, 10, 9)
    rect(cream, x, 97, 9, 9)
    for (let i = 0; i < 3; i++) rect(wood[3], x + 1, 99 + i * 2, 6 - i)
  }
  rect(wood[2], 234, 98, 1, 8)
  cut(teal[0], 244, 99, 7, 7)
  rect(teal[2], 245, 101, 5, 4)
  rect(teal[5], 245, 101, 2)
  line(ink, 247, 100, 250, 89)
  line(blue[3], 248, 96, 249, 90, 2)
  line(blue[4], 247, 95, 248, 91, 2)
  // Adjustable reading light.
  plate(teal, 251, 98, 10, 5)
  line(ebony, 255, 98, 258, 87, 2)
  line(gold[3], 256, 98, 259, 87)
  line(ebony, 258, 87, 250, 81, 2)
  line(gold[3], 258, 86, 250, 80)
  cut(ink, 244, 78, 11, 9)
  cut(teal[3], 245, 79, 9, 6)
  rect(teal[5], 246, 79, 6)
  rect(gold[4], 244, 86, 10, 2)
  if (night) {
    for (let y = 88; y <= 106; y++) {
      const i = y - 88
      rect('#ffe87e30', 244 - i, y, 9 + i)
    }
    oval('#ffca4f4a', 248, 88, 13, 11)
  }
  stool(b, 235, 149, teal)
}

function library(b) {
  const { rect, oval, cut, plate, stud } = b
  oval(shade, 237, 144, 31, 8)
  for (const x of [212, 251]) plate(wood, x, 134, 8, 14)
  plate(wood, 210, 78, 51, 65, 5)
  rect(wood[0], 214, 82, 43, 56)
  rect('#693346', 216, 83, 39, 55)
  books(b, 215, 100, 5, 5)
  books(b, 229, 118, 5, 3)
  books(b, 215, 136, 4, 2)
  stack(b, 237, 135, 3)
  cut(teal[0], 218, 109, 8, 9)
  rect(teal[3], 219, 110, 6, 7)
  rect(teal[5], 219, 110, 2, 5)
  sprig(b, 220, 106)
  sprig(b, 225, 105)
  // A small globe on a brass cradle.
  oval(ink, 248, 91, 7, 7)
  oval(blue[3], 248, 91, 6, 6)
  oval(leaf[4], 246, 89, 3, 2)
  rect(leaf[3], 247, 91, 3, 4)
  rect(leaf[4], 248, 92, 3, 2)
  rect(blue[5], 244, 88, 2)
  rect(gold[3], 242, 98, 12, 2)
  for (const y of [99, 117, 135]) plate(wood, 211, y, 49, 6, 2)
  for (const x of [209, 257]) plate(wood, x, 80, 5, 62)
  plate(wood, 207, 75, 57, 9)
  for (const x of [211, 219, 251, 259]) stud(wood, x, 76)
  cut(ink, 230, 68, 12, 11)
  rect(velvet[3], 231, 69, 10, 9)
  rect(velvet[5], 232, 70, 5)
  for (const x of [231, 236, 241]) sprig(b, x, x === 236 ? 63 : 66)
  b.flower(235, 61)
}

function planter(b, x, y) {
  const { rect, cut, line, oval, plate, stud, flower } = b
  oval(shade, x + 1, y, 14, 4)
  plate(teal, x - 8, y - 14, 17, 15)
  rect(teal[3], x - 6, y - 9, 9, 8)
  rect(teal[4], x - 6, y - 9, 2, 7)
  rect(cream, x - 7, y - 5, 14)
  rect(gold[3], x - 7, y - 4, 14)
  plate(teal, x - 10, y - 16, 21, 7)
  rect(wood[0], x - 8, y - 15, 17, 3)
  for (const [dx, dy] of [
    [-3, -29],
    [6, -26],
    [-12, -22],
    [12, -20],
    [1, -20]
  ]) {
    line(leaf[1], x, y - 14, x + dx, y + dy, 2, 1)
    const lx = x + dx,
      ly = y + dy
    const s = dx < 0 ? 1 : -1
    cut(leaf[0], lx - 5, ly - 3, 11, 8)
    cut(leaf[2], lx - 4, ly - 2, 9, 6)
    rect(leaf[3], lx - 4, ly - 2, 7, 4)
    rect(leaf[4], lx - 3, ly - 2, 5)
    line(leaf[5], lx - 3 * s, ly - 2, lx + s, ly)
    rect(leaf[1], lx + 2 * s, ly + 1, 1, 3)
    rect(leaf[1], lx - 2 * s, ly + 2, 1, 2)
  }
  stud(leaf, x - 3, y - 29)
  flower(x - 6, y - 18, cherry)
  flower(x + 6, y - 22, cherry)
}

// One pair of house slippers and a woven basket near the threshold.
function corners(b, left) {
  const { rect, cut, oval, plate } = b
  planter(b, 42, 185)
  if (left === 0) {
    for (const [i, p] of [velvet, teal].entries())
      for (let j = 0; j < 2; j++) {
        const x = 61 + j * 8 + i * 4,
          y = 158 + i * 14
        cut(shade, x + 1, y + 2, 7, 11)
        cut(wood[0], x, y, 7, 11)
        cut(paper[5], x + 1, y + 1, 5, 9)
        cut(p[1], x, y + 1, 7, 6)
        cut(p[3], x + 1, y + 1, 5, 5)
        rect(p[4], x + 2, y + 1, 3)
        rect(p[5], x + 2, y + 3, 2)
      }
  }
  oval(shade, 244, 184, 19, 5)
  plate(wood, 228, 170, 32, 16)
  rect(wood[3], 229, 175, 28, 9)
  for (let y = 175; y < 185; y += 3) {
    for (let x = 230 + (y % 2) * 3; x < 256; x += 6) {
      rect(wood[2], x, y, 5)
      rect(wood[4], x, y + 1, 4)
    }
  }
  plate(wood, 226, 168, 36, 7)
  rect(wood[0], 229, 169, 30, 3)
  cushion(b, 230, 163, 26, 9, velvet)
  cushion(b, 232, 160, 22, 8, paper)
  cut(teal[1], 244, 164, 12, 17)
  rect(teal[3], 245, 165, 10, 14)
  rect(teal[4], 245, 165, 8, 2)
  rect(teal[2], 253, 167, 1, 11)
  rect(cream, 245, 176, 10)
  for (let x = 245; x < 256; x += 2) rect(cream, x, 180, 1, 2)
}

function evening({ rect, oval }) {
  // The wall fixtures stay bright. Their light falls across the furniture.
  rect('#36204431', 19, 77, 250, 116)
  for (const x of [52, 235]) {
    oval('#ff9d2d18', x, 103, 31, 29)
    oval('#ffb03915', x, 93, 24, 23)
  }
  for (const x of [33, 255]) {
    oval('#ffe59826', x, 48, 9, 13)
    rect('#fffbd4', x - 2, 45, 3, 6)
  }
  for (const x of [68, 220]) {
    rect('#ffe39421', x - 16, 47, 32, 15)
    rect('#ffd77a28', x - 19, 60, 38, 4)
    rect('#ffd77a1f', x - 21, 63, 42)
  }
}

function glints(ctx, time, night) {
  // Tiny changes in the sea through each window; never draw over the player.
  for (const x of [68, 220]) {
    const t = time * 2.4 + x
    const shift = Math.round(Math.sin(t) * 2)
    ctx.fillStyle = night ? '#ffd795' : cream
    ctx.fillRect(x - 10 + shift, 56, 4, 1)
    ctx.fillRect(x + 8 - shift, 54, 3, 1)
    if (Math.cos(t * 0.73) > 0.5) ctx.fillRect(x + 7, 57, 2, 1)
    if (night && Math.sin(t * 0.65) > 0.85) {
      ctx.fillStyle = '#fff3be'
      ctx.fillRect(x - 8, 37, 3, 1)
      ctx.fillRect(x - 7, 36, 1, 3)
    }
  }
}

function interior(b, p, decor, night) {
  flooring(b, night)
  gingham(b, night)
  shell(b, p, night)
  seascape(b, 68, night, false)
  seascape(b, 220, night, true)
  picture(b)
  wallLamp(b, 33, night)
  wallLamp(b, 255, night)
  garland(b, decor[2], night)
  const left = [bed, sofa, hammock][decor[0]]
  const right = [synth, desk, library][decor[1]]
  left(b)
  right(b, night)
  corners(b, decor[0])
  if (night) evening(b)
}

const rooms = new Map()
const choice = (value) => Math.abs(value | 0) % 3

export function drawRoom(ctx, { time = 0, variant = 0, decor = [0, 0, 0], night = false, mosaic = '' } = {}) {
  const color = choice(variant)
  const left = choice(decor[0]),
    right = choice(decor[1]),
    rear = choice(decor[2])
  const key = (((color * 3 + left) * 3 + right) * 3 + rear) * 2 + Number(!!night)
  let canvas = rooms.get(key)
  if (!canvas) {
    canvas =
      typeof OffscreenCanvas === 'function'
        ? new OffscreenCanvas(width, height)
        : Object.assign(document.createElement('canvas'), { width, height })
    interior(brush(canvas.getContext('2d')), roofs[color], [left, right, rear], night)
    // Four composed rooms are under one MiB even after trying every furnishing.
    if (rooms.size >= 4) rooms.delete(rooms.keys().next().value)
    rooms.set(key, canvas)
  }
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(canvas, 0, 0)
  if (mosaic) {
    ctx.fillStyle = night ? '#ffcc82' : '#fff4c9'
    ctx.fillRect(130, 38, 29, 17)
    drawMosaic(ctx, mosaic, 132, 38, 2)
  }
  glints(ctx, time, night)
  ctx.restore()
}
