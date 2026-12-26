import { audio, btn, hideModal, motion, popup, showModal, square, tr } from './ui.js'
import { icon, safe } from './icons.js'
import { prop } from './props.js'

// Each digit identifies one connected socket and its matching brick.
// Two ways of tiling the same stepped roof. The honey roof reverses the first.
const coral = ['..111..', '.22100.', '2244003', '5554333']
const layouts = [
  coral,
  ['..555..', '.11144.', '0012243', '0022333'],
  coral.map((row) => [...row].reverse().join(''))
]
const ink = '#30233c'
const glazes = [
  ['#7e233e', '#c93646', '#f4534b', '#ff8c63', '#ffe693'],
  ['#273665', '#2e68a9', '#348deb', '#67c9fa', '#c6f8ff'],
  ['#98332b', '#d96720', '#ffb322', '#ffdd55', '#fff7b9'],
  ['#155052', '#14786a', '#21b997', '#73ebbb', '#deffb5'],
  ['#432862', '#7041a3', '#a06ae3', '#d6a3fb', '#ffdaf7'],
  ['#802045', '#bb2c5a', '#f66489', '#ff9da6', '#ffe3c4']
]
const colors = [1, 0, 3, 5, 4, 2]
const W = 120,
  H = 88,
  step = 16,
  left = 4,
  top = 5
const positions = (layout) =>
  colors.map((color, id) => {
    const cells = []
    layout.forEach((row, y) =>
      [...row].forEach((value, x) => {
        if (value === String(id)) cells.push([x, y])
      })
    )
    const xs = cells.map(([x]) => x),
      ys = cells.map(([, y]) => y)
    const x = Math.min(...xs),
      y = Math.min(...ys)
    return {
      cells,
      color,
      x,
      y,
      width: Math.max(...xs) - x + 1,
      height: Math.max(...ys) - y + 1
    }
  })

function brush(canvas) {
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  const rect = (c, x, y, w, h) => {
    ctx.fillStyle = c
    ctx.fillRect(x, y, w, h)
  }
  const cut = (c, x, y, w, h) => {
    rect(c, x + 1, y, w - 2, h)
    rect(c, x, y + 1, w, h - 2)
  }
  return { rect, cut }
}

// Each layer joins adjacent squares before the studs are drawn. This keeps
// internal seams off the face of a single brick, including in the small tray.
function drawPiece({ rect, cut }, part, x, y, palette, state = 'solid') {
  const { cells } = part
  const layer = (c, inset, dy) => {
    for (const [i, j] of cells) {
      const u = x + step * i,
        v = y + step * j + dy
      const spans = (a, b) => cells.some(([k, l]) => k === a && l === b)
      const l = spans(i - 1, j) ? 0 : inset,
        r = spans(i + 1, j) ? 0 : inset
      const t = spans(i, j - 1) ? 0 : inset,
        b = spans(i, j + 1) ? 0 : inset
      rect(c, u + l, v + t, step - l - r, step - t - b)
    }
  }
  const empty = state !== 'solid'
  const rim = state === 'hint' ? '#066560' : state === 'focus' ? '#1559af' : ink
  if (empty) {
    layer(rim, 0, 0)
    layer(state === 'empty' ? '#8a5647' : '#fffcef', 1, 0)
    layer(state === 'empty' ? '#fce3a5' : rim, 2, 1)
    layer(state === 'empty' ? '#ddb786' : state === 'hint' ? '#91f2ce' : '#addef9', 3, 0)
  } else {
    layer(ink, 0, 0)
    layer(palette[0], 1, 0)
    layer(palette[3], 1, -1)
    layer(palette[2], 2, -1)
  }
  for (const [i, j] of cells) {
    const u = x + step * i + 8,
      v = y + step * j + 7
    if (empty) {
      cut(state === 'empty' ? '#ffe8b7' : '#fffdeb', u - 4, v - 2, 8, 7)
      cut(state === 'empty' ? '#a1755d' : rim, u - 4, v - 3, 8, 7)
      cut(state === 'empty' ? '#c0946e' : '#76b6c4', u - 3, v - 1, 6, 5)
      if (state === 'hint') {
        cut(ink, u - 5, v - 4, 10, 10)
        rect('#fff9dd', u - 1, v - 3, 2, 5)
        for (let r = 0; r < 3; r++) rect('#fff9dd', u - 3 + r, v + 1 + r, 6 - r * 2, 1)
      }
    } else {
      cut(palette[0], u - 5, v - 3, 10, 9)
      cut(palette[1], u - 4, v - 2, 8, 7)
      cut(palette[3], u - 5, v - 4, 10, 7)
      cut(palette[2], u - 4, v - 3, 8, 5)
      rect(palette[4], u - 3, v - 4, 6, 1)
      rect(palette[4], u - 5, v - 3, 2, 2)
      rect(palette[1], u + 3, v - 1, 1, 2)
    }
  }
}

function drawHouse(pen, variant) {
  const { rect, cut } = pen
  const p = glazes[variant]
  // The chosen trim, a short chimney, flower boxes and the porch are visible
  // before the first brick goes on, so the board is part of the cottage.
  cut(ink, 91, 9, 13, 32)
  rect('#c86d48', 92, 12, 11, 24)
  rect('#ffab68', 93, 14, 6, 19)
  for (let y = 17; y < 34; y += 5) rect('#9a503d', 92, y, 11, 1)
  cut(ink, 89, 8, 17, 6)
  rect('#dc7551', 90, 9, 15, 3)
  rect('#ffcb89', 91, 9, 12, 1)
  for (let row = 0; row < 4; row++) {
    const margin = step * Math.max(2 - row, 0)
    cut(ink, margin, top + step * row - 4, W - 2 * margin, 24)
    cut(p[1], margin + 1, top + step * row - 3, W - 2 * margin - 2, 22)
    rect(p[3], margin + 2, top + step * row - 3, W - 2 * margin - 4, 2)
    rect(p[2], margin + 1, top + step * row - 1, 2, 16)
  }
  cut(ink, 12, 73, 96, 15)
  rect('#efb16b', 13, 74, 94, 13)
  rect('#fff0af', 16, 77, 87, 10)
  for (const x of [16, 45, 72, 101]) rect('#965136', x, 74, 3, 13)
  for (const x of [25, 53, 81]) {
    cut('#713d37', x, 76, 14, 11)
    cut(x === 53 ? '#48ad91' : '#ffcb42', x + 1, 77, 12, 9)
    rect('#fff5a5', x + 2, 78, 4, 5)
    if (x === 53) continue
    rect('#b56139', x + 6, 77, 2, 9)
    rect('#b56139', x + 1, 81, 12, 1)
    rect('#297049', x - 2, 84, 18, 3)
    for (let k = 0; k < 3; k++) cut(k === 1 ? '#ffdb42' : '#fa5f69', x + 5 * k, 83 - (k % 2), 3, 3)
  }
  cut(ink, 0, 69, W, 6)
  rect(p[1], 1, 70, W - 2, 3)
  rect(p[3], 1, 70, W - 2, 1)
  for (let x = 12; x < W; x += step) rect(p[0], x, 70, 1, 3)
}

function preview(canvas, part) {
  const x = (canvas.width - part.width * step) / 2 - part.x * step
  const y = (canvas.height - part.height * step) / 2 - part.y * step
  drawPiece(brush(canvas), part, x, y, glazes[part.color])
}

function slotAt(layout, board, x, y) {
  const r = board.getBoundingClientRect()
  const i = Math.floor((((x - r.left) * W) / r.width - left) / step)
  const j = Math.floor((((y - r.top) * H) / r.height - top) / step)
  const digit = layout[j]?.[i]
  return digit && digit !== '.' ? Number(digit) : -1
}

export function openRoof({ names, onWin, onClose, peer = null }) {
  const players = [0, 1].map((i) => String(names?.[i] || tr('Player ', 'Игрок ') + (i + 1)))
  const paintNames = tr(['Coral', 'Blue', 'Honey'], ['Коралловая', 'Синяя', 'Медовая'])
  const labels = tr(
    ['Blue square', 'Coral T', 'Mint zigzag', 'Pink L', 'Purple corner', 'Yellow bar'],
    [
      'Синий квадрат',
      'Коралловая буква Т',
      'Мятный зигзаг',
      'Розовый уголок',
      'Сиреневый уголок',
      'Жёлтая полоска'
    ]
  )
  const history = []
  const el = (selector) => popup.querySelector(selector)
  const control = (action) => el('[data-act="' + action + '"]')
  const occupied = (id) => history.includes(id)
  const turn = () => (board ? history.length % 2 : 0)
  const mine = () => !peer || peer.seat === turn()
  const host = !peer || peer.seat === 0
  let revision = 0,
    page
  let variant = 0,
    selected = -1,
    target = -1
  let parts, board, tray, drag, listeners, timer
  let hinted = false,
    done = false,
    errors = 0
  let byKey = document.activeElement?.matches('button:focus-visible') ?? false

  function clear() {
    listeners?.abort()
    clearTimeout(timer)
    drag = null
    target = -1
  }

  function finish() {
    if (done) return
    done = true
    clear()
    if (history.length === colors.length) {
      if (popup.open) hideModal()
      onWin?.(variant)
    } else onClose?.()
  }

  function destroy() {
    if (done) return
    done = true
    clear()
    if (popup.open && popup.contains(page)) hideModal()
  }

  // Exactly one seat can commit a change. Undo is a move by that same
  // seat, returning the last brick and the turn together. Hints, highlights
  // and drag positions never cross devices.
  function commit(op, id, remote = false) {
    if (done || !popup.open || !popup.contains(page) || history.length === colors.length) return false
    if (!Number.isInteger(id) || id < 0 || id >= colors.length) return false
    if (remote ? !peer || mine() : !mine()) return false
    if (!board) {
      if (op !== 'paint' || id >= layouts.length) return false
    } else if (op === 'place') {
      if (occupied(id)) return false
    } else if (op === 'undo') {
      if (history.at(-1) !== id) return false
    } else if (op === 'colors') {
      if ((peer && turn() !== 0) || id !== variant) return false
    } else return false

    const packet = { seq: revision++, op, id }
    if (op === 'paint') {
      variant = id
      audio.play('change')
      build()
    } else if (op === 'colors') {
      audio.play('back')
      choose()
    } else if (op === 'undo') {
      history.pop()
      selected = mine() ? id : -1
      target = -1
      hinted = false
      errors = 0
      audio.play('back')
      update()
      if (mine() && (byKey || remote)) control('piece' + id).focus()
    } else install(id, remote)
    if (peer && !remote) peer.send(packet)
    return true
  }

  function receive(packet) {
    if (!peer || !packet || typeof packet !== 'object' || Array.isArray(packet)) return false
    if (!['seq', 'op', 'id'].every((field) => Object.hasOwn(packet, field))) return false
    if (packet.seq !== revision || typeof packet.op !== 'string') return false
    return commit(packet.op, packet.id, true)
  }

  function watch() {
    page = el('.paper')
    listeners = new AbortController()
    const options = { signal: listeners.signal }
    navigation(byKey)
    popup.addEventListener(
      'close',
      () => {
        if (!popup.open) finish()
      },
      options
    )
    popup.addEventListener('pointerdown', () => navigation(false), options)
    popup.addEventListener('click', (e) => navigation(e.detail === 0), { ...options, capture: true })
    popup.addEventListener('keydown', keys, options)
    if (!board) return
    popup.addEventListener('pointerdown', hold, options)
    popup.addEventListener('pointermove', move, options)
    popup.addEventListener('pointerup', release, options)
    popup.addEventListener('pointercancel', stopDragging, options)
    popup.addEventListener('lostpointercapture', stopDragging, options)
    popup.addEventListener('focusin', aim, options)
    popup.addEventListener('pointerover', aim, options)
    popup.addEventListener('pointerleave', () => aimAt(-1), options)
  }

  function navigation(isKey) {
    byKey = isKey
    el('.paper')?.classList.toggle('roof-nav', byKey)
  }

  function choose() {
    clear()
    board = null
    const note = host
      ? ''
      : '<p class="roof-wait" role="status" tabindex="-1"><bdi>' +
        safe(players[0]) +
        '</bdi>' +
        tr(' is choosing a roof color.', ' выбирает цвет крыши.') +
        '</p>'
    const houses = paintNames
      .map(
        (name, i) =>
          '<button type="button" class="roof-house" data-act="paint' +
          i +
          '"' +
          (host ? '' : ' disabled') +
          '>' +
          '<canvas width="120" height="106" aria-hidden="true"></canvas>' +
          '<span class="slab">' +
          name +
          '</span></button>'
      )
      .join('')
    const title = host ? tr('Choose a roof', 'Выберите крышу') : tr('Our house', 'Наш дом')
    showModal(
      title,
      note + '<div class="roof-houses">' + houses + '</div>',
      (action) => {
        if (action.startsWith('paint')) commit('paint', Number(action.at(-1)))
      },
      {
        cls: 'roof roof-pick',
        focus: host ? '[data-act="paint' + variant + '"]' : '.roof-wait',
        onClose: finish
      }
    )
    popup.querySelectorAll('.roof-house canvas').forEach((canvas, i) => {
      prop(canvas.getContext('2d'), 'cottage', 60, 98, { variant: i })
    })
    watch()
  }

  function slotButton(part, id) {
    const [x, y] = part.cells[0]
    const shape = part.cells
      .map(([u, v]) => '<span style="left:' + (u - x) * 100 + '%;top:' + (v - y) * 100 + '%"></span>')
      .join('')
    const label = tr('Space for ', 'Место для детали «') + labels[id] + tr('', '»')
    return (
      '<button type="button" class="roof-slot" data-act="slot' +
      id +
      '" aria-label="' +
      safe(label) +
      '" style="left:' +
      ((left + x * step) * 100) / W +
      '%;top:' +
      ((top + y * step) * 100) / H +
      '%;width:' +
      (step * 100) / W +
      '%;height:' +
      (step * 100) / H +
      '%">' +
      shape +
      '</button>'
    )
  }

  function build() {
    clear()
    parts = positions(layouts[variant])
    const slots = parts
      .map((part, id) => ({ part, id }))
      .sort((a, b) => a.part.y - b.part.y || a.part.x - b.part.x)
      .map(({ part, id }) => slotButton(part, id))
      .join('')
    const bricks = parts
      .map(
        (part, id) =>
          '<button type="button" class="roof-part" data-act="piece' +
          id +
          '" aria-label="' +
          safe(labels[id]) +
          '" aria-pressed="false"><canvas width="52" height="36" aria-hidden="true"></canvas>' +
          icon('check') +
          '</button>'
      )
      .join('')
    const first = colors.findIndex((_, i) => !occupied(i))
    const body =
      (host ? square('colors', 'back', tr('Change the roof color', 'Сменить цвет крыши'), 'roof-back') : '') +
      '<div class="roof-work">' +
      '<div class="roof-turn" aria-live="polite" tabindex="-1"></div>' +
      '<div class="roof-board" role="group" aria-label="' +
      tr('Roof', 'Крыша') +
      '">' +
      '<canvas width="120" height="88" aria-hidden="true"></canvas>' +
      slots +
      '</div>' +
      '<p class="roof-message" role="status"></p>' +
      '<div class="roof-tray" role="group" aria-label="' +
      tr('Bricks', 'Детали') +
      '">' +
      bricks +
      '</div>' +
      '<div class="roof-actions">' +
      btn('undo', icon('back') + tr('Undo', 'Отменить')) +
      btn('hint', icon('sun') + tr('Hint', 'Подсказка')) +
      '</div></div>' +
      '<canvas class="roof-ghost" width="52" height="36" hidden aria-hidden="true"></canvas>'
    showModal(tr('Build the roof', 'Соберите крышу'), body, action, {
      cls: 'roof roof-build',
      focus: mine() ? '[data-act="piece' + first + '"]' : '.roof-turn',
      onClose: finish
    })
    board = el('.roof-board canvas')
    tray = el('.roof-tray')
    tray.querySelectorAll('canvas').forEach((canvas, i) => preview(canvas, parts[i]))
    watch()
    update()
  }

  function paint() {
    const pen = brush(board)
    drawHouse(pen, variant)
    const complete = history.length === parts.length
    parts.forEach((part, i) => {
      const mode = occupied(i)
        ? 'solid'
        : hinted && selected === i
          ? 'hint'
          : i === target && (!hinted || byKey)
            ? 'focus'
            : 'empty'
      drawPiece(pen, part, left, top, glazes[complete ? variant : part.color], mode)
    })
  }

  function update(message) {
    const count = history.length,
      seat = turn()
    const complete = count === parts.length
    const waiting = !mine()
    const prefix = waiting ? tr('Waiting for ', 'Ходит ') : tr('Your turn, ', peer ? 'Ваш ход, ' : 'Ходит ')
    const turnText = complete
      ? tr('Roof complete!', 'Крыша готова!')
      : '<span class="pnum' +
        (seat ? ' blue' : '') +
        '">' +
        (seat + 1) +
        '</span>' +
        '<span>' +
        prefix +
        '<bdi>' +
        safe(players[seat]) +
        '</bdi></span>'
    el('.roof-turn').innerHTML = turnText + '<span class="roof-count">' + icon('box') + count + ' / 6</span>'
    const waitingText =
      count === parts.length - 1
        ? tr('Just one brick left!', 'Осталась одна деталь!')
        : tr('Your turn after this brick.', 'После этой детали ваш ход.')
    el('.roof-message').textContent = complete
      ? ''
      : waiting
        ? waitingText
        : message ||
          (selected < 0
            ? tr('Pick a brick, then the space that fits it.', 'Выберите деталь и выемку той же формы.')
            : tr('Find a space with the same shape.', 'Найдите выемку такой же формы.'))
    parts.forEach((part, i) => {
      const brick = control('piece' + i)
      brick.disabled = control('slot' + i).disabled = waiting || occupied(i)
      brick.classList.toggle('roof-placed', occupied(i))
      brick.setAttribute('aria-pressed', String(selected === i))
    })
    control('undo').disabled = count === 0 || complete || waiting
    control('hint').disabled = complete || waiting
    if (host) control('colors').disabled = complete || waiting
    paint()
  }

  function select(id) {
    if (occupied(id)) return
    selected = id
    hinted = false
    errors = 0
    audio.play('click')
    update()
  }

  function hint() {
    if (selected < 0) selected = parts.findIndex((_, i) => !occupied(i))
    hinted = true
    update(tr('Put this brick where the arrows point.', 'Поставьте деталь на стрелки.'))
    if (byKey) control('slot' + selected).focus()
  }

  function snap(id) {
    if (byKey || motion.matches || !board.animate) return
    const part = parts[id]
    const tile = document.createElement('canvas')
    tile.width = step * part.width
    tile.height = step * part.height
    preview(tile, part)
    tile.setAttribute('aria-hidden', 'true')
    tile.className = 'roof-snap'
    tile.style.left = ((left + part.x * step) * 100) / W + '%'
    tile.style.top = ((top + part.y * step) * 100) / H + '%'
    tile.style.width = (tile.width * 100) / W + '%'
    board.after(tile)
    tile.animate([{ transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }], {
      duration: 145,
      easing: 'cubic-bezier(.2,.85,.2,1)'
    }).onfinish = () => tile.remove()
  }

  function place(id) {
    if (!mine()) return
    if (selected < 0) {
      update(tr('Pick a brick below first.', 'Сначала выберите деталь внизу.'))
      return
    }
    if (selected !== id || occupied(id)) {
      if (++errors >= 2) hint()
      else update(tr('Try a different space.', 'Попробуйте другую выемку.'))
      return
    }
    commit('place', id)
  }

  function install(id, remote) {
    history.push(id)
    selected = target = -1
    hinted = false
    audio.play('snap')
    update()
    if (history.length === parts.length) {
      audio.play('success')
      timer = setTimeout(finish, motion.matches ? 0 : 320)
    } else {
      snap(id)
      if (mine() && (byKey || remote)) tray.querySelector('button:enabled')?.focus()
    }
  }

  function action(act) {
    if (done || !mine() || history.length === parts.length) return
    const id = Number(act.at(-1))
    if (act === 'colors') {
      commit('colors', variant)
    } else if (act === 'undo' && history.length) {
      commit('undo', history.at(-1))
    } else if (act === 'hint') {
      audio.play('click')
      hint()
    } else if (act.startsWith('piece')) {
      select(id)
      if (byKey) el('.roof-slot:enabled')?.focus()
    } else if (act.startsWith('slot')) place(id)
  }

  function keys(e) {
    navigation(true)
    if (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey) && board) {
      e.preventDefault()
      action('undo')
      return
    }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
    const active = e.target.closest('.roof-house,.roof-part,.roof-slot')
    if (!active) return
    e.preventDefault()
    const items = [...active.parentNode.querySelectorAll('button:enabled')]
    const delta = ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1
    const here = active.getBoundingClientRect()
    const vertical = ['ArrowUp', 'ArrowDown'].includes(e.key)
    // Up and down seek the next row. Left and right also wrap through all
    // available pieces, so isolated sockets remain reachable after each turn.
    if (vertical) {
      const next = items
        .map((item) => ({ item, r: item.getBoundingClientRect() }))
        .filter(({ r }) => (r.top - here.top) * delta > 1)
        .sort(
          (a, b) =>
            Math.abs(a.r.top - here.top) - Math.abs(b.r.top - here.top) ||
            Math.abs(a.r.left - here.left) - Math.abs(b.r.left - here.left)
        )
      if (next.length) return next[0].item.focus()
    }
    items[(items.indexOf(active) + items.length + delta) % items.length]?.focus()
  }

  function aimAt(id) {
    if (id === target) return
    target = id
    paint()
  }

  function aim(e) {
    if (drag) return
    if (e.type === 'pointerover' && selected < 0) return aimAt(-1)
    const button = e.target.closest('.roof-slot:enabled')
    aimAt(button ? Number(button.dataset.act.at(-1)) : -1)
  }

  function hold(e) {
    const button = e.target.closest('.roof-part:enabled')
    if (!button || !e.isPrimary || e.button || drag) return
    drag = { button, pointer: e.pointerId, id: Number(button.dataset.act.at(-1)), x: e.clientX, y: e.clientY }
    button.setPointerCapture(e.pointerId)
  }

  function dropTarget(e) {
    const slot = slotAt(layouts[variant], board, e.clientX, e.clientY)
    if (slot === selected || e.pointerType !== 'touch') return slot
    // Both the fingertip and the raised brick are valid touch targets.
    const raised = slotAt(layouts[variant], board, e.clientX, e.clientY - 46)
    return raised === selected ? raised : slot
  }

  function move(e) {
    if (!drag || drag.pointer !== e.pointerId) return
    const ghost = el('.roof-ghost')
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return
      drag.active = true
      select(drag.id)
      preview(ghost, parts[drag.id])
      ghost.hidden = false
      drag.button.classList.add('roof-held')
    }
    const r = el('.paper').getBoundingClientRect()
    const offset = e.pointerType === 'touch' ? 46 : 0
    ghost.style.transform =
      'translate(' + (e.clientX - r.left) + 'px,' + (e.clientY - r.top - offset) + 'px) translate(-50%,-50%)'
    aimAt(dropTarget(e))
  }

  function stopDragging(e) {
    if (!drag || e.pointerId !== drag.pointer) return
    drag.button.classList.remove('roof-held')
    el('.roof-ghost').hidden = true
    drag = null
    aimAt(-1)
  }

  function release(e) {
    if (!drag || drag.pointer !== e.pointerId) return
    const { active, button } = drag
    stopDragging(e)
    if (!active) return
    // Ignore only a synthetic click on the dragged brick. A quick tap on
    // the next brick must reach the other player even in the same frame.
    const block = (event) => {
      if (event.detail) event.stopPropagation()
    }
    button.addEventListener('click', block, { once: true, signal: listeners.signal })
    setTimeout(() => button.removeEventListener('click', block), 0)
    const slot = dropTarget(e)
    if (slot >= 0) place(slot)
  }

  choose()
  return { receive, destroy }
}
