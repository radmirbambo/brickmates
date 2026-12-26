import { saveKey, readSave } from './saves.js'
import { lobby, offerJoin, partyFrom } from './lobby.js'
import { cast, drawActor } from './actors.js'
import { icon, safe } from './icons.js'
import { titlePair, wordmark, petals, gulls } from './art.js'
import {
  $,
  screen,
  popup,
  canvas,
  audio,
  lang,
  tr,
  motion,
  touch,
  toast,
  square,
  btn,
  github,
  toolRow,
  toggleSound,
  switchLang,
  closeModal,
  showModal,
  hideModal,
  help,
  keyCap
} from './ui.js'

const ctx = canvas.getContext('2d')
let view = 'title',
  runtime = null,
  progress = null,
  starting = false,
  usingMemory = false
let picks = [0, 1],
  names = ['', ''],
  titleStamp = null
function restore() {
  const latest = usingMemory ? progress : readSave(progress)
  titleStamp = JSON.stringify(readSave(null))
  const party = partyFrom(latest?.heroes)
  progress =
    party && latest.v === 1 && Number.isInteger(latest.step) && latest.step >= 0 && latest.step <= 6
      ? latest
      : null
  if (progress) {
    picks = party.map((h) => h.id)
    names = party.map((h) => h.name)
  }
}
let waves = [0, 0],
  last = -1,
  time = 0
function resize() {
  const scale = Math.min(3.5, Math.max(1.8, innerHeight / 290))
  if (view === 'play') return runtime?.resize()
  canvas.width = Math.round(innerWidth / scale)
  canvas.height = Math.round(innerHeight / scale)
  ctx.imageSmoothingEnabled = false
}
function title() {
  view = 'title'
  runtime?.dispose()
  runtime = null
  restore()
  document.body.dataset.view = view
  audio.scene('title')
  toolRow()
  toast('')
  resize()
  screen.innerHTML =
    '<h1 id="mark"><canvas aria-label="Brickmates" role="img"></canvas></h1>' +
    '<div id="intro-line">' +
    tr('An island for two', 'Остров на двоих') +
    '</div>' +
    '<div id="couple"><canvas width="80" height="56"></canvas>' +
    [0, 1]
      .map(
        (i) =>
          '<button type="button" data-act="wave' +
          i +
          '" aria-label="' +
          safe(names[i] || cast[picks[i]][lang]) +
          '"></button>'
      )
      .join('') +
    '</div>' +
    '<div id="home-actions"><div class="drop">' +
    btn(
      'start',
      icon('play') + (progress ? tr('Continue', 'Продолжить') : tr('Play together', 'Играть вдвоём')),
      'primary',
      '',
      'id="start"'
    ) +
    '</div>' +
    (progress
      ? '<button class="subtle caption" data-act="new">' +
        icon('redo') +
        tr('New game', 'Новая игра') +
        '</button>'
      : '') +
    '</div>' +
    '<div class="corner drop">' +
    square('help', 'help', tr('How to play', 'Как играть')) +
    '</div>' +
    github()
  wordmark($('#mark canvas'))
  titlePair($('#couple canvas'), picks, time, waves, motion.matches)
  if (!popup.open) openInvitation()
}
function askNew() {
  if (!progress) return choose()
  showModal(
    tr('Another island?', 'Другой остров?'),
    '<p>' +
      tr(
        'Starting a new adventure will replace the island saved in this browser. You can keep playing on this one instead.',
        'Когда вы начнёте новое приключение, оно заменит остров в этом браузере. Можно вернуться и продолжить игру на старом.'
      ) +
      '</p><div class="buttons">' +
      btn('cancel', tr('Keep this one', 'Остаться')) +
      btn('new', tr('Pick heroes', 'Выбрать героев'), 'sweet') +
      '</div>',
    (a) => {
      hideModal()
      if (a === 'new') {
        names = ['', '']
        picks = [0, 1]
        choose()
      }
    }
  )
}
function choose() {
  view = 'choose'
  document.body.dataset.view = view
  audio.play('page')
  toolRow()
  const panel = (i) =>
    '<section class="builder" aria-label="' +
    tr('Player ', 'Игрок ') +
    (i + 1) +
    '">' +
    '<h3>' +
    tr('Player ', 'Игрок ') +
    '<span>' +
    (i + 1) +
    '</span></h3>' +
    '<div class="pick-row">' +
    square('prev' + i, 'left', tr('Previous hero', 'Предыдущий герой')) +
    '<button data-act="list' +
    i +
    '" class="portrait" aria-label="' +
    tr('Show all characters', 'Показать всех героев') +
    '"><canvas width="36" height="42"></canvas></button>' +
    square('next' + i, 'right', tr('Next hero', 'Следующий герой')) +
    '</div>' +
    '<label>' +
    icon('pencil') +
    '<input id="player' +
    i +
    '" aria-label="' +
    tr('Name for player ', 'Имя игрока ') +
    (i + 1) +
    '" maxlength="14" value="' +
    safe(names[i]) +
    '" placeholder="' +
    safe(cast[picks[i]][lang]) +
    '" autocomplete="off" spellcheck="false" dir="auto"></label>' +
    '<div class="keyrow">' +
    (i ? keyCap('← ↑ ↓ →') + keyCap('Enter') : keyCap('W A S D') + keyCap('E')) +
    '</div></section>'
  screen.innerHTML =
    '<div class="corner drop">' +
    square('back', 'back', tr('Back', 'Назад')) +
    '</div>' +
    '<div id="choose"><div class="panel"><div class="paper"><h2>' +
    tr('Choose your pair', 'Выберите пару') +
    '</h2>' +
    '<div class="players">' +
    panel(0) +
    panel(1) +
    '</div>' +
    '<button class="subtle roster" data-act="list0">' +
    icon('map') +
    tr('All ' + cast.length + ' characters', 'Все герои (' + cast.length + ')') +
    '</button>' +
    '<p class="tip">' +
    (touch.matches
      ? tr(
          'Tap a name to change it. Take turns on one screen.',
          'Можно вписать свои имена и играть по очереди на одном экране.'
        )
      : tr(
          'Play on one keyboard or tap to take turns.',
          'Играйте на одной клавиатуре или ходите по очереди мышкой.'
        )) +
    '</p>' +
    '<div class="buttons">' +
    btn('sail', tr('Set sail', 'На остров') + icon('right'), 'primary') +
    btn('online', icon('globe') + tr('Play online', 'По сети'), 'ocean online') +
    '</div></div></div></div>'
  screen.querySelectorAll('input').forEach((el, i) => {
    el.addEventListener('input', () => {
      names[i] = el.value
    })
    el.addEventListener('keydown', (e) => {
      if (e.code === 'Enter') {
        e.preventDefault()
        el.blur()
      }
    })
  })
  drawChoices()
}
function chooseId(i, id) {
  if (id === picks[1 - i]) picks[1 - i] = picks[i]
  picks[i] = id
  waves[i] = time + 0.8
  audio.play('change')
  for (let j = 0; j < 2; j++) $('#player' + j).placeholder = cast[picks[j]][lang]
  drawChoices()
}
function roster(i) {
  showModal(
    tr('Player ', 'Игрок ') + (i + 1),
    '<div class="roster-tabs">' +
      [0, 1]
        .map((j) =>
          btn(
            'switch' + j,
            safe(names[j].trim() || cast[picks[j]][lang]),
            i === j ? (j ? 'ocean' : 'sweet') : ''
          )
        )
        .join('') +
      '</div><div class="grid-cast">' +
      cast
        .map(
          (p, id) =>
            '<button type="button" data-act="id' +
            id +
            '" class="grid-hero" ' +
            (picks.includes(id) ? 'data-seat="' + picks.indexOf(id) + '"' : '') +
            '><canvas width="32" height="38"></canvas>' +
            p[lang] +
            '</button>'
        )
        .join('') +
      '</div><div class="buttons">' +
      btn('done', tr('Done', 'Готово'), 'primary') +
      '</div>',
    (a) => {
      if (a.startsWith('switch')) return roster(Number(a.at(-1)))
      if (a.startsWith('id')) {
        chooseId(i, Number(a.slice(2)))
        roster(i)
        popup.querySelector('[data-act=' + a + ']').focus({ preventScroll: true })
      } else closeModal()
    },
    { cls: 'roster-panel' }
  )
  popup.querySelectorAll('canvas').forEach((c, id) => drawActor(c.getContext('2d'), id, 16, 36))
}
function drawChoices() {
  screen.querySelectorAll('.portrait canvas').forEach((c, i) => {
    const context = c.getContext('2d')
    context.clearRect(0, 0, 36, 42)
    drawActor(context, picks[i], 18, 38, {
      time: motion.matches ? 0 : time + i * 0.44,
      pose: time < waves[i] ? 'wave' : 'idle',
      flip: !!i
    })
  })
}
const chosen = () => picks.map((id, i) => ({ id, name: names[i].trim().slice(0, 14) }))
async function play(resume, channel = null, heroes = chosen()) {
  if (view === 'play' || starting) {
    channel?.close()
    return
  }
  starting = true
  screen.inert = true
  $('#tools').inert = true
  screen.setAttribute('aria-busy', 'true')
  const indicator = setTimeout(() => toast(tr('Sailing to the island…', 'Плывём к острову…'), 30000), 350)
  try {
    const { enter } = await import('./play.js')
    clearTimeout(indicator)
    toast('')
    if (!resume && channel?.seat !== 1 && titleStamp !== JSON.stringify(readSave(null))) {
      channel?.close()
      title()
      toast(
        tr(
          'Another tab saved an island. Continue it here or start a new adventure.',
          'В другой вкладке появился новый прогресс. Продолжите игру или начните заново.'
        ),
        5500
      )
      return
    }
    if (resume) {
      restore()
      if (!progress) {
        title()
        return
      }
      heroes = partyFrom(progress.heroes)
    }
    audio.play('start')
    view = 'play'
    document.body.dataset.view = view
    screen.replaceChildren()
    toolRow(true)
    runtime = enter({
      heroes,
      channel,
      progress: resume ? progress : null,
      quit: title,
      save: (s, status) => {
        if (status === 'changed') {
          usingMemory = false
          return
        }
        usingMemory = status === 'blocked'
        progress = s
      }
    })
    runtime.resize()
  } catch (e) {
    channel?.close()
    console.error(e)
    title()
    toast(
      tr(
        'The island didn’t load. Refresh and try again.',
        'Остров не загрузился. Обновите страницу и попробуйте снова.'
      ),
      6000
    )
  } finally {
    clearTimeout(indicator)
    starting = false
    screen.inert = false
    $('#tools').inert = false
    screen.removeAttribute('aria-busy')
  }
}
function handleAction(a, el) {
  if (starting) return
  const i = Number(a.slice(-1))
  if (a === 'sound') {
    toggleSound()
    toolRow(view === 'play')
    return
  }
  if (a === 'lang') {
    switchLang()
    if (view === 'title') title()
    else choose()
    return
  }
  if (view === 'play') return runtime?.action(a, el)
  if (a === 'help') {
    audio.play('click')
    return help()
  }
  if (a === 'start') return progress ? play(true) : choose()
  if (a === 'new') return askNew()
  if (a === 'back') {
    audio.play('back')
    return title()
  }
  if (a === 'sail') return play(false)
  if (a === 'online') return lobby({ heroes: chosen(), start: (peer, heroes) => play(false, peer, heroes) })
  if (a.startsWith('wave')) {
    waves[i] = time + 1
    audio.play('heart')
    return
  }
  if (a.startsWith('list')) return roster(i)
  if (a.startsWith('prev') || a.startsWith('next'))
    chooseId(i, (picks[i] + cast.length + (a.startsWith('next') ? 1 : -1)) % cast.length)
}
for (const node of [screen, $('#tools')])
  node.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]')
    if (el && !popup.open) handleAction(el.dataset.act, el)
  })
document.addEventListener('pointerdown', () => audio.unlock(), { passive: true })
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey) return
  audio.unlock()
  if (starting || popup.open || view === 'play' || e.target.tagName === 'INPUT' || e.repeat) return
  if (e.code === 'Escape' && view === 'choose') handleAction('back')
  if ((e.code === 'Enter' || e.code === 'Space') && !e.target.closest('button,a')) {
    e.preventDefault()
    handleAction(view === 'title' ? 'start' : 'sail')
  }
  if (view === 'choose' && ['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    e.preventDefault()
    handleAction(
      (['KeyA', 'ArrowLeft'].includes(e.code) ? 'prev' : 'next') + (e.code.startsWith('Key') ? '0' : '1')
    )
  }
})
function update(ms) {
  requestAnimationFrame(update)
  const dt = last < 0 ? 0 : Math.min(0.06, (ms - last) / 1000)
  if (dt < 0.03 && view !== 'play' && last >= 0) return
  last = ms
  time += dt
  if (view === 'play') {
    runtime?.tick(dt)
    return
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  if (!motion.matches)
    petals(ctx, canvas.width, canvas.height, time, matchMedia('(max-aspect-ratio:4/5)').matches)
  if (view === 'title' && !motion.matches)
    gulls(ctx, canvas.width, canvas.height, time, innerWidth * 1.25 < innerHeight)
  if (view === 'title') titlePair($('#couple canvas'), picks, time, waves, motion.matches)
  else if (view === 'choose') drawChoices()
}
window.addEventListener('resize', resize)
window.addEventListener('storage', (e) => {
  if ((e.key === saveKey || e.key === null) && view === 'title' && !popup.open && !starting) title()
})
function openInvitation() {
  if (!location.hash.startsWith('#join=')) return
  if (view !== 'title' || popup.open || starting) {
    toast(
      tr('Return to the title screen to open the invitation.', 'Вернитесь в меню, чтобы открыть приглашение.'),
      4500
    )
    return
  }
  offerJoin((peer, heroes) => play(false, peer, heroes), title)
}
window.addEventListener('hashchange', openInvitation)
title()
requestAnimationFrame(update)
