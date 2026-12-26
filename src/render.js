import { drawActor } from './actors.js'
import { prop } from './props.js'
import { ellipse, heart, sparkle } from './art.js'
import { box, plate, sea, terrain, stud, brick, shoals, pennants } from './terrain.js'
import {
  W,
  H,
  point,
  clamp,
  activePoints,
  ground,
  firefly,
  distance,
  parcel,
  pads,
  locks,
  stage,
  kitty,
  places,
  shells
} from './world.js'
import { drawRoom, roomSpots } from './room.js'

const ink = '#30223c',
  cream = '#fff3c8',
  amber = '#ffcb36',
  red = '#d93951',
  blue = '#226fcd',
  green = '#269168'
const tint = [red, blue]
const round = Math.round
function line(c, a, b, width, color, dash = 0) {
  const n = Math.ceil(distance(a, b))
  for (let i = 0; i <= n; i += 1) {
    if (dash && Math.floor(i / dash) % 2) continue
    box(c, a.x + ((b.x - a.x) * i) / (n || 1), a.y + ((b.y - a.y) * i) / (n || 1), width, width, color)
  }
}
const smallDigits = [
  '111101101101111',
  '010110010010111',
  '111001111100111',
  '111001111001111',
  '101101111001001',
  '111100111001111'
]
function digit(c, x, y, n, color, w = 1) {
  const glyph = smallDigits[n]
  for (let i = 0; i < 15; i++)
    if (glyph[i] === '1') box(c, x + ((i % 3) - 1) * w, y + (Math.floor(i / 3) - 2) * w, w, w, color)
}
export function tag(c, x, y, i, active = true) {
  plate(c, x - 6, y - 5, 13, 11, ink)
  plate(c, x - 5, y - 4, 11, 9, tint[i])
  digit(c, x, y, i + 1, cream)
  if (active) {
    box(c, x - 3, y + 6, 7, 2, ink)
    box(c, x - 1, y + 8, 3, 2, ink)
    box(c, x - 2, y + 5, 5, 2, amber)
    box(c, x, y + 7, 1, 2, amber)
  }
}

function spot(c, p, i, on, kind, t) {
  const { x, y } = p,
    hi = i ? '#94edff' : '#ffd4ad',
    lo = i ? '#3472cf' : '#e34955'
  const bob = round(Math.cos(t * 3.4 + i))
  ellipse(c, x, y + 3, 16, 8, '#30434b76')
  plate(c, x - 15, y - 9, 31, 21, ink)
  plate(c, x - 14, y - 8, 29, 18, lo)
  plate(c, x - 13, y - 7 + (on ? 2 : 0), 27, 14, hi)
  if (!on) {
    plate(c, x - 10, y - 6, 21, 12, lo)
    stud(c, x - 10, y - 2, i ? 'blue' : 'red')
    stud(c, x + 10, y - 2, i ? 'blue' : 'red')
    if (kind === 'music') {
      box(c, x - 4, y + 1, 4, 3, cream)
      box(c, x - 1, y - 4, 1, 7, cream)
      box(c, x, y - 4, 5, 2, cream)
      box(c, x + 4, y - 3, 1, 6, cream)
      box(c, x + 2, y, 3, 2, cream)
    } else digit(c, x - 1, y - 4, i + 1, cream, 2)
    if (kind === 'door') sparkle(c, x + 9, y - 10 + bob, 2)
    box(c, x - 6, y + 8 + bob, 14, 1, hi)
  } else {
    plate(c, x - 12, y - 4, 25, 12, '#75cc65')
    sparkle(c, x - 11, y - 5, 2, cream, '#bcfc72')
    sparkle(c, x + 11, y - 4, 1)
  }
}
function pointer(c, x, y, t, color = amber) {
  y += round(Math.sin(t * 3.8) * 2)
  plate(c, x - 7, y - 8, 15, 15, ink)
  plate(c, x - 6, y - 7, 13, 13, color)
  box(c, x - 4, y + 6, 9, 2, ink)
  box(c, x - 2, y + 8, 5, 2, ink)
  box(c, x, y + 10, 1, 1, ink)
  box(c, x - 3, y + 5, 7, 2, color)
  box(c, x - 1, y + 7, 3, 2, color)
  box(c, x - 1, y - 5, 3, 6, ink)
  box(c, x - 1, y + 2, 3, 2, ink)
}
function tinyShell(c, x, y, t) {
  const h = y + round(Math.sin(t * 2))
  ellipse(c, x, y + 1, 6, 2, '#0c563854')
  plate(c, x - 6, h - 8, 13, 7, ink)
  plate(c, x - 4, h - 10, 9, 10, ink)
  plate(c, x - 5, h - 7, 11, 5, '#f98780')
  plate(c, x - 3, h - 9, 7, 8, '#ffc0a3')
  box(c, x - 1, h - 9, 2, 6, '#fff8e4')
  box(c, x - 4, h - 7, 1, 3, '#fff1d0')
  box(c, x + 3, h - 7, 1, 3, '#fff1d0')
  box(c, x - 2, h - 2, 5, 1, '#db5b59')
  if (Math.cos(t * 3) > 0.15) sparkle(c, x + 6, y - 11, 2)
}
function glow(c, x, y, r, tone) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, tone + 'b0')
  g.addColorStop(0.44, tone + '4a')
  g.addColorStop(1, tone + '00')
  box(c, x - r, y - r, r * 2, r * 2, g)
}

function runningHero(c, s, fx, i, cards) {
  const p = s.heroes[i],
    x = round(p.x),
    y = round(p.y),
    m = fx.walk[i]
  const t = fx.still && !m ? 0 : fx.t + i * 0.76
  const pose = m ? 'idle' : fx.pose[i]?.end > fx.t ? fx.pose[i].kind : 'idle'
  ellipse(c, x, y, 10, 3, '#14364765')
  const boat = pose === 'sit'
  drawActor(c, p.id, x, y - (boat ? 3 : 0), { dir: p.dir, pose, time: t, walking: m })
  if (!cards && fx.t > fx.hugUntil && pose !== 'sit') {
    tag(c, x, y - 44, i, i === s.selected)
  }
}
function trail(c, x, y, t) {
  ellipse(c, x, y, 8, 3, '#ffd76d77')
  const r = 7 + round(Math.cos(t * 7))
  box(c, x - r, y - 2, 3, 2, cream)
  box(c, x + r - 2, y - 2, 3, 2, cream)
  box(c, x - 2, y - 4, 5, 1, cream)
  box(c, x - 2, y + 1, 5, 1, cream)
}
function drawTrails(c, fx, s) {
  for (let i = 0; i < 2; i++) {
    const points = fx.paths[i]
    if (!points?.length) continue
    let a = s.heroes[i]
    for (const p of points) {
      line(c, a, p, 1, i ? '#c4fbff' : '#fff7ca', 4)
      a = p
    }
    trail(c, round(a.x), round(a.y), fx.t)
  }
}

export function drawIsland(c, s, fx, cam, { postcard = false } = {}) {
  const t = fx.still ? 0 : fx.t
  const phase = s.step
  const night = s.night || phase === 5
  const lights = night || phase === 4
  const dusk = phase === 3 || phase === 4
  sea(c, cam.x, cam.y, cam.w, cam.h, t)
  shoals(c, t)
  terrain(c, phase, t)
  if (phase === 4) {
    for (const [x, y, tone] of [
      [290, 172, 'red'],
      [286, 168, 'amber'],
      [352, 164, 'blue']
    ])
      brick(c, x, y, tone)
  }
  if (phase < 3) {
    for (const [x, y, tone] of [
      [309, 111, 'red'],
      [329, 106, 'blue'],
      [308, 104, 'amber']
    ])
      brick(c, x, y, tone)
  }
  if (!postcard) {
    if (phase === 1 || phase === 3 || phase === 5) {
      const [pts, kind] = phase === 1 ? [pads, 'plate'] : phase === 3 ? [stage, 'music'] : [locks, 'door']
      pts.forEach((p, i) => spot(c, p, i, distance(p, s.heroes[i]) < 16, kind, t))
    }
    shells.forEach(({ x, y }, i) => {
      if (!s.shells.includes(i)) tinyShell(c, x, y, t + i)
    })
    if (phase === 2) {
      for (const p of activePoints(s, t)) if (p.kind === 'garden') spot(c, p, p.owner, false, 'garden', t)
    }
  }
  if (phase >= 3) {
    for (let i = 0; i < 5; i++) brick(c, 520 + i * 10, 179, ['red', 'amber', 'green', 'blue', 'white'][i], 1, 1)
  }
  const props = places.map(([kind, x, y, variant = 0]) => ({ kind, x, y, variant }))
  const cat = phase ? kitty : point(349, 263)
  props.push({ ...cat, kind: 'cat' })
  if (phase > 0 && phase < 4) {
    brick(c, 288, 144, 'red', 2, 1)
    brick(c, 334, 144, 'blue', 2, 1)
  }
  if (phase > 4 || postcard) {
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        props.push({ kind: 'flowers', x: 320 + side * (50 + j * 9), y: 156 + Math.abs(j - 1) * 3, variant: j })
    }
  }
  if (!postcard) drawTrails(c, fx, s)
  const list = props.concat(s.heroes.map((p, i) => ({ kind: 'hero', ...p, i })))
  list.sort((a, b) => a.y - b.y)
  const anchor = fx.buildStart == null ? 10 : Math.max(0, t - fx.buildStart)
  for (const { kind, x, y, variant, i } of list) {
    if (x < cam.x - 60 || x > cam.x + cam.w + 60 || y < cam.y - 22 || y > cam.y + cam.h + 130) continue
    if (kind === 'hero') {
      runningHero(c, s, fx, i, postcard)
      continue
    }
    if (kind === 'parcel' && phase >= 2) continue
    const level = phase < 3 ? 0 : phase < 5 ? 1 : 3
    const offset =
      kind === 'boat'
        ? round(Math.sin(t * 1.71 + x) * 1.4)
        : kind === 'cottage' && anchor < 0.34
          ? -round(Math.sin((anchor / 0.34) * Math.PI) * 4)
          : 0
    const cover = {
      tree: [26, 54],
      pine: [20, 51],
      sakura: [31, 53],
      cottage: [50, level < 2 ? 44 : 85],
      lighthouse: [24, 98],
      palm: [18, 46]
    }[kind]
    const faded = cover && s.heroes.some((p) => p.y < y && p.y > y - cover[1] && Math.abs(p.x - x) < cover[0])
    if (faded) c.globalAlpha = 0.47
    prop(c, kind, x, y + offset, {
      level,
      variant: kind === 'cottage' ? s.variant : variant,
      time: t + x * 0.001,
      lit:
        {
          cat: fx.catUntil > t,
          lamp: lights,
          lighthouse: phase >= 4,
          campfire: lights || fx.fireUntil > t,
          mailbox: phase >= 1,
          parcel: phase > 0,
          chest: s.shells.length === 3,
          cottage: lights
        }[kind] || false
    })
    if (faded) c.globalAlpha = 1
  }
  if (phase >= 5) {
    pennants(c, 251, 143, 284, 108, t, night)
    pennants(c, 363, 111, 395, 150, t, night)
  }
  if (phase >= 2) pennants(c, 171, 170, 216, 173, t, night)
  if (phase >= 3) pennants(c, 439, 183, 475, 169, t, night)
  if (dusk || night) {
    box(c, cam.x, cam.y, cam.w, cam.h, night ? '#1713546b' : phase === 3 ? '#ff92421e' : '#e8543d33')
    if (phase >= 4) {
      c.save()
      c.globalCompositeOperation = 'screen'
      for (const [kind, x, y] of places) if (kind === 'lamp') glow(c, x, y - 27, 27, '#ffbd48')
      glow(c, 414, 250, 34 + round(3 * Math.sin(t * 11)), '#ff9d22')
      glow(c, 548, 69, 39, '#ffe66b')
      if (phase >= 5) {
        glow(c, 320, 122, 48, '#ffbf44')
        for (const x of [288, 352]) glow(c, x, 122, 18, '#ffc555')
      }
      const endX = 548 + Math.cos(t * 0.78) * 180,
        endY = 69 + Math.sin(t * 0.78) * 80
      const g = c.createLinearGradient(548, 69, endX, endY)
      g.addColorStop(0, '#fdec9499')
      g.addColorStop(1, '#ffec9a00')
      c.fillStyle = g
      c.beginPath()
      c.moveTo(548, 69)
      c.lineTo(endX - 25 * Math.sin(t * 0.78), endY + 23 * Math.cos(t * 0.78))
      c.lineTo(endX + 25 * Math.sin(t * 0.78), endY - 23 * Math.cos(t * 0.78))
      c.closePath()
      c.fill()
      c.restore()
    }
  }
  if (postcard) return
  if (!night && !fx.still)
    for (const [bx, by, j] of [
      [182, 109, 1],
      [248, 172, 2],
      [511, 183, 3],
      [88, 222, 4],
      [377, 242, 5]
    ]) {
      const xx = round(bx + Math.cos(t * 0.84 + j) * 12),
        yy = round(by + Math.sin(t * 1.15 + j) * 7)
      const ww = Math.cos(t * 13 + j) > 0 ? 3 : 1
      box(c, xx - ww, yy - 1, ww, 3, '#fff1be')
      box(c, xx + 1, yy - 1, ww, 3, j % 2 ? '#fff0e9' : '#fde371')
      box(c, xx, yy, 1, 2, '#603a52')
    }
  if (night) {
    for (let i = 0; i < 2; i++) {
      const { x, y } = s.heroes[i]
      glow(c, round(x), round(y - 13), 23, '#ffbc4a')
      runningHero(c, s, fx, i, false)
    }
  }
  if (phase === 2) {
    const show = s.heroes.every((p) => ground(p.x, p.y) === 2)
    if (show) {
      const [a, b] = s.heroes.map((p) => point(round(p.x), round(p.y) - 10))
      line(c, a, b, 3, '#8e5045ba')
      line(c, a, b, 2, '#ffe25d')
      line(c, a, b, 1, '#fffdee', 3)
      for (let i = 0; i < 3; i++) {
        const v = (t * 0.55 + i / 3) % 1
        sparkle(c, round(a.x + (b.x - a.x) * v), round(a.y + (b.y - a.y) * v), 1)
      }
    }
    for (let i = 0; i < 3; i++)
      if (!s.flies.includes(i)) {
        const f = firefly(i, t),
          x = round(f.x),
          y = round(f.y) - 10
        ellipse(c, x, y + 10, 4, 1, '#17585077')
        glow(c, x, y, 16, '#ffcc1a')
        const wing = round(Math.sin(t * 13) * 1.3)
        plate(c, x - 7, y - 3 + wing, 6, 4, '#fffdec')
        plate(c, x + 2, y - 3 + wing, 6, 4, '#fffdec')
        plate(c, x - 4, y - 4, 9, 10, '#843951')
        plate(c, x - 3, y - 3, 7, 8, '#ffad19')
        plate(c, x - 2, y - 2, 5, 6, '#ffff9a')
        box(c, x - 1, y - 2, 2, 2, '#ffffff')
        if (Math.cos(t * 3) > 0.35) sparkle(c, x + 6, y - 6, 2)
      }
  }
  if (phase === 0) pointer(c, parcel.x, parcel.y - 36, t)
  if ((phase === 4 || phase === 6) && s.heroes.every((h) => distance(h, { x: 320, y: 174 }) > 35))
    pointer(c, 320, phase === 4 ? 119 : 126, t, phase === 4 ? amber : cream)
  if ([1, 3, 5].includes(phase))
    for (const p of activePoints(s, t)) {
      if (distance(p, s.heroes[p.owner]) > 26 && s.heroes.every((h) => distance(p, h) > 21)) {
        const y = p.y - 21 + round(Math.cos(t * 3) * 1.5)
        box(c, p.x - 5, y - 1, 11, 2, ink)
        box(c, p.x - 3, y + 1, 7, 2, ink)
        box(c, p.x - 1, y + 3, 3, 2, ink)
        box(c, p.x - 4, y - 2, 9, 2, cream)
        box(c, p.x - 2, y, 5, 2, cream)
        box(c, p.x, y + 2, 1, 1, cream)
      }
    }
  if (night) {
    for (let i = 0; i < 64; i++) {
      const x = round(320 + Math.cos(i * 9) * 130 + Math.cos(t + i) * 6)
      const y = round(138 + Math.sin(i * 57) * 100 + Math.sin(t + i * 2) * 4)
      if (Math.sin(t + i * 75) > 0.5) box(c, x, y, 1, 1, '#fffa86')
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = round((i % 2 ? 65 : 365) + ((t * 6 + i * 39.68) % 90) + Math.cos(t + i) * 3)
    const y = round(95 + ((t * 8 + i * 87.24) % 119))
    box(c, x, y, 2, 1, '#fa9c97')
    box(c, x + 1, y - 1, 1, 1, '#ffdfd9')
  }
}

export function drawInterior(c, s, fx, cam) {
  sea(c, cam.x, cam.y, cam.w, cam.h, fx.t)
  box(c, cam.x, cam.y, cam.w, cam.h, s.night ? '#102950a8' : '#10508240')
  drawRoom(c, { time: fx.t, decor: s.decor, variant: s.variant, night: s.night, mosaic: s.mosaic })
  drawTrails(c, fx, s)
  prop(c, 'cat', 150, 125, { time: fx.t, lit: fx.catUntil > fx.t })
  const order = s.heroes[0].y < s.heroes[1].y ? [0, 1] : [1, 0]
  for (const i of order) runningHero(c, s, fx, i, false)
  roomSpots.forEach(({ x, y }, i) => {
    const cx = x + (i === 0 ? -18 : i === 1 ? 18 : 0),
      cy = round(y - 20 + Math.sin(fx.t * 2 + i) * 2)
    plate(c, cx - 6, cy - 6, 13, 13, ink)
    plate(c, cx - 5, cy - 5, 11, 11, cream)
    box(c, cx - 3, cy - 1, 7, 3, ink)
    box(c, cx - 1, cy - 3, 3, 7, ink)
  })
}
export function drawEffects(c, s, fx, cam) {
  if (fx.hugUntil > fx.t) {
    const [a, b] = s.heroes
    const x = round((a.x + b.x) / 2),
      y = round((a.y + b.y) / 2) - 47 + round((fx.hugUntil - fx.t) * 4)
    heart(c, x, y)
  }
  for (const particle of fx.particles) {
    const elapsed = fx.t - particle.start
    if (elapsed < 0 || elapsed > particle.ttl) continue
    const x = round(particle.x + elapsed * particle.vx),
      y = round(particle.y + elapsed * particle.vy + particle.g * elapsed ** 2)
    if (particle.type === 'spark')
      sparkle(c, x, y, 1 + Math.floor((1 - elapsed / particle.ttl) * 2), particle.color, cream)
    else box(c, x, y, 2, 2, particle.color)
  }
}

export function camera(width, height, s, old = null, dt = 0, focus = null, overview = false) {
  const small = width / height < 0.96
  let zoom = overview ? Math.min(width / 652, height / 435) : Math.min(width / 630, height / 443)
  if (!overview && (small || zoom < 1.25)) zoom = Math.max(zoom, Math.min(width / 246, height / 335, 2.65))
  if (s.inside) zoom = Math.min(width / 302, height / 259)
  const w = round(width / zoom),
    h = round(height / zoom)
  let target = focus || s.heroes[s.selected]
  let cx = s.inside ? 144 : clamp(target.x, Math.min(W / 2, w / 2 - 6), Math.max(W / 2, W - w / 2 + 6))
  let cy = s.inside ? 107 : clamp(target.y - 25, Math.min(H / 2, h / 2 - 35), Math.max(H / 2, H - h / 2 + 35))
  if (!s.inside && w >= W - 10) cx = W / 2
  if (!s.inside && h >= H) cy = 198
  if (old && dt && old.w === w && old.h === h && !s.inside) {
    const f = 1 - Math.exp(-dt * 9)
    cx = old.cx + (cx - old.cx) * f
    cy = old.cy + (cy - old.cy) * f
  }
  return { cx, cy, w, h, x: round(cx - w / 2), y: round(cy - h / 2), sx: width / w, sy: height / h }
}
