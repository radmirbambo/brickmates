import { makeWriter } from './saves.js'
import {
  $,
  canvas,
  popup,
  tr,
  audio,
  toast,
  motion,
  touch,
  btn,
  showModal,
  hideModal,
  help,
  switchLang,
  muted,
  toggleSound
} from './ui.js'
import { icon, safe } from './icons.js'
import {
  point,
  clamp,
  distance,
  ground,
  legal,
  activePoints,
  affordances,
  firefly,
  onString,
  occupied,
  stage,
  locks,
  pads,
  newState,
  hydrate,
  doorstep,
  parcel,
  kitty
} from './world.js'
import { route } from './path.js'
import { drawIsland, drawInterior, drawEffects, camera } from './render.js'
import { prop } from './props.js'
import { drawRoom, roomBounds, roomSpots } from './room.js'
import { drawActor } from './actors.js'
import { heart } from './art.js'
import { objectives, namesOf, titleOf, letters, questions, decorNames } from './story.js'
import { installHud, updateHud } from './hud.js'
import { openDuet } from './duet.js'
import { openMosaic } from './mosaic.js'
import { openRoof } from './roof.js'
import { lobby } from './lobby.js'
import { together } from './together.js'
import { openCard } from './postcard.js'

const controls = [
  ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE'],
  ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'Enter']
]
const movementKeys = controls.flatMap((a) => a.slice(0, 4))
const confetti = ['#ffda44', '#fff2ae', '#f25156', '#65daff', '#f696c9', '#83e767']
const music = (s) => (s.step < 3 ? 'day' : s.step < 5 ? 'dusk' : s.step === 5 || s.night ? 'night' : 'day')
const insetCam = { x: 0, y: 0, w: 640, h: 400, sx: 1, sy: 1 }

export function enter({ heroes, progress, quit, save, channel = null }) {
  const s = progress ? hydrate(progress, heroes) : newState(heroes)
  const ctx = canvas.getContext('2d')
  const fx = {
    still: motion.matches,
    paths: [[], []],
    walk: [false, false],
    pose: [null, null],
    t: 0,
    particles: [],
    catUntil: 0,
    fireUntil: 0,
    hugUntil: 0
  }
  const keys = new Set(),
    controller = new AbortController(),
    { signal } = controller
  const plan = [null, null]
  const write = makeWriter()
  let cam,
    dirty = false,
    sinceSaved = 0,
    soundDelay = 0,
    lastHud = '',
    saving = 'saved',
    wasInGarden = false
  let autoOpen = true,
    pendingHug = false,
    ending = 0,
    question = 0,
    toastOnce = false,
    lastTravel = -1
  let pathsActive = false,
    elapsed = 0,
    queued = null
  let net = null,
    receiving = false,
    guestLeft = false,
    guestPaused = false,
    guestFinale = false
  let releaseRemoteAt = 0,
    heldSince = 0,
    mask = -1
  const busy = () => popup.open || !!queued || !!ending
  const timers = new Set()
  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id)
      if (!signal.aborted) fn()
    }, ms)
    timers.add(id)
    return id
  }
  const setPose = (i, kind, duration = 1) => {
    fx.pose[i] = { kind, end: fx.t + duration }
  }
  function commit() {
    if (signal.aborted || net?.guest || guestLeft) return
    saving = write(s)
    save(s, saving)
    dirty = false
    sinceSaved = 0
    if (saving !== 'saved' && !toastOnce) {
      toastOnce = true
      toast(saveNote(), 6000)
    }
  }
  function refresh(force = false) {
    const inGarden = s.step === 2 && s.heroes.every((h) => ground(h.x, h.y) === 2)
    if (inGarden !== wasInGarden && s.step === 2 && !popup.open) {
      toast(
        inGarden
          ? tr(
              'Sweep your thread over the fireflies. Tap one to walk to it.',
              'Проведите нитью по светлячкам. Нажмите на огонёк, чтобы к нему подойти.'
            )
          : objectives(s)[1],
        4700
      )
    }
    wasInGarden = inGarden
    const marker = [s.step, s.inside, s.selected, s.flies.length, ...objectives(s)].join('|')
    if (force || marker !== lastHud) {
      lastHud = marker
      updateHud(s)
    }
  }
  function setFocus(i) {
    if ((net && net.seat !== i) || i === s.selected) return
    s.selected = i
    dirty = true
    refresh()
  }
  function resize() {
    cam = camera(innerWidth, innerHeight, s)
    canvas.width = cam.w
    canvas.height = cam.h
    ctx.imageSmoothingEnabled = false
    render(0)
  }
  function render(dt) {
    fx.still = motion.matches
    cam = camera(innerWidth, innerHeight, s, cam, motion.matches ? 0 : dt)
    if (canvas.width !== cam.w || canvas.height !== cam.h) {
      canvas.width = cam.w
      canvas.height = cam.h
      ctx.imageSmoothingEnabled = false
    }
    ctx.setTransform(1, 0, 0, 1, -cam.x, -cam.y)
    const scene = s.inside ? drawInterior : drawIsland
    scene(ctx, s, fx, cam)
    drawEffects(ctx, s, fx, cam)
  }
  function stop(i) {
    plan[i] = null
    fx.paths[i] = []
    fx.walk[i] = false
  }
  function stopAll() {
    keys.clear()
    sendKeys()
    stop(0)
    stop(1)
    pendingHug = false
  }
  function dispose() {
    document.body.removeAttribute('data-side')
    document.body.classList.remove('other-paused')
    commit()
    controller.abort()
    net?.close()
    for (const id of timers) clearTimeout(id)
    if (popup.open) hideModal()
    stopAll()
    ctx.resetTransform()
    toast('')
  }
  function party(p, n = 26, rocket = false) {
    if (motion.matches) return
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2,
        v = 16 + Math.random() * (rocket ? 64 : 42)
      fx.particles.push({
        x: p.x,
        y: p.y - 15,
        start: fx.t + Math.random() * 0.11,
        ttl: 0.4 + Math.random() * 0.65,
        vx: v * Math.cos(a),
        vy: v * Math.sin(a) - (rocket ? 0 : 45),
        g: rocket ? 26 : 78,
        type: i % 3 ? 'square' : 'spark',
        color: confetti[i % confetti.length]
      })
    }
  }
  function goStep(step) {
    const p = step === 2 ? pads : step === 4 ? stage : step === 6 ? locks : null
    if (p) s.heroes.forEach((h, i) => Object.assign(h, p[i]))
    stopAll()
    s.step = step
    autoOpen = true
    toast('')
    audio.scene(music(s))
    audio.play(step === 1 ? 'page' : 'success')
    fx.buildStart = fx.t
    if (step > 2) party(doorstep, 38)
    for (let i = 0; i < 2; i++) {
      s.heroes[i].dir = 'down'
      setPose(i, 'cheer')
      party(s.heroes[i], 14)
    }
    commit()
    installHud(s)
    refresh(true)
    render(0)
  }
  function page(index, shared = true) {
    if (net && !net.guest && shared) {
      net.sync(true)
      net.transmit({ t: 'page', id: index })
    }
    stopAll()
    toast('')
    const [title, first, last] = letters(s)[index]
    const finish = index === 5
    const button = finish ? tr('Keep a postcard', 'Забрать открытку') : tr('Continue', 'Дальше')
    const inner =
      '<canvas class="story-image" width="192" height="74" aria-hidden="true"></canvas><p>' +
      safe(first) +
      '</p><p>' +
      safe(last) +
      '</p><div class="buttons">' +
      btn('continue', button + icon(finish ? 'camera' : 'right'), 'primary') +
      '</div>'
    showModal(
      title,
      inner,
      () => {
        hideModal()
        audio.play('page')
        if (finish) {
          postcard()
          return
        }
        if (index === 0 && s.step === 0 && !net?.guest) goStep(1)
        if (s.step < 6 && !(net?.guest && index === 0 && s.step === 0)) toast(objectives(s)[1], 5400)
      },
      { cls: 'letter', closable: false }
    )
    const c = popup.querySelector('canvas').getContext('2d')
    if (index === 0) {
      prop(c, 'parcel', 71, 62, { lit: true, scale: 1.6 })
      prop(c, 'cat', 124, 60, { scale: 1.7 })
    } else if (index === 1) {
      prop(c, 'sakura', 63, 66)
      prop(c, 'cat', 111, 62, { scale: 1.25, lit: true, time: 0.36 })
      heart(c, 140, 24)
    } else if (index === 2) {
      prop(c, 'lighthouse', 102, 71, { scale: 0.61 })
      prop(c, 'boat', 57, 69, { scale: 0.72 })
    } else if (index === 3 || index === 4)
      prop(c, 'cottage', 96, 67, { level: index === 3 ? 1 : 3, variant: s.variant, scale: 0.68 })
    else {
      drawActor(c, s.heroes[0].id, 65, 68, { scale: 1.8, pose: 'wave' })
      drawActor(c, s.heroes[1].id, 124, 68, { scale: 1.8, pose: 'wave', flip: true })
      heart(c, 96, 21)
    }
  }
  function advance(to) {
    if (to === 1) {
      page(0)
      return
    }
    goStep(to)
    if (to === 6) {
      s.night = true
      audio.scene('finale')
      ending = motion.matches ? 0.1 : 3.7
      for (const p of s.heroes) p.dir = 'down'
      setPose(0, 'cheer', 4)
      setPose(1, 'cheer', 4)
      commit()
      return
    }
    queued = { at: fx.t + 0.72, run: () => page(to - 1) }
  }
  function saveNote() {
    if (net?.guest) return tr('The host saves the island', 'Остров сохраняется у первого игрока')
    if (saving === 'changed')
      return tr(
        'A different tab has a newer save. This tab won’t overwrite it.',
        'В другой вкладке более свежее сохранение. Здесь игра продолжится без записи.'
      )
    return saving === 'saved'
      ? tr('Saved in this browser', 'Сохранено в этом браузере')
      : tr('No storage available. Keep this tab open.', 'Нет доступа к памяти. Не закрывайте вкладку.')
  }
  function pause() {
    if (popup.open || ending || queued) return
    keys.clear()
    commit()
    toast('')
    audio.play('click')
    const options = [
      btn('resume', icon('play') + tr('Resume', 'Продолжить'), 'primary'),
      btn('help', icon('help') + tr('Controls', 'Управление')),
      btn('locale', icon('globe') + tr('Русский', 'English')),
      btn(
        'sound',
        icon(muted ? 'mute' : 'sound') +
          tr(muted ? 'Sound off' : 'Sound on', muted ? 'Звук выкл.' : 'Звук вкл.')
      ),
      btn('exit', icon('back') + tr('Title screen', 'В меню'))
    ]
    if (!net) options.push(btn('invite', icon('globe') + tr('Invite', 'Пригласить')))
    else options.push(btn('leave', icon('globe') + tr('Disconnect', 'Отключиться')))
    if (s.step === 6 && !net?.guest) {
      options.push(
        btn('day', icon('sun') + (!s.night ? tr('Night', 'Ночь') : tr('Day', 'День'))),
        btn('photo', icon('camera') + tr('Postcard', 'Открытка'))
      )
    }
    showModal(
      tr('Pause', 'Пауза'),
      '<p>' +
        safe(titleOf(s)) +
        '</p><div class="buttons">' +
        options.join('') +
        '</div><p class="savenote">' +
        saveNote() +
        '</p>',
      (a) => {
        hideModal()
        if (a === 'exit') {
          commit()
          quit()
          return
        }
        if (a === 'invite') {
          lobby({
            continuing: true,
            heroes: s.heroes.map(({ id, name }) => ({ id, name })),
            start: attach,
            cancel: pause
          })
          return
        }
        if (a === 'leave') {
          const remote = net?.guest
          net?.close()
          net = null
          if (remote) {
            guestLeft = true
            quit()
            return
          }
          disconnected()
          return
        }
        if (a === 'locale') {
          switchLang()
          installHud(s)
          refresh(true)
          pause()
        }
        if (a === 'help') help(pause)
        if (a === 'sound') {
          toggleSound()
          installHud(s)
          pause()
        }
        if (a === 'day') {
          s.night = !s.night
          audio.scene(music(s))
          commit()
          render(0)
        }
        if (a === 'photo') postcard()
      },
      { cls: 'pause-menu' }
    )
  }
  function objective() {
    keys.clear()
    const [title, instruction] = objectives(s)
    const actions =
      btn('ok', tr('Got it', 'Понятно'), 'primary') +
      (s.step && !s.inside ? btn('note', tr('Read the letter', 'Прочесть письмо')) : '')
    showModal(title, '<p>' + safe(instruction) + '</p><div class="buttons">' + actions + '</div>', (a) => {
      hideModal()
      if (a === 'note') page(Math.min(5, s.step - 1), false)
    })
  }
  function postcard() {
    keys.clear()
    audio.scene('finale')
    openCard(s, () => {
      audio.scene(music(s))
      if (!s.inside) toast(tr('Tap the front door to go inside.', 'Нажмите на дверь, чтобы зайти в дом.'), 3600)
    })
  }
  function ask(index = question) {
    stopAll()
    if (net && !net.guest) net.transmit({ t: 'question', id: index % questions().length })
    question = index % questions().length
    showModal(
      tr('Just the two of you', 'Вопрос на двоих'),
      '<p>' +
        safe(questions()[question]) +
        '</p><div class="buttons">' +
        btn('more', tr('One more', 'Ещё вопрос')) +
        btn('ok', tr('Back to the island', 'На остров'), 'primary') +
        '</div>',
      (a) => {
        if (a === 'more') {
          audio.play('page')
          if (net?.guest) net.transmit({ t: 'more', id: question })
          else ask(question + 1)
        } else {
          hideModal()
          finishQuestion()
        }
      },
      { cls: 'question-pair', onClose: finishQuestion }
    )
  }
  function finishQuestion() {
    if (!net?.guest) net?.transmit({ t: 'endQuestion' })
  }
  function decor() {
    keys.clear()
    showModal(
      tr('Our little place', 'Наш домик'),
      '<canvas id="deco" width="288" height="212"></canvas><div class="decor-options">' +
        decorNames()
          .map((group, i) => btn('item' + i, group[s.decor[i]] + icon('swap')))
          .join('') +
        '</div><div class="buttons">' +
        btn('ok', tr('Done', 'Готово'), 'primary') +
        '</div>',
      (a) => {
        if (a === 'ok') hideModal()
        else {
          const i = Number(a.slice(-1))
          cycle(i)
          decor()
          popup.querySelector('[data-act=' + a + ']')?.focus()
        }
      }
    )
    drawRoom($('#deco').getContext('2d'), {
      time: fx.t,
      variant: s.variant,
      decor: s.decor,
      night: s.night,
      mosaic: s.mosaic
    })
  }
  function cycle(i) {
    if (net?.guest) {
      net.transmit({ t: 'decor', id: i })
      return
    }
    s.decor[i] = (s.decor[i] + 1) % 3
    audio.play('snap')
    party(roomSpots[i], 10)
    commit()
  }
  function travel(inside) {
    if (fx.t - lastTravel < 0.38) return
    lastTravel = fx.t
    stopAll()
    s.inside = inside
    s.heroes.forEach((h, i) => {
      Object.assign(h, inside ? point(i ? 162 : 126, 165) : point(i ? 340 : 300, 183), { dir: 'down' })
      fx.pose[i] = null
    })
    audio.play('page')
    installHud(s)
    resize()
    commit()
    toast(
      inside
        ? tr('Tap the picture to build a mosaic.', 'Нажмите на картину, чтобы собрать мозаику.')
        : tr('The island is yours to explore.', 'Теперь можно прогуляться по острову.'),
      3200
    )
  }
  function map() {
    if (s.inside) return decor()
    keys.clear()
    showModal(
      tr('Island map', 'Карта острова'),
      '<canvas tabindex="0" id="mini-map" width="640" height="400" aria-label="' +
        tr('Tap a destination', 'Выберите точку') +
        '"></canvas><p>' +
        safe(objectives(s)[1]) +
        '</p><div class="buttons">' +
        btn('back', tr('Back', 'Назад')) +
        btn('forward', tr('To the goal', 'К цели'), 'primary') +
        '</div>',
      (a) => {
        hideModal()
        if (a === 'forward') nextPoint()
      },
      { cls: 'map-dialog' }
    )
    const mapCanvas = $('#mini-map')
    drawIsland(mapCanvas.getContext('2d'), s, fx, insetCam)
    mapCanvas.addEventListener('click', (e) => {
      const r = mapCanvas.getBoundingClientRect()
      const p = point(((e.clientX - r.left) / r.width) * 640, ((e.clientY - r.top) / r.height) * 400)
      hideModal()
      tap(p)
    })
  }
  function minigame(kind, id) {
    if (net?.guest && popup.open) hideModal()
    stopAll()
    toast('')
    autoOpen = false
    if (kind === 'mosaic') {
      const launch = (peer) =>
        openMosaic({
          value: s.mosaic,
          peer,
          onChange: (value) => {
            s.mosaic = value
            dirty = true
            if (!net?.guest && sinceSaved > 0.25) commit()
          },
          onClose: () => {
            if (!net?.guest) {
              commit()
              net?.sync(true)
            }
            net?.done(true)
            render(0)
          }
        })
      if (net) net.miniature(kind, launch, id)
      else launch(null)
      return
    }
    const open = kind === 'duet' ? openDuet : openRoof
    const play = (peer) =>
      open({
        names: namesOf(s),
        peer,
        onWin: (result) => {
          net?.done()
          if (net?.guest) return
          if (kind === 'duet') {
            s.notes = result
            advance(4)
          } else {
            s.variant = result
            advance(5)
          }
        },
        onClose: () => {
          net?.done(true)
          autoOpen = false
          refresh(true)
        }
      })
    if (net) net.miniature(kind, play, id)
    else play(null)
  }
  const duet = () => minigame('duet')
  const roof = () => minigame('roof')
  function cuddle() {
    stopAll()
    const [a, b] = s.heroes,
      first = a.x <= b.x
    a.dir = first ? 'right' : 'left'
    b.dir = first ? 'left' : 'right'
    setPose(0, 'hug', 1.45)
    setPose(1, 'hug', 1.45)
    fx.hugUntil = fx.t + 1.45
    s.cuddles++
    audio.play('heart')
    party(point((a.x + b.x) / 2, (a.y + b.y) / 2 - 16), 12)
    commit()
  }
  function hug(i = s.selected) {
    const p = s.heroes[i],
      other = s.heroes[1 - i]
    if (distance(p, other) < 28) return cuddle()
    const left = p.x < other.x
    moveTo(i, point(other.x + (left ? -16 : 16), other.y))
    pendingHug = true
  }
  let pianoPlaysUntil = 0
  function piano() {
    if (fx.t < pianoPlaysUntil || !s.notes.length) return
    if (net && !net.guest) net.transmit({ t: 'piano' })
    pianoPlaysUntil = fx.t + 1.4
    s.notes.forEach((n, j) =>
      later(() => {
        audio.play('note', n)
        party(point(238 + 4 * n, 111), 4)
      }, j * 380)
    )
    toast(tr('Your lighthouse duet', 'Ваша мелодия с маяка'), 1700)
  }
  function salute() {
    if (popup.open && popup.classList.contains('chest')) hideModal()
    if (!net?.guest) net?.transmit({ t: 'salute' })
    for (let j = 0; j < 6; j++)
      later(() => {
        const center = cam.cx
        party(
          point(
            center + (Math.random() - 0.5) * Math.min(cam.w * 0.72, 235),
            cam.cy + Math.random() * 80 - 115
          ),
          60,
          true
        )
        audio.play('firework')
      }, j * 450)
  }
  function openChest() {
    if (!net?.guest) net?.transmit({ t: 'chest' })
    stopAll()
    showModal(
      tr('A sky full of sparks', 'Карманный салют'),
      '<p>' +
        tr(
          'The three shells fit the lock. You can come back here for fireworks any evening.',
          'Три ракушки подошли к замку. Теперь здесь можно запускать салют хоть каждый вечер.'
        ) +
        '</p><div class="buttons">' +
        btn('yes', tr('Light it up', 'Запустить'), 'primary') +
        '</div>',
      () => {
        if (net?.guest) net.transmit({ t: 'light' })
        else salute()
      },
      { cls: 'chest', closable: false }
    )
  }
  function extra(p, i) {
    switch (p.kind) {
      case 'shell':
        if (s.shells.includes(p.i)) return
        s.shells.push(p.i)
        audio.play('pickup')
        party(p)
        commit()
        toast(tr('Shell ', 'Ракушка ') + s.shells.length + ' / 3')
        ask(p.i)
        break
      case 'cat':
        s.foundCat = true
        fx.catUntil = fx.t + 1.3
        audio.play('meow')
        setPose(i, 'wave')
        party(p, 8)
        toast(tr('Miso purrs. One more breakfast?', 'Мисо замурлыкал. Ещё один завтрак?'))
        commit()
        break
      case 'bench':
      case 'fire':
        setPose(i, 'sit', 12)
        fx.fireUntil = fx.t + 12
        audio.play('heart')
        ask(question + 1)
        break
      case 'chest':
        if (s.shells.length < 3)
          toast(tr('Find the pink shells', 'Найдите розовые ракушки') + ' · ' + s.shells.length + ' / 3')
        else openChest()
        break
      case 'post':
      case 'parcel':
        page(Math.max(0, s.step - 1))
        break
      case 'decor':
        cycle(p.i)
        break
      case 'outside':
        travel(false)
        break
    }
  }
  function resolve(p, i) {
    if (popup.open || queued || ending || !p) return
    if (s.step === 0 && p.kind === 'parcel') return advance(1)
    if (s.step === 3 && p.kind === 'music' && occupied(stage, s.heroes).every(Boolean)) return duet()
    if (s.step === 4 && p.kind === 'build') return roof()
    if (s.step === 6 && p.kind === 'inside') return travel(true)
    if (['plate', 'door', 'garden', 'music', 'fly'].includes(p.kind)) return
    extra(p, i)
  }
  function insideTargets() {
    return [
      ...roomSpots.map((p, i) => ({ ...p, kind: 'decor', i })),
      { x: 150, y: 125, kind: 'cat' },
      { x: 144, y: 184, kind: 'outside' }
    ]
  }
  function use(i) {
    const h = s.heroes[i]
    setFocus(i)
    const list = s.inside ? insideTargets() : affordances(s, fx.still ? 0 : fx.t)
    const p = list
      .filter((p) => p.owner === undefined || p.owner === i)
      .filter((p) => !['plate', 'door', 'garden', 'fly'].includes(p.kind))
      .sort((a, b) => distance(h, a) - distance(h, b))[0]
    if (p && distance(h, p) < (s.inside ? 24 : 33)) return resolve(p, i)
    if (distance(h, s.heroes[1 - i]) < 32) return cuddle()
    setPose(i, 'wave')
    audio.play('click')
    toast(objectives(s)[1], 3700)
  }
  function moveTo(i, p, target = null) {
    pendingHug = false
    setFocus(i)
    const h = s.heroes[i]
    const path = s.inside
      ? [point(clamp(p.x, roomBounds.left, roomBounds.right), clamp(p.y, roomBounds.top, roomBounds.bottom))]
      : route(h, p, s.step)
    if (target && distance(path.at(-1) || h, p) > 26) {
      audio.play('error')
      toast(objectives(s)[1], 3400)
      return
    }
    plan[i] = target
    fx.paths[i] = path
    fx.pose[i] = null
    if (!path.length) {
      stop(i)
      if (target && distance(h, p) < 25) resolve(target, i)
    }
  }
  function lead(p, actor = s.selected) {
    if (net && p.owner !== undefined && p.owner !== actor) {
      if (!receiving) toast(tr('Your partner stands here.', 'Здесь место второго игрока.'))
      return
    }
    const i = p.owner ?? actor
    if (['plate', 'garden', 'music', 'door'].includes(p.kind)) return moveTo(i, p, p)
    if (p.kind === 'fly') {
      // A firefly floats above its ground shadow.
      const other = s.heroes[1 - i]
      const dx = p.x - other.x,
        dy = p.y - other.y,
        d = Math.max(1, Math.hypot(dx, dy))
      return moveTo(i, point(p.x + (dx * 12) / d, p.y + (dy * 12) / d), p)
    }
    const offset =
      { cat: 14, parcel: 15, build: 5, inside: 5, fire: 13, post: 13, bench: 9, chest: 14 }[p.kind] || 0
    if (distance(s.heroes[i], p) < 20) return resolve(p, i)
    moveTo(i, point(p.x, p.y + offset), p)
  }
  function nextPoint(actor = s.selected) {
    if (!s.inside && s.step === 2 && s.heroes.every((h) => ground(h.x, h.y) === 2)) return objective()
    if (net?.guest) {
      if (!guestPaused) net.transmit({ t: 'action', action: 'go' })
      return
    }
    if (s.inside) return travel(false)
    if (s.step === 3 && occupied(stage, s.heroes).every(Boolean)) return duet()
    const targets = activePoints(s, fx.t).filter(
      (p) => p.owner === undefined || distance(s.heroes[p.owner], p) > 15
    )
    if (net) {
      const own = targets.find((p) => p.owner === undefined || p.owner === actor)
      if (own) lead(own, actor)
      else if (!receiving)
        toast(tr('Stay here and wait for your partner.', 'Оставайтесь на месте, пока партнёр идёт.'), 2400)
      return
    }
    if (!targets.length) return
    const target =
      targets.find((p) => p.owner === s.selected && !fx.paths[s.selected].length) ||
      targets.find((p) => p.owner != null && !fx.paths[p.owner].length) ||
      targets[0]
    audio.play('click')
    lead(target)
  }
  function tap(pos, actor = s.selected) {
    if (popup.open || queued || ending) return
    if (net?.guest) {
      if (!guestPaused) net.transmit({ t: 'tap', x: pos.x, y: pos.y })
      return
    }
    const dx = (p, dy = 0) => Math.hypot(pos.x - p.x, pos.y - p.y + dy)
    if (s.inside) {
      if (pos.x >= 120 && pos.x <= 168 && pos.y >= 28 && pos.y <= 64) return minigame('mosaic')
      if (s.decor[1] === 0 && pos.x > 228 && pos.x < 276 && pos.y >= 82 && pos.y <= 143) return piano()
      if (pos.y > 182 && Math.abs(pos.x - 144) < 38) return travel(false)
      if (pos.x < 86 || pos.x > 202 || pos.y < 93) {
        const i = pos.y < 76 ? 2 : pos.x < 144 ? 0 : 1
        if (pos.x >= 0 && pos.x <= 288 && pos.y >= 0 && pos.y < 200) {
          cycle(i)
          render(0)
          if (i === 1 && s.decor[1] === 0) piano()
        }
        return
      }
    }
    const nearest = s.heroes
      .map((h, i) => ({ i, d: Math.min(dx(h, 16), dx(h, 38)) }))
      .sort((a, b) => a.d - b.d)[0]
    if (nearest.d <= 13) {
      const i = nearest.i
      setFocus(i)
      setPose(i, 'wave', 0.8)
      audio.play('change')
      return
    }
    if (!s.inside && [4, 6].includes(s.step) && Math.abs(pos.x - 320) < 53 && pos.y > 54 && pos.y < 168)
      return lead(activePoints(s)[0], actor)
    if (!s.inside && s.step === 0 && dx(parcel, 28) < 29) return lead(activePoints(s)[0], actor)
    if (!s.inside && s.step === 3 && Math.abs(pos.x - 548) < 42 && pos.y > 36 && pos.y <= 185)
      return nextPoint(actor)
    const targets = s.inside ? insideTargets() : affordances(s, fx.still ? 0 : fx.t)
    const hits = targets
      .map((p) => {
        const d = { cat: 11, parcel: 11, bench: 6, shell: 5, post: 11, fire: 8, chest: 9, fly: 10 }[p.kind] || 0
        return { p, d: Math.min(dx(p, d), dx(p, 0), p.owner == null ? Infinity : dx(p, 20)) }
      })
      .sort((a, b) => a.d - b.d)
    const { p, d } = hits[0]
    if (d <= (p.owner === undefined ? 15 : 18)) {
      if (p.kind === 'decor') {
        cycle(p.i)
        render(0)
        return
      }
      lead(p, actor)
      return
    }
    moveTo(actor, pos)
  }
  function action(a) {
    if (popup.open || queued || ending) return
    if (a === 'pause') pause()
    if (a === 'map') map()
    if (a === 'goal') objective()
    if (a === 'picture') postcard()
    if (a === 'mosaic' && s.inside) {
      if (net?.guest) net.transmit({ t: 'action', action: 'mosaic' })
      else minigame('mosaic')
    }
    if (a === 'go') nextPoint()
    if (a === 'hug' && !guestPaused) {
      if (net?.guest) net.transmit({ t: 'action', action: 'hug' })
      else hug()
    }
    if (a.startsWith('seat')) {
      const i = Number(a.at(-1))
      if (net && i !== net.seat) {
        toast(tr('Your partner controls this hero.', 'Этим героем управляет партнёр.'))
        return
      }
      setFocus(i)
      setPose(i, 'wave', 0.55)
      audio.play('change')
    }
  }
  function walk(i, dt) {
    const p = s.heroes[i],
      arrows = controls[i]
    const horizontal = Number(keys.has(arrows[3])) - Number(keys.has(arrows[1]))
    const vertical = Number(keys.has(arrows[2])) - Number(keys.has(arrows[0]))
    let dx = horizontal,
      dy = vertical
    const manual = dx || dy
    if (manual) {
      stop(i)
      pendingHug = false
      fx.pose[i] = null
    } else if (fx.paths[i].length) {
      const next = fx.paths[i][0]
      dx = next.x - p.x
      dy = next.y - p.y
    }
    const len = Math.hypot(dx, dy),
      speed = dt * (s.inside ? 64 : 93)
    fx.walk[i] = false
    if (!manual && fx.paths[i].length && len <= speed + 0.01) {
      p.x = fx.paths[i][0].x
      p.y = fx.paths[i][0].y
      fx.paths[i].shift()
      dirty = true
      if (!fx.paths[i].length) {
        const target = plan[i]
        plan[i] = null
        if (pendingHug && distance(p, s.heroes[1 - i]) <= 32) return cuddle()
        if (target && distance(p, target) <= 31) resolve(target, i)
      }
      return
    }
    if (!len || !speed) return
    dx = (dx * speed) / len
    dy = (dy * speed) / len
    const x = p.x + dx,
      y = p.y + dy,
      ox = p.x,
      oy = p.y
    if (s.inside) {
      p.x = clamp(x, roomBounds.left, roomBounds.right)
      p.y = clamp(y, roomBounds.top, roomBounds.bottom)
    } else if (legal(x, y, s.step)) {
      p.x = x
      p.y = y
    } else {
      if (legal(x, p.y, s.step)) p.x = x
      if (legal(p.x, y, s.step)) p.y = y
    }
    fx.walk[i] = p.x !== ox || p.y !== oy
    if (!manual && !fx.walk[i]) stop(i)
    p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'
    if (fx.walk[i]) dirty = true
  }
  function progression() {
    if (s.inside) return
    if (s.step === 1 || s.step === 3 || s.step === 5) {
      const locations = s.step === 1 ? pads : s.step === 3 ? stage : locks
      const matched = occupied(locations, s.heroes)
      for (let i = 0; i < 2; i++)
        if (matched[i] && !fx.paths[i].length) {
          const key = s.step + '-' + i
          if (fx.lastKey !== key) {
            if (!matched[1 - i]) audio.play('snap')
            fx.lastKey = key
          }
        }
      if (matched.every(Boolean)) {
        if (s.step === 1) return advance(2)
        if (s.step === 5) return advance(6)
        if (autoOpen) return duet()
      } else if (s.step === 3) autoOpen = true
    }
    if (s.step === 2 && s.heroes.every((h) => ground(h.x, h.y) === 2)) {
      for (let i = 0; i < 3; i++)
        if (!s.flies.includes(i)) {
          const p = firefly(i, fx.still ? 0 : fx.t)
          if (!onString(p, ...s.heroes)) continue
          s.flies.push(i)
          audio.play('pickup')
          party(p, 18)
          dirty = true
          if (s.flies.length === 3) return advance(3)
          commit()
        }
    }
  }
  function tick(dt) {
    if (net) {
      net.tick(dt)
      if (net.guest) {
        if (mask > 0 && (heldSince += dt) > 0.36) sendKeys(true)
        if (guestFinale && !motion.matches && Math.floor(fx.t * 3) !== Math.floor((fx.t - dt) * 3))
          party(point(210 + Math.random() * 225, 55 + Math.random() * 86), 38, true)
        fx.particles = fx.particles.filter((p) => fx.t < p.start + p.ttl)
        if (!popup.open) {
          refresh()
          render(dt)
        }
        return
      }
      if (releaseRemoteAt && performance.now() > releaseRemoteAt) remoteKeys(0)
    }
    if (popup.open || document.hidden) return
    elapsed += dt
    if (elapsed < 1 / 61) return
    dt = Math.min(elapsed, 0.065)
    elapsed = 0
    fx.t += dt
    soundDelay -= dt
    sinceSaved += dt
    fx.particles = fx.particles.filter((p) => fx.t < p.start + p.ttl)
    if (ending) {
      const old = ending
      ending -= dt
      if (Math.floor(old * 2.8) !== Math.floor(ending * 2.8) && !motion.matches) {
        party(point(220 + Math.random() * 200, 65 + Math.random() * 90), 42, true)
        audio.play('firework')
      }
      if (ending <= 0) {
        ending = 0
        page(5)
      }
    } else if (queued) {
      if (fx.t >= queued.at) {
        const run = queued.run
        queued = null
        run()
      }
    } else {
      walk(0, dt)
      if (!popup.open && !queued) walk(1, dt)
      if (!popup.open && !queued) progression()
      if (fx.walk.some(Boolean) && soundDelay <= 0) {
        audio.play('step')
        soundDelay = 0.26
      }
      const moving = fx.walk.some(Boolean) || fx.paths.some((p) => p.length)
      if (dirty && (sinceSaved > 0.65 || (pathsActive && !moving))) commit()
      pathsActive = moving
    }
    refresh()
    render(dt)
  }
  function keyboard(e) {
    if (e.ctrlKey || e.altKey || e.metaKey || popup.open || queued || ending) return
    const k = e.code === 'NumpadEnter' ? 'Enter' : e.code
    const onButton = e.target.closest('button,a')
    if (k === 'Escape' || k === 'KeyP') {
      e.preventDefault()
      pause()
      return
    }
    if (k === 'KeyM') {
      e.preventDefault()
      map()
      return
    }
    if (onButton && (k === 'Space' || k === 'Enter') && onButton.matches(':focus-visible')) return
    if (k === 'KeyB' && s.inside) {
      e.preventDefault()
      if (!e.repeat) action('mosaic')
      return
    }
    if (k === 'KeyH') {
      e.preventDefault()
      if (!e.repeat) action('hug')
      return
    }
    if (k === 'Space') {
      e.preventDefault()
      if (!e.repeat) nextPoint()
      return
    }
    if (k === 'Digit1' || k === 'Digit2') {
      e.preventDefault()
      setFocus(k === 'Digit1' ? 0 : 1)
      return
    }
    const layout = controls.findIndex((m) => m.includes(k))
    if (layout < 0) return
    const i = net?.seat ?? layout
    e.preventDefault()
    if (e.repeat) return
    if (onButton) onButton.blur()
    if (movementKeys.includes(k)) {
      keys.add(net ? controls[i][controls[layout].indexOf(k)] : k)
      setFocus(i)
      sendKeys()
    } else if (net?.guest) net.transmit({ t: 'action', action: 'use' })
    else use(i)
  }
  function blur() {
    keys.clear()
    sendKeys()
    if (dirty) commit()
  }
  function sendKeys(force = false) {
    if (!net?.guest) return
    const bits = controls[1].slice(0, 4).reduce((m, k, i) => (keys.has(k) ? m | (1 << i) : m), 0)
    if (force || bits !== mask) {
      mask = bits
      heldSince = 0
      net.transmit({ t: 'keys', mask: bits })
    }
  }
  function remoteKeys(bits) {
    releaseRemoteAt = bits ? performance.now() + 1400 : 0
    controls[1].slice(0, 4).forEach((key, i) => {
      if (!busy() && bits & (1 << i)) keys.add(key)
      else keys.delete(key)
    })
  }
  function disconnected() {
    const guest = net?.guest
    net = null
    document.body.removeAttribute('data-side')
    document.body.classList.remove('other-paused')
    guestPaused = false
    stopAll()
    if (guest) {
      guestLeft = true
      showModal(
        tr('Connection closed', 'Связь прервалась'),
        '<p>' +
          tr(
            'Your partner has the island save. They can invite you back from the pause menu.',
            'Остров сохранён у первого игрока. Он может отправить новую ссылку из меню паузы.'
          ) +
          '</p><div class="buttons">' +
          btn('exit', tr('Title screen', 'В меню'), 'primary') +
          '</div>',
        () => {
          hideModal()
          quit()
        },
        { closable: false }
      )
    } else {
      autoOpen = false
      if (popup.open && popup.classList.contains('pause-menu')) {
        hideModal()
        pause()
      }
      toast(
        tr(
          'Partner left. Both heroes are yours. Invite again from Pause.',
          'Партнёр отключился. Управляйте обоими героями или пригласите снова через паузу.'
        ),
        6000
      )
      installHud(s)
      refresh(true)
      commit()
    }
  }
  function attach(link) {
    if (signal.aborted) {
      link.close()
      return
    }
    stopAll()
    s.selected = link.seat
    document.body.dataset.side = String(s.selected)
    net = together(link, s, fx, {
      busy,
      held: () => popup.open || !!queued,
      finale: () => ending > 0,
      leave: disconnected,
      keys: remoteKeys,
      tap: (pos) => {
        receiving = true
        try {
          tap(pos, 1)
        } finally {
          receiving = false
        }
      },
      action: (a) => {
        receiving = true
        try {
          if (a === 'use') use(1)
          if (a === 'mosaic' && s.inside) minigame('mosaic')
          if (a === 'go' && !(s.step === 2 && s.heroes.every((h) => ground(h.x, h.y) === 2))) nextPoint(1)
          if (a === 'hug') hug(1)
        } finally {
          receiving = false
        }
      },
      cycle: (i) => {
        cycle(i)
        net?.sync(true)
      },
      snapshot: (changed, finale) => {
        guestFinale = finale
        if (changed) {
          if (popup.open && ($('#deco') || $('#mini-map'))) hideModal()
          installHud(s)
          refresh(true)
          resize()
          audio.scene(music(s))
          audio.play('success')
          toast('')
        }
        if (s.inside && popup.open && $('#deco')) {
          drawRoom($('#deco').getContext('2d'), {
            time: fx.t,
            variant: s.variant,
            decor: s.decor,
            night: s.night,
            mosaic: s.mosaic
          })
          document.querySelectorAll('.decor-options button').forEach((b, i) => {
            b.innerHTML = decorNames()[i][s.decor[i]] + icon('swap')
          })
        }
      },
      open: minigame,
      read: (index) => page(index, false),
      ask,
      piano,
      chest: openChest,
      salute,
      light: () => {
        if (popup.open && popup.classList.contains('chest')) salute()
      },
      more: (id) => {
        if (popup.open && popup.classList.contains('question-pair') && id === question) ask(question + 1)
      },
      finishQuestion: () => {
        if (popup.open && popup.classList.contains('question-pair')) hideModal()
      },
      cancel: () => {
        autoOpen = false
        commit()
        net?.sync(true)
        refresh(true)
      },
      hold: (value) => {
        guestPaused = value
        document.body.classList.toggle('other-paused', value)
        if (value) {
          keys.clear()
          sendKeys()
          toast('')
        }
      }
    })
    installHud(s)
    refresh(true)
    net.sync(true)
    toast(tr('Connected. You are player ', 'Связь есть. Вы игрок ') + (link.seat + 1) + '.', 3600)
  }
  canvas.addEventListener(
    'click',
    (e) => {
      const r = canvas.getBoundingClientRect()
      tap(
        point(
          cam.x + ((e.clientX - r.left) * cam.w) / r.width,
          cam.y + ((e.clientY - r.top) * cam.h) / r.height
        )
      )
    },
    { signal }
  )
  window.addEventListener('keydown', keyboard, { signal })
  window.addEventListener(
    'keyup',
    (e) => {
      const layout = controls.findIndex((c) => c.includes(e.code))
      if (layout === -1) return
      keys.delete(net ? controls[net.seat][controls[layout].indexOf(e.code)] : e.code)
      sendKeys()
    },
    { signal }
  )
  window.addEventListener('blur', blur, { signal })
  window.addEventListener('pagehide', blur, { signal })
  document.addEventListener('visibilitychange', blur, { signal })
  installHud(s)
  audio.scene(music(s))
  if (channel) attach(channel)
  else if (!progress)
    toast(
      touch.matches
        ? tr('Tap the parcel with the red bow.', 'Коснитесь посылки с красным бантом.')
        : tr('Tap the parcel or walk up and press E.', 'Нажмите на посылку или подойдите и нажмите E.'),
      4600
    )
  else toast(objectives(s)[1], 4400)
  commit()
  return { tick, action, resize, dispose }
}
