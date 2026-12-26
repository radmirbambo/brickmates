import { icon } from './icons.js'

// The room and postcard can also paint a saved picture on a plain canvas.
const ui = typeof document === 'undefined' ? null : await import('./ui.js')
const columns = 12,
  rowCount = 8,
  total = columns * rowCount
const empty = '0'.repeat(total)
const patterns = [
  [
    '007770077700',
    '076117711170',
    '076111111170',
    '071111111570',
    '007111115700',
    '000711157000',
    '000071570000',
    '000007700000'
  ],
  [
    '000007700700',
    '000071170700',
    '000711117700',
    '007111111700',
    '077777777770',
    '007267762700',
    '007664466700',
    '033334433330'
  ],
  [
    '000007100020',
    '000067000222',
    '000667400020',
    '006667440000',
    '066667444000',
    '000007000000',
    '077777777770',
    '004444444400'
  ]
].map((rows) => rows.join(''))
export const defaultMosaic = patterns[0]
const valid = (value) => typeof value === 'string' && value.length === total && !/[^0-7]/.test(value)

// Rim, side, face, top and glint. A cream tile is distinct from a bare peg.
const paint = [
  ['#ae8059', '#c8a071', '#edce99', '#f7deae', '#fff1cd'],
  ['#692038', '#bc2d32', '#f04748', '#ff846b', '#ffdf9b'],
  ['#883b21', '#d2731a', '#ffb72a', '#ffe058', '#ffffb0'],
  ['#174448', '#10775c', '#20b079', '#7bdd95', '#daffc1'],
  ['#1b345a', '#205da2', '#2b8bea', '#70ceff', '#d8f6ff'],
  ['#652050', '#b33376', '#ed66a4', '#ff98c6', '#ffd7d5'],
  ['#665573', '#a9959f', '#fff9d9', '#fffef0', '#ffffff'],
  ['#1e1931', '#292444', '#443952', '#756187', '#b298ba']
]

function tile(ctx, color, x, y, size) {
  const p = paint[color]
  const rect = (shade, l, t, w, h) => {
    ctx.fillStyle = p[shade]
    ctx.fillRect(x + l, y + t, w, h)
  }
  if (size < 10) {
    rect(2, 0, 0, size, size)
    if (size >= 2) rect(1, size - 1, size - 1, 1, 1)
    if (size >= 3) {
      rect(3, 0, 0, size - 1, 1)
      rect(1, 1, size - 1, size - 1, 1)
    }
    if (size >= 4) rect(4, 1, 1, 1, 1)
    return
  }
  // Full-size studs have a stepped silhouette with a lit upper lip.
  const band = (shade, l, t, w, h) => {
    const px = (n) => Math.round((n * size) / 16)
    rect(shade, px(l), px(t), px(l + w) - px(l), px(t + h) - px(t))
  }
  band(0, 0, 0, 16, 16)
  band(1, 1, 1, 15, 15)
  band(3, 1, 1, 15, 13)
  band(2, 2, 2, 13, 12)
  if (color === 0) {
    band(2, 1, 1, 15, 15)
    band(3, 1, 1, 15, 1)
    band(3, 1, 2, 1, 14)
    band(1, 4, 6, 9, 6)
    band(1, 5, 5, 7, 8)
    band(3, 4, 5, 9, 5)
    band(3, 5, 4, 7, 7)
    band(4, 6, 4, 5, 1)
    band(4, 4, 6, 2, 2)
    return
  }
  band(4, 1, 1, 9, 1)
  band(0, 4, 5, 9, 7)
  band(0, 5, 4, 7, 9)
  band(1, 5, 5, 7, 7)
  band(3, 4, 4, 9, 5)
  band(3, 5, 3, 7, 7)
  band(2, 5, 4, 7, 4)
  band(2, 6, 5, 5, 4)
  band(4, 6, 3, 5, 1)
  band(4, 4, 5, 2, 2)
  band(1, 11, 7, 1, 2)
}

/** A transparent 12 by 8 picture. Empty cells leave the artwork below intact. */
export function drawMosaic(ctx, value, x, y, cell = 1) {
  const data = valid(value) ? value : defaultMosaic
  const saved = ctx.fillStyle
  for (let i = 0; i < total; i++) {
    if (data[i] === '0') continue
    tile(ctx, +data[i], x + (i % columns) * cell, y + Math.floor(i / columns) * cell, cell)
  }
  ctx.fillStyle = saved
}

// Every cell remembers its previous colors. Taking back a stroke removes
// only that player's paint, even if the partner has painted on top of it.
function layers(value) {
  const stacks = [...value].map((color) => [{ color }])
  const history = [[], []]
  const visible = () => stacks.map((stack) => stack.at(-1).color).join('')
  const latest = (seat) => history[seat].at(-1) || 0

  function apply(seat, stroke, changes) {
    const hand = history[seat]
    const mark = seat + '/' + stroke
    let changed = false
    for (let i = 0; i < total; i++) {
      const color = changes[i]
      const stack = stacks[i]
      if (color === '.' || color === stack.at(-1).color) continue
      const pos = stack.findIndex((entry) => entry.mark === mark)
      if (pos >= 0) stack.splice(pos, 1)
      stack.push({ mark, color })
      changed = true
    }
    if (changed && hand.at(-1) !== stroke) hand.push(stroke)
    if (hand.length > 48) {
      const oldest = seat + '/' + hand.shift()
      for (const stack of stacks) {
        const i = stack.findIndex((entry) => entry.mark === oldest)
        if (i >= 0) {
          stack.splice(0, i)
          stack[0].mark = null
        }
      }
    }
    return visible()
  }

  function undo(seat) {
    if (latest(seat)) {
      const mark = seat + '/' + history[seat].pop()
      for (const stack of stacks) {
        const i = stack.findIndex((entry) => entry.mark === mark)
        if (i >= 0) stack.splice(i, 1)
      }
    }
    return visible()
  }
  return { apply, undo, latest }
}

const noPaint = '.'.repeat(total)
const overlay = (value, patch) => [...patch].map((c, i) => (c === '.' ? value[i] : c)).join('')

// The host orders writes. A visitor sees the brush immediately and replays
// just the unacknowledged cells above each authoritative snapshot.
function sharedBoard(initial, peer, render) {
  const guest = peer?.seat === 1
  const model = guest ? null : layers(initial)
  // The newest outstanding write per cell is enough. A slow connection
  // never needs an unbounded queue of full pictures.
  const pending = Array(total)
  let value = initial,
    changed = false,
    undoTarget = 0
  let gesture = 0,
    staged = noPaint,
    timer
  let revision = 0,
    acknowledged = 0,
    sent = 0,
    lastStroke = 0
  let closed = false

  function display(next, latest) {
    const moved = value !== next
    value = next
    undoTarget = latest
    render(value, !!latest, moved)
  }
  function flush() {
    clearTimeout(timer)
    timer = null
    if (!peer || closed || !changed) return
    changed = false
    if (guest) {
      const packet = { op: 'draw', n: ++sent, stroke: gesture, cells: staged }
      for (let i = 0; i < total; i++) {
        if (staged[i] !== '.') pending[i] = { n: sent, color: staged[i] }
      }
      staged = noPaint
      peer.send(packet)
    } else {
      peer.send({ op: 'board', n: ++revision, ack: acknowledged, value, undo: model.latest(1) })
    }
  }
  function schedule() {
    if (!peer || closed) return
    changed = true
    // A fast swipe can cross 96 cells. One short packet per 65 ms suffices.
    timer ??= setTimeout(flush, 65)
  }

  function begin() {
    flush()
    gesture++
  }
  function stroke(patch) {
    const next = overlay(value, patch)
    if (next === value || closed) return false
    if (guest) {
      staged = overlay(staged, patch)
      display(next, gesture)
    } else {
      display(model.apply(0, gesture, patch), model.latest(0))
    }
    schedule()
    return true
  }
  function undo() {
    if (closed || !undoTarget) return
    if (guest) {
      flush()
      gesture++
      const packet = { op: 'undo', n: ++sent, stroke: undoTarget }
      display(value, 0)
      peer.send(packet)
    } else {
      display(model.undo(0), model.latest(0))
      schedule()
      flush()
    }
  }
  function receive(p) {
    if (closed || !peer || !p || typeof p !== 'object' || Array.isArray(p)) return false
    if (!Object.hasOwn(p, 'n') || !Object.hasOwn(p, 'op') || !Number.isSafeInteger(p.n) || p.n < 1) return false
    if (guest) {
      if (p.op !== 'board' || !valid(p.value) || p.n <= revision) return false
      if (!Number.isSafeInteger(p.undo) || p.undo < 0 || p.undo > gesture) return false
      if (!Number.isSafeInteger(p.ack) || p.ack < acknowledged || p.ack > sent) return false
      revision = p.n
      acknowledged = p.ack
      const next = [...p.value]
      for (let i = 0; i < total; i++) {
        if (pending[i]?.n > p.ack) next[i] = pending[i].color
      }
      display(overlay(next, staged), changed || sent > p.ack ? undoTarget : p.undo)
    } else {
      if (p.n !== acknowledged + 1) return false
      if (!Number.isSafeInteger(p.stroke) || p.stroke < 1) return false
      if (p.op === 'draw') {
        if (p.stroke < lastStroke || p.cells === noPaint) return false
        if (typeof p.cells !== 'string' || p.cells.length !== total || /[^.0-7]/.test(p.cells)) return false
        lastStroke = p.stroke
        display(model.apply(1, lastStroke, p.cells), model.latest(0))
      } else if (p.op === 'undo') {
        if (p.stroke > lastStroke) return false
        // If both partners picked the same color, a visitor's apparent
        // change may already have been made. Never undo an older stroke.
        if (model.latest(1) === p.stroke) display(model.undo(1), model.latest(0))
        lastStroke++
      } else return false
      acknowledged = p.n
      schedule()
    }
    return true
  }

  function close(send) {
    if (send) flush()
    closed = true
    clearTimeout(timer)
    pending.length = 0
  }
  if (peer && !guest) schedule()
  return { begin, stroke, flush, undo, receive, close }
}

function eraser(ctx) {
  const image = [
    '........777.....',
    '.......75557....',
    '......7565557...',
    '.....756555557..',
    '....75555555557.',
    '...777555555517.',
    '..766675555517..',
    '.766666755517...',
    '766666667517....',
    '76666666717.....',
    '.766666677......',
    '..766667....7...',
    '...7777...7777..',
    '....77777777777.'
  ]
  image.forEach((row, y) =>
    [...row].forEach((digit, x) => {
      if (digit !== '.') tile(ctx, +digit, x, y + 1, 1)
    })
  )
}

// Interpolate grid coordinates so a quick swipe cannot leave gaps.
function line(from, to, color) {
  const cells = Array(total).fill('.')
  const x = from % columns,
    y = Math.floor(from / columns)
  const dx = (to % columns) - x,
    dy = Math.floor(to / columns) - y
  const n = Math.max(Math.abs(dx), Math.abs(dy), 1)
  for (let k = 0; k <= n; k++) {
    const px = Math.round(x + (dx * k) / n),
      py = Math.round(y + (dy * k) / n)
    cells[py * columns + px] = color
  }
  return cells.join('')
}

export function openMosaic({ value, onChange, onClose, peer = null }) {
  const { showModal, hideModal, popup, audio, btn, tr } = ui
  const colors = tr(
    ['Eraser', 'Coral', 'Gold', 'Green', 'Blue', 'Pink', 'Ivory', 'Ink'],
    ['Ластик', 'Коралловый', 'Золотой', 'Зелёный', 'Синий', 'Розовый', 'Слоновая кость', 'Чернильный']
  )
  const names = tr(['Heart', 'House', 'Sailboat'], ['Сердце', 'Домик', 'Парусник'])
  const el = (selector) => popup.querySelector(selector)
  const control = (act) => el('[data-act="' + act + '"]')
  const initial = valid(value) ? value : defaultMosaic
  const events = new AbortController()
  const listen = (target, event, handler) => target.addEventListener(event, handler, { signal: events.signal })
  let image = '',
    ink = 1,
    cursor = 0,
    drag,
    held = null,
    finished = false,
    lastSound = -100

  const palette = [1, 2, 3, 4, 5, 6, 7, 0]
    .map(
      (id) =>
        '<button type="button" class="mosaic-swatch" data-act="paint' +
        id +
        '" aria-pressed="false" ' +
        'aria-label="' +
        colors[id] +
        '" aria-keyshortcuts="' +
        id +
        '" title="' +
        colors[id] +
        ' (' +
        id +
        ')">' +
        '<canvas width="16" height="16" aria-hidden="true"></canvas></button>'
    )
    .join('')
  const examples = patterns
    .map(
      (_, i) =>
        '<button type="button" data-act="pattern' +
        i +
        '" class="mosaic-sample" title="' +
        names[i] +
        '" aria-label="' +
        names[i] +
        '"><canvas width="48" height="32" aria-hidden="true"></canvas></button>'
    )
    .join('')
  const cells = Array.from(
    { length: rowCount },
    (_, y) =>
      '<div role="row">' +
      Array.from(
        { length: columns },
        (_, x) =>
          '<button type="button" role="gridcell" data-cell="' + (y * columns + x) + '" tabindex="-1"></button>'
      ).join('') +
      '</div>'
  ).join('')
  const help = tr(
    'Your picture goes in the house and on your postcard.',
    'Картина появится в доме и на открытке.'
  )
  const body =
    '<p class="mosaic-line">' +
    help +
    '</p>' +
    '<div class="mosaic-work"><div class="mosaic-frame"><div class="mosaic-plate">' +
    '<canvas width="192" height="128" aria-hidden="true"></canvas>' +
    '<div class="mosaic-grid" role="grid" aria-label="' +
    tr(
      'Draw with a tap or drag. Use arrow keys and Space.',
      'Рисуйте нажатием или движением. Используйте стрелки и пробел.'
    ) +
    '">' +
    cells +
    '</div></div></div>' +
    '<div class="mosaic-tools"><div class="mosaic-colors" role="group" aria-label="' +
    tr('Colors', 'Цвета') +
    '">' +
    palette +
    '</div>' +
    '<div class="mosaic-patterns" role="group" aria-label="' +
    tr('Patterns', 'Узоры') +
    '">' +
    examples +
    '<button type="button" class="subtle" data-act="clear">' +
    icon('redo') +
    tr('Clear', 'Очистить') +
    '</button></div>' +
    '<div class="mosaic-actions">' +
    btn('undo', icon('back') + tr('Undo', 'Отменить')) +
    btn('done', icon('check') + tr('Done', 'Готово'), 'primary') +
    '</div><span class="mosaic-status" role="status"></span></div></div>'

  showModal(tr('Our mosaic', 'Наша мозаика'), body, action, {
    cls: 'mosaic',
    onClose: () => finish(true),
    focus: '[data-cell="0"]'
  })
  const page = el('.paper'),
    grid = el('.mosaic-grid')
  const buttons = [...grid.querySelectorAll('[data-cell]')]
  const board = el('.mosaic-plate canvas').getContext('2d')
  const swatches = [...popup.querySelectorAll('.mosaic-swatch')]
  swatches.forEach((button) => {
    const pen = button.querySelector('canvas').getContext('2d')
    const id = Number(button.dataset.act.at(-1))
    if (id) tile(pen, id, 0, 0, 16)
    else eraser(pen)
  })
  patterns.forEach((value, i) =>
    drawMosaic(
      control('pattern' + i)
        .querySelector('canvas')
        .getContext('2d'),
      value,
      0,
      0,
      4
    )
  )
  const editor = sharedBoard(initial, peer, render)

  function render(next, undoable, moved) {
    if (finished) return
    for (let i = 0; i < total; i++) {
      if (next[i] === image[i]) continue
      const x = i % columns,
        y = Math.floor(i / columns),
        c = +next[i]
      tile(board, c, x * 16, y * 16, 16)
      const label = c ? colors[c] : tr('Empty', 'Пусто')
      buttons[i].setAttribute('aria-label', String.fromCharCode(65 + x) + (y + 1) + ', ' + label)
    }
    image = next
    control('undo').disabled = !undoable
    control('clear').disabled = next === empty
    patterns.forEach((v, i) => control('pattern' + i).setAttribute('aria-pressed', String(v === next)))
    if (moved) onChange?.(next)
  }

  function finish(notify) {
    if (finished) return
    finished = true
    events.abort()
    editor.close(notify)
    if (popup.open && popup.contains(page)) hideModal()
    if (notify) onClose?.()
  }

  function color(id) {
    ink = id
    for (const button of swatches) {
      const active = button.dataset.act === 'paint' + id
      button.setAttribute('aria-pressed', String(active))
      button.tabIndex = active ? 0 : -1
    }
    grid.style.setProperty('--brush', paint[id][2])
    el('.mosaic-status').textContent = colors[id]
  }

  function focus(index, move = true) {
    buttons[cursor].tabIndex = -1
    cursor = index
    buttons[cursor].tabIndex = 0
    if (move) buttons[cursor].focus({ preventScroll: true })
  }

  function endStroke() {
    if (drag && grid.hasPointerCapture(drag.id)) grid.releasePointerCapture(drag.id)
    drag = null
    held = null
    grid.classList.remove('mosaic-drawing')
    editor.flush()
  }

  function draw(a, b, hue) {
    if (!editor.stroke(line(a, b, hue))) return
    const now = performance.now()
    if (now - lastSound > 90) {
      audio.play('click')
      lastSound = now
    }
  }

  function action(key) {
    if (finished) return
    endStroke()
    if (key === 'done') {
      audio.play('success')
      finish(true)
    } else if (key === 'undo') {
      editor.undo()
      audio.play('back')
    } else if (key.startsWith('paint')) {
      color(+key.at(-1))
      audio.play('change')
    } else if (key.startsWith('pattern') || key === 'clear') {
      const drawing = key === 'clear' ? empty : patterns[+key.at(-1)]
      if (image === drawing) return
      editor.begin()
      editor.stroke(drawing)
      editor.flush()
      audio.play('snap')
    }
  }

  function point(e) {
    const r = grid.getBoundingClientRect()
    const x = Math.floor(((e.clientX - r.left) * columns) / r.width)
    const y = Math.floor(((e.clientY - r.top) * rowCount) / r.height)
    return x >= 0 && x < columns && y >= 0 && y < rowCount ? x + y * columns : -1
  }

  listen(grid, 'pointerdown', (e) => {
    const index = point(e)
    if (!e.isPrimary || drag || (e.button !== 0 && e.button !== 2) || index < 0) return
    endStroke()
    focus(index, false)
    if (e.pointerType !== 'touch') grid.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, last: index, hue: e.button === 2 ? 0 : ink }
    grid.classList.add('mosaic-drawing')
    editor.begin()
    draw(index, index, drag.hue)
  })
  listen(popup, 'pointerdown', () => page.classList.remove('mosaic-nav'))
  // Keep a fast brush stroke from becoming a browser fling that absorbs
  // the next tap on a swatch or Undo. Regular taps keep their native clicks.
  grid.addEventListener(
    'touchmove',
    (e) => {
      if (drag && e.cancelable) e.preventDefault()
    },
    { passive: false, signal: events.signal }
  )
  listen(grid, 'pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const next = point(e)
    if (next === drag.last) return
    if (next >= 0) {
      draw(drag.last < 0 ? next : drag.last, next, drag.hue)
      focus(next, false)
    }
    drag.last = next
  })
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    listen(grid, event, (e) => {
      if (drag?.id === e.pointerId) endStroke()
    })
  }
  listen(grid, 'contextmenu', (e) => e.preventDefault())
  listen(grid, 'click', (e) => {
    const cell = e.target.closest('[data-cell]')
    if (e.detail || !cell) return
    focus(+cell.dataset.cell)
    editor.begin()
    draw(cursor, cursor, ink)
    endStroke()
  })

  listen(popup, 'keydown', (e) => {
    page.classList.add('mosaic-nav')
    if (e.altKey || e.metaKey || e.ctrlKey) {
      if ((e.metaKey || e.ctrlKey) && e.code === 'KeyZ') {
        e.preventDefault()
        if (!control('undo').disabled) action('undo')
      }
      return
    }
    if (/^[0-7]$/.test(e.key)) {
      e.preventDefault()
      action('paint' + e.key)
      return
    }
    const arrow = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)
    if (arrow && e.target.closest('.mosaic-swatch')) {
      e.preventDefault()
      const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1
      const next = swatches[(swatches.indexOf(e.target) + step + swatches.length) % swatches.length]
      action(next.dataset.act)
      next.focus()
      return
    }
    if (!grid.contains(e.target)) return
    if (arrow) {
      e.preventDefault()
      const x = cursor % columns,
        y = Math.floor(cursor / columns)
      const col = Math.max(0, Math.min(columns - 1, x + (e.key === 'ArrowRight') - (e.key === 'ArrowLeft')))
      const row = Math.max(0, Math.min(rowCount - 1, y + (e.key === 'ArrowDown') - (e.key === 'ArrowUp')))
      const next = row * columns + col
      if (held !== null) draw(cursor, next, held)
      focus(next)
    } else if ([' ', 'Enter', 'Backspace', 'Delete'].includes(e.key)) {
      e.preventDefault()
      if (e.repeat) return
      editor.begin()
      held = e.key === 'Backspace' || e.key === 'Delete' ? 0 : ink
      draw(cursor, cursor, held)
    }
  })
  listen(popup, 'keyup', (e) => {
    if (held !== null && [' ', 'Enter', 'Backspace', 'Delete'].includes(e.key)) endStroke()
  })
  listen(window, 'blur', endStroke)
  listen(popup, 'close', () => {
    if (!popup.open) finish(true)
  })
  color(ink)
  focus(0, false)
  render(initial, false, false)
  return { receive: editor.receive, destroy: () => finish(false) }
}
