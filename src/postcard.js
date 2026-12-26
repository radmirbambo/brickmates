import { popup, audio, tr, btn, showModal, hideModal, repo, lang } from './ui.js'
import { icon, safe } from './icons.js'
import { drawMosaic } from './mosaic.js'
import { titleOf } from './story.js'
import { drawActor } from './actors.js'
import { prop } from './props.js'
import { heart, sparkle, ellipse } from './art.js'
import { random, box, plate, brick } from './terrain.js'

const w = 360,
  h = 188,
  ink = '#302642'
const hex = (a, b, p) =>
  '#' +
  [1, 3, 5]
    .map((i) => {
      const x = parseInt(a.slice(i, i + 2), 16),
        y = parseInt(b.slice(i, i + 2), 16)
      return Math.round(x * (1 - p) + y * p)
        .toString(16)
        .padStart(2, '0')
    })
    .join('')
function sky(c, night) {
  const rand = random(34)
  const colors = night
    ? ['#30274e', '#514088', '#c272a5', '#ffa582']
    : ['#5753a7', '#dd7aa0', '#ffbb80', '#ffe895']
  for (let i = 0; i < 100; i += 2) {
    const t = i * 0.03,
      b = Math.floor(t)
    box(c, 0, i, w, 2, hex(colors[b], colors[b + 1], t - b))
  }
  for (let i = 0; i < 80; i++) {
    const x = ~~(rand() * w),
      y = ~~(rand() * 72)
    if (i % 7 === 0) sparkle(c, x, y, 2, '#fff7d8', '#fff2d97a')
    else box(c, x, y, 1, 1, i % 4 ? '#ffeece' : '#e8b7d4')
  }
  if (night) {
    ellipse(c, 206, 55, 15, 15, '#ffedb1')
    ellipse(c, 212, 51, 13, 13, '#915993')
  } else {
    ellipse(c, 211, 79, 18, 18, '#ffea8f')
    ellipse(c, 211, 79, 15, 15, '#fff9c3')
  }
  for (let i = 0; i < 12; i++) {
    const x = ~~(rand() * w),
      y = ~~(rand() * 40 + 50)
    if (x > 125 && x < 220) continue
    for (let j = 0; j < 5; j++) {
      const n = ~~(rand() * 21),
        a = ~~(rand() * 7)
      box(c, x + n, y - a, 10 + ~~(rand() * 17), a + 1, night ? '#ffac8b55' : '#ffe8bc65')
    }
  }
  for (let i = 0; i < 3; i++) {
    const coast = ['#b473a2', '#73669c', '#4a558a'][i]
    for (let x = 0; x < w; x += 3) {
      const f = Math.pow(Math.abs(201 - x) / 233, 1.35)
      const y =
        96 - Math.round(f * (26 - i * 5 + 11 * Math.sin(x * 0.06 + i * 47) + 4 * Math.cos(x * 0.18))) + i
      box(c, x, y, 3, Math.max(1, 100 - y), coast)
    }
  }
  for (let y = 99; y < 151; y++) {
    const col = hex('#504e8e', night ? '#333464' : '#49b4c4', (y - 99) / 52)
    box(c, 0, y, w, 1, col)
    for (let i = 0; i < 8; i++) box(c, rand() * w, y, ~~(rand() * 10 + 1), 1, i % 2 ? '#ffaf9960' : '#b3f6fd66')
    if (rand() > 0.24) box(c, 210 + (rand() - 0.55) * (y - 77), y, ~~(2 + rand() * 14), 1, '#ffdc87d6')
  }
  ellipse(c, 68, 114, 36, 5, '#dc9a83')
  ellipse(c, 68, 111, 36, 5, '#45426a')
  prop(c, 'lighthouse', 84, 111, { scale: 0.64, lit: true, time: 1.48 })
  prop(c, 'palm', 63, 110, { scale: 0.54 })
  prop(c, 'boat', 123, 128, { scale: 0.68, variant: 1 })
  box(c, 0, 139, w, 49, night ? '#326058' : '#708a46')
  for (let i = 0; i < 135; i++) {
    const x = ~~(rand() * w),
      y = ~~(rand() * 53) + 135
    box(c, x, y, ~~(rand() * 11) + 2, 1 + (i % 2), night ? '#35516a' : '#678447')
    if (i < 55) box(c, x, 139 + ~~(rand() * 6), 4, 1, '#e3a659')
  }
  ellipse(c, 175, 171, 111, 26, night ? '#56626b' : '#e0a55e')
  ellipse(c, 175, 169, 100, 21, night ? '#807470' : '#ffc776')
  for (let i = 0; i < 135; i++) {
    box(c, rand() * 180 + 88, rand() * 31 + 154, ~~(rand() * 5) + 1, 1, i % 2 ? '#ffdb793d' : '#66444f38')
  }
}
function picture(c, s, night) {
  sky(c, night)
  prop(c, 'tree', 342, 143, { scale: 1.22 })
  prop(c, 'cottage', 299, 153, { scale: 1.18, variant: s.variant, lit: true })
  prop(c, 'sakura', 14, 160, { scale: 1.85 })
  prop(c, 'lamp', 117, 161, { lit: true })
  prop(c, 'lamp', 247, 164, { lit: true })
  for (const x of [10, 40, 77, 299, 336, 355]) {
    prop(c, 'bush', x, 174, { scale: 1.65, variant: x % 3 })
    prop(c, 'flowers', x + 4, 181, { scale: 1.45, variant: x % 3 })
  }
  for (let x = 0; x < w; x++) {
    const y = 5 + Math.round(Math.sin((x / w) * Math.PI) * 16)
    box(c, x, y, 1, 2, ink)
    if ((x - 7) % 15 === 0) {
      const shade = ['#ff8159', '#ffcb47', '#ffefa2', '#fd96b3'][Math.floor(x / 15) % 4]
      box(c, x, y, 1, 5, ink)
      plate(c, x - 2, y + 3, 5, 6, shade)
      box(c, x - 1, y + 4, 2, 3, '#fffacc')
    }
  }
  for (const x of [117, 247, 84, 296]) {
    const y = x === 84 ? 61 : x === 296 ? 116 : 135
    const g = c.createRadialGradient(x, y, 0, x, y, 28)
    g.addColorStop(0, '#ffcc625e')
    g.addColorStop(1, '#ff9d3b00')
    box(c, x - 28, y - 28, 56, 56, g)
  }
  brick(c, 16, 172, 'red', 3, 1)
  brick(c, 325, 170, 'blue', 2, 1)
  for (let i = 0; i < 2; i++) {
    const x = i === 0 ? 151 : 209
    ellipse(c, x, 170, 24, 5, '#722f464a')
    drawActor(c, s.heroes[i].id, x, 170, { scale: 2.28, pose: 'wave', time: 1.35, flip: i === 1 })
  }
  prop(c, 'cat', 267, 176, { time: 0.5, scale: 1.32 })
  if (s.mosaic) drawMosaic(c, s.mosaic, 162, 68, 3)
  else heart(c, 180, 80, 1.58)
  sparkle(c, 158, 77, 3)
  sparkle(c, 198, 70, 2)
  for (let i = 0; i < 17; i++) box(c, 22 + i * 6, 82 + Math.sin(i * 8) * 65, 2, 2, '#ffc6b8')
}
function lettering(c, content, x, y, maxSize, maxWidth, face = 'Onest', weight = 700) {
  c.fillStyle = ink
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  let size = maxSize
  do {
    c.font = weight + ' ' + size-- + 'px ' + face + ', sans-serif'
  } while (size > 13 && c.measureText(content).width > maxWidth)
  c.fillText(content, x, y, maxWidth)
}
export function paintCard(canvas, s, line, night = false) {
  const scene = document.createElement('canvas')
  scene.width = w
  scene.height = h
  picture(scene.getContext('2d'), s, night)
  const c = canvas.getContext('2d')
  canvas.width = 1536
  canvas.height = 1080
  c.imageSmoothingEnabled = false
  c.fillStyle = '#fff5d9'
  c.fillRect(0, 0, canvas.width, canvas.height)
  c.drawImage(scene, 48, 48, w * 4, h * 4)
  lettering(c, titleOf(s), 768, 885, 75, 1330, 'Pixel')
  lettering(c, line, 768, 965, 44, 1400)
  c.font = '700 30px Pixel, Onest, sans-serif'
  c.fillStyle = '#946244'
  c.textAlign = 'left'
  c.fillText('Brickmates', 48, 1028)
  const day = new Date().toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
  c.textAlign = 'right'
  c.fillText(day, 1488, 1028)
}
export function openCard(s, onClose) {
  let night = false
  const placeholder = tr('The day we built our house.', 'День, когда мы построили наш дом.')
  const content =
    '<canvas id="print" role="img" aria-label="' +
    safe(titleOf(s)) +
    '"></canvas>' +
    '<label class="dedication"><span>' +
    tr('Add a line', 'Ваша подпись') +
    '</span><input aria-label="' +
    tr('Postcard message', 'Подпись на открытке') +
    '" maxlength="60" placeholder="' +
    safe(placeholder) +
    '" dir="auto"></label>' +
    '<div class="buttons">' +
    btn('sky', icon('sun') + tr('Night', 'Ночь')) +
    btn('save', icon('download') + tr('Save PNG', 'Скачать PNG'), 'primary') +
    '</div>' +
    '<div class="card-links"><a class="subtle" href="' +
    repo +
    '" target="_blank" rel="noopener noreferrer">' +
    icon('star') +
    tr('Star on GitHub', 'Звезда на GitHub') +
    '</a><button class="subtle" data-act="back">' +
    tr('Back to the island', 'На остров') +
    icon('right') +
    '</button></div><p class="card-status" role="status"></p>'
  function redraw() {
    paintCard(popup.querySelector('#print'), s, popup.querySelector('input').value.trim() || placeholder, night)
  }
  showModal(
    tr('Our first evening', 'Наш первый вечер'),
    content,
    (act, el) => {
      if (act === 'back') {
        hideModal()
        onClose()
      }
      if (act === 'sky') {
        night = !night
        el.innerHTML = icon('sun') + (night ? tr('Sunset', 'Закат') : tr('Night', 'Ночь'))
        audio.play('change')
        redraw()
      }
      if (act === 'save') {
        const status = popup.querySelector('.card-status')
        audio.play('snap')
        popup.querySelector('#print').toBlob((blob) => {
          if (!blob) {
            status.textContent = tr(
              'Couldn’t save. Please try again.',
              'Не удалось сохранить. Попробуйте ещё раз.'
            )
            return
          }
          const url = URL.createObjectURL(blob),
            a = document.createElement('a')
          a.href = url
          a.download = 'brickmates.png'
          document.body.append(a)
          a.click()
          a.remove()
          setTimeout(() => URL.revokeObjectURL(url), 60000)
          status.textContent = tr('Your postcard is ready.', 'Открытка готова.')
        }, 'image/png')
      }
    },
    { cls: 'postcard', onClose, focus: '[data-act="save"]' }
  )
  popup.querySelector('input').addEventListener('input', redraw)
  redraw()
}
