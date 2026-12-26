// All distances are in world pixels. A character stands at the centre of its soles.
export const W = 640,
  H = 400,
  tile = 8
export const point = (x, y) => ({ x, y })
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
export const parcel = point(320, 284),
  doorstep = point(320, 166)
export const pads = [point(252, 212), point(388, 212)]
export const locks = [point(301, 176), point(339, 176)]
export const garden = [point(104, 214), point(142, 214)]
export const stage = [point(525, 216), point(563, 216)]
export const shells = [point(236, 144), point(73, 280), point(594, 257)]
export const kitty = point(370, 174)
export const fire = point(414, 266)
export const bench = point(239, 256)
export const chime = point(544, 208)
export const places = [
  ['cottage', 320, 150],
  ['lighthouse', 548, 148],
  ['sakura', 82, 148],
  ['tree', 136, 132, 1],
  ['tree', 42, 185, 2],
  ['bush', 37, 207],
  ['pine', 137, 276],
  ['bush', 148, 260],
  ['flowers', 111, 139],
  ['bush', 76, 126],
  ['flowers', 46, 245, 1],
  ['rock', 59, 152],
  ['fence', 242, 112],
  ['fence', 274, 112],
  ['fence', 374, 112],
  ['pine', 262, 99],
  ['bush', 274, 96],
  ['flowers', 331, 91],
  ['pine', 365, 95],
  ['flowers', 253, 112],
  ['flowers', 374, 102, 1],
  ['flowers', 110, 271],
  ['bush', 594, 246],
  ['flowers', 93, 246, 1],
  ['flowers', 357, 273],
  ['flowers', 243, 204],
  ['bush', 132, 158],
  ['flowers', 110, 163],
  ['flowers', 517, 135, 1],
  ['flowers', 516, 243],
  ['flowers', 286, 274, 2],
  ['tree', 224, 126, 1],
  ['bush', 237, 120],
  ['pine', 401, 106],
  ['pine', 423, 133],
  ['sakura', 394, 147],
  ['flowers', 414, 158],
  ['bush', 390, 150],
  ['flowers', 264, 136],
  ['lamp', 251, 175],
  ['lamp', 395, 181],
  ['mailbox', 277, 160],
  ['bush', 216, 177],
  ['flowers', 246, 167],
  ['flowers', 421, 212],
  ['flowers', 232, 183, 1],
  ['rock', 211, 254],
  ['bench', 239, 256],
  ['flowers', 224, 260],
  ['pine', 255, 296],
  ['bush', 243, 275],
  ['sign', 274, 202, 1],
  ['sign', 407, 198],
  ['fence', 419, 173],
  ['campfire', 414, 266],
  ['rock', 426, 241],
  ['flowers', 393, 245],
  ['palm', 372, 312, 1],
  ['bush', 355, 304],
  ['rock', 278, 298],
  ['crate', 280, 311],
  ['boat', 388, 375],
  ['crate', 296, 358],
  ['parcel', 320, 284],
  ['rock', 510, 122],
  ['pine', 494, 151],
  ['flowers', 510, 162, 2],
  ['bush', 492, 159],
  ['tree', 591, 139],
  ['bush', 598, 149],
  ['fence', 590, 165],
  ['lamp', 574, 175],
  ['palm', 605, 217, 1],
  ['bush', 601, 218],
  ['flowers', 475, 185],
  ['rock', 608, 233],
  ['rock', 480, 245],
  ['palm', 492, 274, 1],
  ['chest', 537, 278],
  ['flowers', 560, 271],
  ['lamp', 171, 195],
  ['lamp', 474, 198],
  ['lamp', 287, 332],
  ['lamp', 353, 332],
  ['boat', 77, 357, 1],
  ['rock', 449, 325],
  ['rock', 462, 320],
  ['rock', 172, 93],
  ['rock', 618, 303],
  ['rock', 602, 309],
  ['rock', 179, 322],
  ['rock', 170, 322]
]
// Overlapping bevelled plates break up a coastline without subpixel seams.
const islands = [
  [200, 80, 440, 280, 40, 1],
  [216, 64, 424, 176, 32, 1],
  [192, 160, 448, 248, 16, 1],
  [224, 224, 424, 296, 24, 1],
  [248, 264, 392, 328, 24, 1],
  [280, 296, 360, 336, 8, 1],
  [24, 112, 168, 288, 24, 2],
  [40, 88, 152, 224, 24, 2],
  [16, 144, 152, 248, 24, 2],
  [48, 216, 152, 304, 16, 2],
  [104, 176, 184, 248, 16, 2],
  [472, 104, 616, 280, 24, 3],
  [496, 88, 608, 208, 16, 3],
  [480, 160, 624, 264, 16, 3],
  [464, 176, 520, 248, 16, 3],
  [496, 232, 592, 296, 16, 3]
]
export function land(x, y) {
  const tx = Math.floor(x / tile) * tile + 4,
    ty = Math.floor(y / tile) * tile + 4
  for (const [x0, y0, x1, y1, d, n] of islands) {
    if (tx < x0 || tx >= x1 || ty < y0 || ty >= y1) continue
    if (Math.min(tx - x0, x1 - tx) + Math.min(ty - y0, y1 - ty) >= d) return n
  }
  return 0
}
const terrain = new Uint8Array((W / tile) * (H / tile))
for (let x = 0; x < W; x += tile)
  for (let y = 0; y < H; y += tile) terrain[x / tile + (y * W) / tile / tile] = land(x, y)
export function ground(x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return 0
  return terrain[Math.floor(x / tile) + Math.floor(y / tile) * (W / tile)]
}
export function deck(x, y, step) {
  if (x >= 290 && x <= 350 && y >= 315 && y <= 375) return true
  if (y < 200 || y > 232) return false
  return (step >= 2 && x >= 154 && x <= 212) || (step >= 3 && x >= 430 && x <= 484)
}
const blocking = {
  tree: [10, 6],
  sakura: [11, 5],
  pine: [8, 5],
  palm: [8, 5],
  bush: [9, 4],
  fence: [16, 4],
  lamp: [5, 4],
  crate: [8, 6],
  rock: [7, 4],
  bench: [17, 6],
  lighthouse: [19, 11],
  mailbox: [5, 4]
}
const solids = places.flatMap(([k, x, y]) =>
  blocking[k] ? [{ x, y, w: blocking[k][0], h: blocking[k][1] }] : []
)
export function legal(x, y, step) {
  if (!deck(x, y, step) && (!ground(x - 5, y) || !ground(x + 5, y) || !ground(x, y + 5) || !ground(x, y - 4)))
    return false
  if (Math.abs(x - 320) < 45 && y > 107 && y < 155) return false
  for (const z of solids) if (Math.abs(x - z.x) < z.w + 2 && Math.abs(y - z.y + 2) < z.h + 2) return false
  return true
}
export function firefly(i, t) {
  const [x, y] = [
    [71, 184],
    [119, 242],
    [70, 251]
  ][i]
  return point(x + Math.cos(i * 7 + t * 0.78) * 7, y + Math.sin(i * 9 + t) * 5)
}
export function onString(p, a, b) {
  const x = b.x - a.x,
    y = b.y - a.y,
    l = x * x + y * y
  if (l < 18 * 18) return false
  const f = clamp(((p.x - a.x) * x + (p.y - a.y) * y) / l, 0, 1)
  return Math.hypot(p.x - a.x - x * f, p.y - a.y - y * f) <= 12
}
export function occupied(list, heroes, radius = 16) {
  return list.map((p, i) => distance(p, heroes[i]) <= radius)
}
export function activePoints(s, t = 0) {
  switch (s.step) {
    case 0:
      return [{ ...parcel, kind: 'parcel' }]
    case 1:
      return pads.map((p, owner) => ({ ...p, kind: 'plate', owner }))
    case 2:
      return s.heroes.every((p) => ground(p.x, p.y) === 2)
        ? [0, 1, 2].filter((i) => !s.flies.includes(i)).map((i) => ({ ...firefly(i, t), i, kind: 'fly' }))
        : garden
            .map((p, owner) => ({ ...p, kind: 'garden', owner }))
            .filter(({ owner }) => ground(s.heroes[owner].x, s.heroes[owner].y) !== 2)
    case 3:
      return stage.map((p, owner) => ({ ...p, kind: 'music', owner }))
    case 4:
      return [{ ...doorstep, kind: 'build' }]
    case 5:
      return locks.map((p, owner) => ({ ...p, owner, kind: 'door' }))
    default:
      return [{ ...doorstep, kind: 'inside' }]
  }
}
export function affordances(s, t) {
  return [
    ...activePoints(s, t),
    ...shells.map((p, i) => ({ ...p, kind: 'shell', i })).filter((o) => !s.shells.includes(o.i)),
    { ...(s.step ? kitty : point(349, 263)), kind: 'cat' },
    { ...fire, kind: 'fire' },
    { ...bench, kind: 'bench' },
    { x: 537, y: 278, kind: 'chest' },
    { x: 277, y: 160, kind: 'post' },
    ...(s.step === 1 ? [{ ...parcel, kind: 'parcel' }] : [])
  ]
}
export function newState(heroes) {
  return {
    v: 1,
    step: 0,
    heroes: heroes.map((p, i) => ({ id: p.id, name: p.name, x: i ? 337 : 303, y: 342, dir: 'down' })),
    shells: [],
    flies: [],
    variant: 0,
    notes: [],
    decor: [0, 0, 0],
    night: false,
    mosaic: '',
    inside: false,
    selected: 0,
    cuddles: 0,
    foundCat: false
  }
}
export function hydrate(raw, heroes) {
  const base = newState(heroes)
  if (
    raw?.v !== 1 ||
    !Number.isInteger(raw.step) ||
    raw.step < 0 ||
    raw.step > 6 ||
    !Array.isArray(raw.heroes) ||
    raw.heroes.length !== 2
  )
    return base
  const s = { ...base, step: raw.step }
  for (const prop of ['shells', 'flies'])
    s[prop] = [...new Set((Array.isArray(raw[prop]) ? raw[prop] : []).filter((i) => [0, 1, 2].includes(i)))]
  if (raw.step < 2) s.flies = []
  if (raw.step === 2 && s.flies.length === 3) s.step = 3
  s.variant = [0, 1, 2].includes(raw.variant) ? raw.variant : 0
  s.notes =
    Array.isArray(raw.notes) &&
    raw.notes.length === 4 &&
    raw.notes.every((n) => Number.isInteger(n) && n >= 0 && n <= 4)
      ? raw.notes
      : []
  s.decor = s.decor.map((_, i) => ([0, 1, 2].includes(raw.decor?.[i]) ? raw.decor[i] : 0))
  s.inside = s.step === 6 && raw.inside === true
  s.night = s.step === 6 && raw.night === true
  s.foundCat = raw.foundCat === true
  s.selected = Number(raw.selected === 1)
  s.cuddles = Number.isSafeInteger(raw.cuddles) ? Math.max(0, raw.cuddles) : 0
  s.mosaic = typeof raw.mosaic === 'string' && /^[0-7]{96}$/.test(raw.mosaic) ? raw.mosaic : ''
  s.heroes.forEach((h, i) => {
    const { x, y, dir } = raw.heroes[i] || {}
    if (s.inside) {
      h.x = Number.isFinite(x) ? clamp(x, 90, 198) : i ? 160 : 128
      h.y = Number.isFinite(y) ? clamp(y, 96, 184) : 150
    } else if (Number.isFinite(x) && Number.isFinite(y) && legal(x, y, s.step)) {
      h.x = x
      h.y = y
    }
    if (['left', 'right', 'up', 'down'].includes(dir)) h.dir = dir
  })
  return s
}
