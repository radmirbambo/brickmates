import { $, screen, tr, square, btn, toolRow, keyCap } from './ui.js'
import { icon, safe } from './icons.js'
import { objectives, nameOf } from './story.js'
import { drawActor } from './actors.js'
import { ground, activePoints, occupied, stage } from './world.js'

export function progressLabel(s) {
  if (s.inside) return tr('Go outside', 'На улицу')
  return [
    tr('Parcel', 'К посылке'),
    tr('To pad', 'На кнопку'),
    s.heroes.every((p) => ground(p.x, p.y) === 2) ? tr('Hint', 'Подсказка') : tr('Orchard', 'В сад'),
    occupied(stage, s.heroes).every(Boolean) ? tr('Play', 'Сыграть') : tr('Lighthouse', 'К маяку'),
    tr('Build', 'Строить'),
    tr('Unlock', 'Открыть'),
    tr('Go inside', 'В дом')
  ][s.step]
}

export function installHud(s) {
  const seats = s.heroes
    .map((p, i) => {
      const n = safe(nameOf(p)),
        label = tr('Select ', 'Выбрать героя ') + n
      return (
        '<button class="seat" data-act="seat' +
        i +
        '" aria-label="' +
        label +
        '" aria-pressed="' +
        (s.selected === i) +
        '">' +
        '<canvas width="32" height="36"></canvas><span><bdi>' +
        n +
        '</bdi>' +
        keyCap(i ? '↑ ← ↓ →' : 'W A S D') +
        '</span><span class="seat-index">' +
        (i + 1) +
        '</span></button>'
      )
    })
    .join('')
  const extras =
    (s.inside ? square('mosaic', 'pencil', tr('Make a mosaic', 'Собрать мозаику')) : '') +
    (s.step === 6 ? square('picture', 'camera', tr('Your postcard', 'Ваша открытка')) : '')
  screen.innerHTML =
    '<button id="goal" data-act="goal"><i id="goal-icon"></i><span class="task-text" aria-live="polite"></span><span class="score"></span>' +
    icon('help') +
    '</button>' +
    '<div id="other-wait" role="status">' +
    tr('Waiting for player 1…', 'Ждём первого игрока…') +
    '</div>' +
    '<div id="map-switch">' +
    square(
      'map',
      s.inside ? 'home' : 'map',
      s.inside ? tr('Furnish the house', 'Обставить дом') : tr('Island map', 'Карта острова')
    ) +
    extras +
    '</div>' +
    '<div id="seats" class="drop">' +
    seats +
    '</div>' +
    '<div id="quick" class="drop">' +
    square('hug', 'heart', tr('Hug', 'Обнять'), 'sweet') +
    btn('go', '', 'primary', '', 'id="to-target"') +
    '</div>'
  screen
    .querySelectorAll('.seat canvas')
    .forEach((node, i) => drawActor(node.getContext('2d'), s.heroes[i].id, 16, 35, { flip: !!i }))
  toolRow(true)
  updateHud(s)
}
export function updateHud(s) {
  const [task, , count] = objectives(s)
  const primary = progressLabel(s)
  const selected = s.selected
  const seats = screen.querySelectorAll('.seat')
  for (let i = 0; i < 2; i++) seats[i]?.setAttribute('aria-pressed', String(selected === i))
  $('#goal .task-text').textContent = task
  $('#goal .score').textContent = count || ''
  $('#goal .score').hidden = !count
  $('#goal-icon').innerHTML = icon(
    s.inside ? 'home' : ['box', 'swap', 'star', 'note', 'home', 'heart', 'sun'][s.step]
  )
  const next = activePoints(s).filter(
    (p) => Number.isInteger(p.owner) && Math.hypot(p.x - s.heroes[p.owner].x, p.y - s.heroes[p.owner].y) > 16
  )
  const actor = next.find((p) => p.owner === selected) ?? next[0]
  const prefix =
    !s.inside && actor
      ? '<span class="pnum ' + (actor.owner ? 'blue' : '') + '">' + (actor.owner + 1) + '</span>'
      : ''
  $('#to-target').innerHTML = prefix + primary + icon(s.inside ? 'back' : 'right')
}
