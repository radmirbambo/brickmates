// The miniature has a 32-pixel resting height. All poses pivot at the soles.
const ink = '#241e38',
  cream = '#fff5d7',
  gold = '#ffca45'
const ramps = {
  copper: '833039 c0482b f26c2a ffa849 ffd27a',
  cocoa: '291c30 442637 69384a 96515a bc7563',
  midnight: '221e38 332b4a 4c4364 6e658d a29bbf',
  surf: '134765 106d80 13a39d 51d7c2 b6fff0',
  lilac: '503066 754690 a56bbe d598e2 f6d5fe',
  chestnut: '552236 823339 b2503a e47b4b f7ae63',
  sun: '994231 c7752a f4ac36 ffdb64 fff2ab',
  wine: '491d40 742349 a63462 db597a fe938e',
  mint: '185574 20789c 2aafbb 71e3ce d1ffd8',
  scarlet: '7e243d b3263f ee3943 ff7359 ffa276',
  blue: '243571 2450a3 227be3 55b0fb ace7ff',
  butter: '9c422f cf6a23 f5ae22 ffde56 fff0a3',
  pine: '12434d 16665d 299461 6dd980 c7f198',
  grape: '422c70 5c40a0 875fe0 c195fc ebcafa',
  candy: '932048 bd2660 eb4884 ff8fa6 ffd4c7',
  frost: '53537b 8b89a2 d8d4da fff6df fffff3',
  pumpkin: '8b3035 bf4524 ff7424 ffa638 ffdf7d',
  sea: '1c3862 28537d 438b9d 84c1bb cbe3c4',
  peach: 'ad5545 de8057 ffb77d ffd29c f2826b',
  honey: '933e3e bf5940 e68c50 ffaf69 d65649',
  maple: '673043 973e36 c16140 e78a59 b94942',
  coffee: '4f263a 702e35 984632 be6848 ab3c43',
  vanilla: 'bb5d53 e19370 ffcb9c ffe2b2 ff8e80'
}
for (const key in ramps) ramps[key] = ramps[key].split(' ').map((c) => '#' + c)

// Profile pairs alternate feminine and masculine silhouettes.
const profiles = [
  ['Ruby', 'Руби', 'peach', 'copper', 'pony', 'scarlet', 'scarf', gold],
  ['Finn', 'Финн', 'peach', 'cocoa', 'swoop', 'blue', 'pack', '#ffa142'],
  ['Ivy', 'Иви', 'coffee', 'midnight', 'buns', 'butter', 'bib', '#32cada'],
  ['Kai', 'Кай', 'honey', 'surf', 'spike', 'mint', 'stripe', cream],
  ['Luna', 'Луна', 'vanilla', 'lilac', 'bob', 'grape', 'coat', '#feec78'],
  ['Otto', 'Отто', 'maple', 'midnight', 'crop', 'pine', 'pack', gold],
  ['Mei', 'Мэй', 'vanilla', 'midnight', 'twins', 'candy', 'scarf', '#6de9cc'],
  ['Leo', 'Лео', 'peach', 'sun', 'part', 'pumpkin', 'bib', '#51b7e8'],
  ['Sol', 'Соль', 'honey', 'sun', 'braids', 'pine', 'coat', '#ff7541'],
  ['Noah', 'Ноа', 'vanilla', 'chestnut', 'quiff', 'sea', 'bib', gold],
  ['Zoe', 'Зои', 'coffee', 'wine', 'cloud', 'pumpkin', 'scarf', cream],
  ['Ash', 'Эш', 'honey', 'midnight', 'fade', 'frost', 'scarf', '#fa3945'],
  ['Mila', 'Мила', 'peach', 'chestnut', 'bun', 'candy', 'coat', gold],
  ['Theo', 'Тео', 'peach', 'copper', 'beanie', 'butter', 'pack', '#36c5cc'],
  ['Zara', 'Зара', 'maple', 'mint', 'waves', 'frost', 'coat', '#fa5986'],
  ['Max', 'Макс', 'honey', 'cocoa', 'cap', 'scarlet', 'stripe', '#49dad2']
]
export const cast = profiles.map(([en, ru]) => ({ en, ru }))

const W = 36,
  H = 40,
  ox = W / 2,
  oy = H - 32
const frames = new Map()
const GRID = 16
let sheet

// Hand-set front locks. Each row is centered on column nine. From shadow to
// sunlit edge, the digits sample the five colors of a character's hair ramp.
const cuts = {
  pony: [
    '......4444444',
    '....44555333344',
    '...4533333333334',
    '..443333333233332',
    '..3334433322233322',
    '.2233332211..11221',
    '.23332211......121',
    '.232211.........21',
    '.221............11',
    '.21..............1',
    '.11'
  ],
  swoop: [
    '.........44..44',
    '....44444334432',
    '...45554333332233',
    '.44333333333333332',
    '..3333433333333222',
    '.233333223322212221',
    '.233322232211..1211',
    '.232211211......211',
    '.221...1........211',
    '.21.............11',
    '.1'
  ],
  part: [
    '......4444444',
    '....45553333334',
    '...4533333333344',
    '..443333333323333',
    '.43333333322333332',
    '.23333332211222221',
    '.23332221....11221',
    '.232211........121',
    '.221............21',
    '.21.............11',
    '.1'
  ],
  quiff: [
    '....444444444',
    '...455555333344',
    '..45333333333334',
    '.4433333333333332',
    '.4334433333333222',
    '.22333333222211221',
    '.222222221111...21',
    '.22111111.......21',
    '.221............21',
    '.21.............11'
  ],
  spike: [
    '........444433',
    '....4434433322..3',
    '...43433333332332',
    '.44555433333333223',
    '..3333333333333322',
    '.22333322233112221',
    '.23322112221...121',
    '.2211...11......21',
    '.21.............21',
    '.21..............1',
    '.1'
  ],
  crop: [
    '......444.444',
    '....44333333344',
    '..444333323333344',
    '.45553323334433332',
    '.44333443333332332',
    '.23223332233222221',
    '.22112221122111221',
    '.21..111..11....21',
    '.21.............21',
    '.11.............11'
  ],
  bang: [
    '......4444444',
    '....45553333334',
    '...4533333333334',
    '..433333333333332',
    '.43333333333333332',
    '2333333333333333321',
    '2332333323332333321',
    '2322323223322323321',
    '2211111111111111221',
    '221.............121',
    '221.............121',
    '21...............11'
  ],
  bob: [
    '......4444444',
    '....45555333334',
    '...4533333333334',
    '..433333333333332',
    '.43333333333333332',
    '3334432233344333321',
    '3333321233333333321',
    '233321.122333223321',
    '23221...11111112221',
    '2321...........1221',
    '231.............121',
    '221.............121'
  ],
  middle: [
    '.....4444.4444',
    '...4455333333344',
    '..453333233333334',
    '.44333332333333332',
    '.43333322323344332',
    '.2333321.112233221',
    '.233221....1122221',
    '.23211.......11121',
    '.221............21',
    '.21.............21',
    '.1...............1'
  ],
  fade: [
    '......444444444',
    '....445553333334',
    '..443333333333322',
    '..333333333333222',
    '.23333333333222221',
    '.222222222111...11',
    '.221111111......11',
    '.21.............11',
    '.11.............11'
  ]
}
const hairstyles = {
  pony: 'pony',
  swoop: 'swoop',
  buns: 'middle',
  spike: 'spike',
  bob: 'bob',
  crop: 'crop',
  twins: 'bang',
  part: 'part',
  braids: 'middle',
  quiff: 'quiff',
  cloud: 'crop',
  fade: 'fade',
  bun: 'middle',
  beanie: 'crop',
  waves: 'part',
  cap: 'swoop'
}

function makeFrame(id, dir, pose, stride, bounce, swing, blink, flip, breath) {
  const [, , tone, hair, cut, jacket, outfit, detail] = profiles[id]
  const s = ramps[tone],
    h = ramps[hair],
    j = ramps[jacket]
  const side = dir === 'right' || dir === 'left',
    rear = dir === 'up'
  const mirror = (dir === 'left') !== flip
  const sit = pose === 'sit',
    cheer = pose === 'cheer',
    hug = pose === 'hug',
    build = pose === 'build'
  const body = bounce + (sit ? 3 : 0),
    head = body + (build && !swing ? 1 : 0) - (breath === 2 ? 1 : 0)
  const pixels = Array(W * H)
  let y0 = 0
  const box = (x, y, w, v, c) => {
    let i = (y + y0 + oy) * W + ox + x
    for (let k = 0; k < v; k++, i += W) pixels.fill(c, i, i + w)
  }
  const block = (x, y, w, v, c) => {
    box(x + 1, y, w - 2, v, c)
    box(x, y + 1, w, v - 2, c)
  }
  const dot = (x, y, c) => box(x, y, 1, 1, c)
  const lock = (x, y, w, v) => {
    block(x, y, w, v, h[0])
    block(x, y, w - 1, v - 1, h[1])
    block(x, y, w - 2, v - 2, h[2])
    box(x + 1, y, w - 3, 1, h[3])
    dot(x, y + 1, h[3])
    dot(x + 1, y + 1, h[4])
  }

  function stamp(x, y, art) {
    art.forEach((row, k) => {
      for (let u = 0; u < row.length; u++) if (row[u] !== '.') dot(x + u, y + k, h[row[u] - 1])
    })
  }

  function blossom(x, y) {
    for (const a of [-1, 1]) {
      box(x + a - 1, y - 1, 2, 2, j[0])
      box(x + a - 1, y + 1, 2, 2, j[0])
    }
    box(x - 1, y - 2, 2, 5, detail)
    box(x - 2, y - 1, 4, 3, detail)
    dot(x - 1, y - 1, '#ffffff')
    dot(x, y, cream)
  }

  function ponytail() {
    const x = rear ? -4 : -13
    stamp(x, 1, [
      '..4444',
      '.453334',
      '43333332',
      '33344332',
      '33333221',
      '33332211',
      '233321',
      '233321',
      '233221',
      '23221',
      '22211'
    ])
    stamp(x - swing, 11, ['.4321', '.3321', '.2321', '.2221', '..2221', '..2211', '...11'])
    block(x + 4, 3, 4, 5, j[0])
    box(x + 5, 3, 2, 4, detail)
    box(x + 5, 3, 2, 1, cream)
  }

  function backHair() {
    y0 = head
    if (cut === 'pony' && !rear) ponytail()
    if (cut === 'buns' || cut === 'twins') {
      for (const a of [-1, 1]) {
        if (side && a > 0) continue
        const x = 8 * a - 3
        lock(x, 1, 7, 7)
        if (cut === 'twins') {
          lock(x, 7, 5, 9)
          lock(x + a * swing, 13, 5, 7)
        }
      }
    }
    if (cut === 'cloud') {
      for (const a of [-1, 1]) {
        lock(a * 7 - 4, 3, 9, 9)
        lock(a * 8 - 4, 8, 9, 8)
        lock(a * 7 - 3, 13, 7, 6)
      }
      lock(-6, 1, 12, 9)
    }
    if (['waves', 'braids', 'bob'].includes(cut)) {
      const w = side ? 11 : 19
      block(-9, 6, w, cut === 'bob' ? 12 : 16, h[0])
      for (const a of [-1, 1]) {
        if (side && a > 0) continue
        const x = a * 7 - 2
        lock(x, 7, 5, 12)
        if (cut === 'waves') lock(x + swing, 15, 6, 8)
        if (cut === 'bob') box(x + 1, 13, 2, 4, h[2])
      }
    }
  }

  function foot(a) {
    y0 = 0
    const far = side && a < 0
    const lift = sit ? 0 : Math.max(0, a * stride)
    const x = side ? (sit ? 3 : -2) - a * (stride * 2 || 1) : a * 3 - 2
    const y = 30 - lift - (far && !stride ? 1 : 0)
    const boot = far ? '#493047' : id % 2 ? '#883f36' : '#643448'
    const w = side ? 6 : 5
    const seam = outfit === 'bib' ? '#2b5377' : '#373455'
    const trouser = outfit === 'bib' ? '#4186b5' : '#445884'
    box(x, 24 + body, w - 1, y - 24 - body, ink)
    box(x, 24 + body, w - 1, y - 26 - body, far ? seam : trouser)
    if (!far) box(x, 25 + body, 1, y - 27 - body, '#75a1cc')
    if (side) {
      box(-4, 24 + body, 8, 2, seam)
      box(Math.min(x, 0), 26 + body, Math.abs(x) + 4, 1, far ? seam : trouser)
    }
    if (sit) {
      block(x - 1, y - 4, w + 1, 5, ink)
      box(x, y - 3, w - 1, 1, '#e08a54')
      box(x, y - 2, w - 1, 2, boot)
      box(x, y, w - 1, 1, '#ba6c49')
      return
    }
    box(x, y - 2, w, 3, boot)
    box(x, y - 2, w - 1, 1, far ? '#854337' : '#bf6141')
    box(x, y, w, 1, far ? '#a7684b' : '#e89457')
    if (!far) box(x + (side ? 2 : 0), y - 2, 2, 1, '#ffbb69')
    if (!rear && !far) dot(x + w - 1, y - 1, '#aa593c')
  }

  function arm(a) {
    y0 = body
    const far = side && a < 0
    const lift = cheer || (pose === 'wave' && a === 1)
    const ax = side ? 0 : 7 * a
    const shoulder = breath ? 19 : 20
    let x = ax,
      y = breath === 2 ? 23 : 24
    if (lift) {
      x = a * (11 + 2 * swing)
      y = cheer ? 13 - swing : 14 - swing
    } else if (build || hug) {
      x = side ? 10 : a * (hug ? 9 : 3)
      y = hug ? 20 : 20 + (a > 0 ? 1 - swing : swing) * 3
    } else if (side) {
      x += a * stride * 2
      y -= Math.abs(stride)
    } else y += a * stride
    // A round shoulder, straight sleeve and small mitten remain distinct when
    // the arms overlap the face or the far side of the body.
    for (let stroke = 1; stroke >= 0; stroke--) {
      const r = 2 + stroke
      for (let k = 0; k <= 3; k++) {
        const u = Math.round(ax + ((x - ax) * k) / 4)
        const v = Math.round(shoulder + ((y - shoulder) * k) / 4)
        block(u - r, v - r, r * 2 + 1, r * 2 + 1, stroke ? ink : far ? j[0] : j[1])
        if (!stroke && !far) block(u - 2, v - 2, 4, 4, j[2])
      }
    }
    if (!far) {
      if (!lift && !build && !hug) box(x - 2, y - 3, 4, 1, j[3])
      box(ax - 1, shoulder - 2, 3, 1, j[3])
      box(ax - 2, shoulder - 1, 1, 2, j[3])
      dot(ax - 1, shoulder - 2, j[4])
    }
    const top = y - (lift ? 2 : 1)
    block(x - 3, top - 1, 6, 6, ink)
    block(x - 2, top, 4, 4, s[1])
    block(x - 2, top, 4, 3, s[2])
    box(x - 1, top, 2, 1, s[3])
    dot(x - 1, top + 2, s[3])
    dot(x - a, top + 2, s[0])
    dot(x - a, top + 1, s[1])
    if (lift) {
      box(x - 1, top - 1, 2, 1, s[2])
      dot(x - 1, top - 1, s[3])
    }
  }

  function torso() {
    y0 = body
    const l = side ? -4 : -5
    const w = 1 - 2 * l
    box(l, 17, w, 9, ink)
    box(l, 17, w, 8, j[1])
    box(l, 18, w - 2, 6, j[2])
    box(l, 18, 1, 5, j[3])
    box(l, 24, w, 1, j[0])
    if (outfit === 'stripe') {
      box(l, 21, w, 2, detail)
      box(l, 23, w, 1, cream)
    } else if (!rear && !side) {
      box(0, 18, 1, 6, j[0])
      box(-1, 18, 1, 6, j[3])
      if (outfit === 'bib') {
        box(-4, 18, 9, 6, detail)
        box(-2, 18, 5, 3, j[2])
        box(-2, 22, 5, 2, j[1])
        for (const a of [-3, 3]) dot(a, 20, cream)
      }
      if (outfit === 'coat') {
        box(-2, 19, 5, 1, detail)
        box(-1, 20, 3, 1, detail)
        dot(0, 22, cream)
        dot(0, 24, gold)
      }
      if (outfit === 'pack') {
        box(-2, 18, 5, 2, cream)
        box(0, 20, 1, 2, cream)
        for (const a of [-4, 2]) {
          box(a, 18, 2, 6, '#9e4733')
          box(a, 18, 1, 5, detail)
          box(a, 22, 2, 1, cream)
        }
      }
    }
    if (outfit === 'scarf') {
      block(l, 17, w, 4, j[0])
      box(l, 18, w, 2, detail)
      box(l + 1, 18, 5, 1, cream)
      box(l + 2, 20, w - 4, 1, detail)
      box(l + 3, 21, w - 6, 1, j[0])
      box(l + 3, 19, 4, 1, cream)
      box(side ? -4 : 2, 19, 2, 4, detail)
      dot(side ? -3 : 3, 22, j[3])
      dot(-3, 22, j[3])
    }
    if (outfit === 'coat' && !side) {
      box(-5, 24, 11, 2, j[1])
      box(-5, 24, 9, 1, j[2])
      box(-4, 25, 8, 1, detail)
    }
    if (outfit === 'pack' && (rear || side)) {
      const x = side ? -8 : -5,
        w = side ? 6 : 11
      block(x - 1, 16, w + 2, 10, ink)
      block(x, 17, w, 8, '#9c4940')
      block(x, 17, w - 1, 7, '#d9723d')
      box(x, 18, w, 3, detail)
      box(x + 1, 17, w - 2, 1, '#ffbe5f')
      const u = side ? x + 2 : 0
      box(u - 1, 20, 3, 3, '#63303b')
      box(u - 1, 20, 3, 1, gold)
      dot(u - 1, 20, cream)
    }
  }

  function face() {
    y0 = head
    const x = side ? 3 : 0,
      w = side ? 11 : 15
    const l = x - (w - 1) / 2
    block(l - 1, 6, w + 2, 13, ink)
    block(l, 6, w, 12, s[0])
    block(l, 6, w, 11, s[1])
    block(l, 7, w - 1, 10, s[2])
    box(l + 1, 8, w - 3, 7, s[3])
    box(l + 1, 13, w - 3, 3, s[2])
    if (!side) {
      for (const a of [-1, 1]) {
        box(a * 8, 12, 1, 3, s[1])
        dot(a * 8, 12, s[2])
      }
    } else {
      block(-8, 4, 8, 12, h[1])
      block(-8, 4, 7, 10, h[2])
      box(-8, 7, 1, 5, h[3])
      block(-4, 11, 4, 4, s[1])
      box(-3, 11, 2, 2, s[2])
    }
    for (const a of side ? [1] : [-1, 1]) {
      const u = side ? 4 : a * 4
      box(u - 1, 14, 3, 1, s[4])
      if (cut === 'quiff') {
        const rim = '#513047'
        box(u - 2, 9, 5, 1, rim)
        box(u - 2, 13, 5, 1, '#885467')
        box(u - 3, 10, 1, 3, rim)
        box(u + 3, 10, 1, 3, rim)
        box(side ? -2 : -1, 11, 3, 1, rim)
        dot(u - 2, 10, cream)
        dot(u - 2, 9, '#a1b9cb')
      }
      if (blink || hug || cheer) {
        if (hug || cheer) {
          dot(u - 1, 12, ink)
          dot(u + 1, 12, ink)
          dot(u, 11, ink)
        } else box(u - 1, 12, 3, 1, ink)
      } else {
        block(u - 1, 10, 3, 4, ink)
        dot(u, 11, '#ffffff')
        dot(u, 13, '#513541')
        if (id % 2 === 0) dot(u + a, 10, ink)
      }
    }
    const m = side ? 6 : 0
    if (cheer) {
      box(m - 1, 14, 3, 2, ink)
      if (!side) box(m - 2, 14, 5, 1, ink)
      box(m - 1, 15, 2, 1, '#ff7067')
    } else {
      const wide = side ? 1 : 2
      dot(m - wide, 14, ink)
      box(m - wide + 1, 15, wide * 2 - 1, 1, ink)
      dot(m + wide, 14, ink)
    }
    if (cut === 'beanie' || cut === 'crop') {
      box(side ? -2 : -6, 16, side ? 10 : 13, 2, h[1])
      if (!side) box(5, 14, 2, 3, h[1])
      box(side ? 0 : -6, 14, 2, 3, h[1])
      box(side ? 4 : -2, 16, 4, 1, h[3])
    }
  }

  function crown() {
    y0 = head
    const top = cuts[hairstyles[cut]],
      shift = side ? 1 : 0
    if (rear) {
      block(-8, 4, 17, 12, h[0])
      block(-8, 3, 16, 11, h[1])
      block(-7, 3, 13, 8, h[2])
      box(-6, 14, 12, 3, h[0])
      stamp(-9, 1, top.slice(0, 5))
      for (let k = 0; k < 3; k++) {
        box(-6 + k * 4, 13 + (k % 2), 3, 2, h[1])
        box(-5 + k * 4, 10 + (k % 2), 2, 2, h[2])
      }
      box(-6, 7, 1, 3, h[3])
    } else {
      stamp(-9 + shift, 1, top)
      if (side) {
        box(-8, 5, 2, 3, h[2])
        box(-8, 5, 1, 2, h[3])
      }
    }
    if (cut === 'braids') {
      for (const a of [-1, 1]) {
        if (side && a > 0) continue
        lock(a * 8 - 2, 11, 5, 6)
        lock(a * 8 - 2, 15, 5, 6)
        box(a * 8 - 1, 17, 3, 2, detail)
      }
    }
    if (cut === 'beanie' || cut === 'cap') {
      const cap = ramps[cut === 'cap' ? 'pine' : 'blue']
      block(-8, 2, 17, 6, cap[1])
      block(-7, 1, 15, 6, cap[2])
      box(-5, 1, 10, 1, cap[3])
      block(-9, 5, 19, 4, cap[0])
      box(-8, 5, 17, 3, cap[2])
      box(-7, 5, 14, 1, cap[3])
      if (cut === 'cap' && !rear) {
        box(side ? 3 : -5, 7, 10, 2, cap[0])
        box(side ? 4 : -4, 7, 8, 1, cap[1])
      }
      if (cut === 'beanie') {
        for (let x = -7; x < 8; x += 2) box(x, 6, 1, 2, cap[1])
        box(-6, 5, 3, 3, detail)
        dot(-5, 6, cream)
      } else if (!rear) {
        const mark = side ? 4 : 0
        block(mark - 2, 2, 5, 4, cream)
        box(mark - 1, 3, 3, 2, detail)
      }
    }
    if (cut === 'fade') {
      box(-3, 2, 6, 1, cream)
      box(-5, 3, 6, 1, ramps.frost[2])
      box(-5, 4, 5, 1, ramps.frost[2])
      box(-6, 5, 4, 1, ramps.frost[1])
      box(-5, 5, 2, 1, ramps.frost[2])
      dot(-6, 6, ramps.frost[2])
      dot(-7, 6, ramps.frost[1])
    }
    if (cut === 'pony') {
      if (rear) ponytail()
      else {
        block(-10, 3, 4, 5, j[0])
        box(-9, 3, 2, 4, '#1dabca')
        box(-9, 3, 2, 2, '#64f3ea')
        dot(-9, 3, cream)
      }
    }
    if (cut === 'bun') {
      lock(-8, 1, 9, 6)
      box(-7, 5, 6, 1, detail)
      blossom(-5, 6)
    }
    if (['bob', 'waves', 'cloud', 'buns'].includes(cut)) blossom(-6, 6)
    if (!side && (cut === 'twins' || cut === 'buns')) blossom(7, 5)
  }
  // The far arm goes behind the jacket and the near arm moves in front.
  backHair()
  if (!sit) {
    foot(-1)
    foot(1)
  }
  if (side) arm(-1)
  torso()
  if (sit) {
    foot(-1)
    foot(1)
  }
  if (!rear) face()
  crown()
  if (!side) arm(-1)
  arm(1)

  // Compress to solid runs. The keyline only extends opaque paint, preserving
  // the width of seams that were inked by hand.
  const rows = []
  const painted = (i) => pixels[i] && pixels[i] !== ink
  for (let y = 0; y < H; y++) {
    let last,
      start = 0
    for (let x = 0; x <= W; x++) {
      const p = y * W + x
      const c =
        x === W
          ? undefined
          : pixels[p] ||
            (painted(p - 1) || painted(p + 1) || painted(p - W) || painted(p + W) ? ink : undefined)
      if (c !== last) {
        if (last) rows.push([mirror ? ox - x : start - ox, y - H, x - start, last])
        start = x
        last = c
      }
    }
  }
  return rows
}

function paintRuns(ctx, runs, x, y, scale) {
  const prev = ctx.fillStyle
  for (const [a, b, w, color] of runs) {
    const l = Math.round(x + a * scale)
    const t = Math.round(y + b * scale)
    ctx.fillStyle = color
    ctx.fillRect(l, t, Math.round(x + (a + w) * scale) - l, Math.round(y + (b + 1) * scale) - t)
  }
  ctx.fillStyle = prev
}

// Keep one small atlas, even if players change characters often. A canvas
// without image support can draw the same runs directly.
function drawFrame(ctx, frame, x, y, scale) {
  if (!sheet && ctx.drawImage) {
    const surface =
      ctx.canvas?.ownerDocument?.createElement('canvas') ??
      (typeof OffscreenCanvas === 'undefined' ? null : new OffscreenCanvas(W * GRID, H * GRID))
    if (surface) {
      surface.width = W * GRID
      surface.height = H * GRID
      sheet = surface.getContext('2d')
    }
  }
  if (!sheet || !ctx.drawImage) return paintRuns(ctx, frame.runs, x, y, scale)
  const u = W * (frame.slot % GRID),
    v = H * Math.floor(frame.slot / GRID)
  if (!frame.baked) {
    sheet.clearRect(u, v, W, H)
    paintRuns(sheet, frame.runs, u + ox, v + H, 1)
    frame.baked = true
  }
  const l = Math.round(x - ox * scale),
    t = Math.round(y - H * scale)
  const smooth = ctx.imageSmoothingEnabled
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(sheet.canvas, u, v, W, H, l, t, Math.round(x + ox * scale) - l, Math.round(y) - t)
  ctx.imageSmoothingEnabled = smooth
}

/** Draw in world pixels, with (x, y) at the soles and time in seconds. */
export function drawActor(
  ctx,
  id,
  x,
  y,
  { scale = 1, time = 0, dir = 'down', walking = false, pose = 'idle', flip = false } = {}
) {
  if (!Number.isInteger(id) || !profiles[id]) id = 0
  const phase = Math.floor(time * 12) & 7
  const stride = walking ? [0, 1, 2, 1, 0, -1, -2, -1][phase] : 0
  const swing = Math.floor(time * (pose === 'idle' ? 2 : 5)) & 1
  const bounce = walking ? -Number(stride === 0) : pose === 'cheer' ? -2 * swing : 0
  // One pixel of breath. Shoulders rise first, hands and head follow, and
  // both feet stay planted. Partners have slightly different breathing rates.
  const t = (time * (0.33 + (id % 5) * 0.014) + ((id * 0.31) % 0.5)) % 1
  const breath = !walking && pose === 'idle' && t > 0.45 && t < 0.92 ? (t > 0.52 && t < 0.85 ? 2 : 1) : 0
  const blink = (time + (id % 6) * 0.49 + 0.5) % 3.6 < 0.12
  const key = [id, dir, pose, stride, bounce, swing, Number(blink), Number(flip), breath].join('/')
  let frame = frames.get(key)
  if (!frame) {
    let slot = frames.size
    if (slot === GRID * GRID) {
      const oldest = frames.keys().next().value
      slot = frames.get(oldest).slot
      frames.delete(oldest)
    }
    const runs = makeFrame(id, dir, pose, stride, bounce, swing, blink, flip, breath)
    frame = { runs, slot, baked: false }
    frames.set(key, frame)
  }
  drawFrame(ctx, frame, x, y, scale)
}
