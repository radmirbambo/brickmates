import { audio, btn, hideModal, popup, showModal, tr } from './ui.js'
import { icon } from './icons.js'
import { prop } from './props.js'

const beats = 4
const focus = (element) => element.focus({ preventScroll: true })
const isTone = (value) => Number.isInteger(value) && value >= 0 && value < 5
const fields = (value, ...keys) =>
  Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key))

// One instrument, two turns. A replay never changes the notes already matched.
export function openDuet({ names, onWin, onClose, peer = null }) {
  const host = peer?.seat === 0,
    guest = peer?.seat === 1
  if (peer !== null && (!(host || guest) || typeof peer.send !== 'function')) {
    throw new TypeError('Invalid duet peer')
  }
  const labels = tr(['D', 'E', 'F sharp', 'A', 'B'], ['Ре', 'Ми', 'Фа-диез', 'Ля', 'Си'])
  const notes = []
  let phase = 'compose',
    matched = 0,
    hint = false,
    wrong = false
  let cursor = 0,
    sequence = 0
  let nextTimer,
    releaseTimer,
    pressed,
    closed = false

  const keyboard = labels
    .map((name, i) =>
      btn(
        'strike',
        '<span>' + (i + 1) + '</span>',
        'duet-key',
        i + 1 + ', ' + name,
        'data-tone="' + i + '" aria-keyshortcuts="' + (i + 1) + '"'
      )
    )
    .join('')
  const content =
    '<div class="duet-turn"><span class="pnum"></span><bdi></bdi><span class="duet-verb"></span></div>' +
    '<p class="duet-line" tabindex="-1" role="status" aria-atomic="true"></p>' +
    '<div class="duet-track"><canvas width="64" height="124" aria-hidden="true"></canvas>' +
    '<div class="duet-score" role="group">' +
    '<span aria-hidden="true"></span>'.repeat(beats) +
    '</div></div>' +
    '<div class="duet-keys" role="group" aria-label="' +
    tr('Keys 1 to 5', 'Клавиши от 1 до 5') +
    '">' +
    keyboard +
    '</div>' +
    '<div class="duet-controls">' +
    btn('undo', icon('back') + tr('Undo', 'Убрать'), '', tr('Undo last note', 'Убрать последнюю ноту')) +
    btn('pass', tr('Pass turn', 'Передать ход') + icon('right'), 'primary') +
    btn('hint', icon('help') + tr('Hint', 'Подсказка')) +
    btn('replay', icon('redo') + tr('Replay', 'Ещё раз'), 'ocean') +
    '</div>'

  showModal(tr('Light the beacon', 'Зажгите маяк'), content, act, {
    cls: 'duet',
    focus: guest ? '.duet-line' : '.duet-key',
    onClose: cancel
  })
  const panel = popup.querySelector('.paper')
  const keys = [...panel.querySelectorAll('.duet-key')]
  const line = panel.querySelector('.duet-line')
  const score = panel.querySelector('.duet-score')
  const lamp = panel.querySelector('canvas').getContext('2d')
  const control = (name) => panel.querySelector('[data-act="' + name + '"]')
  popup.addEventListener('keydown', keydown)
  popup.addEventListener('close', externalClose)
  refresh()
  beacon(false)
  return { receive, destroy }

  function beacon(lit) {
    lamp.clearRect(0, 0, 64, 124)
    prop(lamp, 'lighthouse', 32, 116, { lit })
  }

  function release() {
    clearTimeout(releaseTimer)
    pressed?.classList.remove('struck')
    pressed = null
    beacon(phase === 'won')
  }

  function strike(key, duration) {
    release()
    pressed = keys[key]
    pressed.classList.add('struck')
    beacon(true)
    audio.play('note', key)
    releaseTimer = setTimeout(release, duration)
  }

  function instruction() {
    if (guest && phase === 'compose') return tr('You’ll repeat the tune next.', 'Потом ты повторишь мелодию.')
    if (host && phase === 'listen')
      return tr('Watch the keys on both screens.', 'Клавиши горят на обоих экранах.')
    if (host && phase === 'answer') {
      if (hint) return tr('Hint for key ', 'Подсказка для клавиши ') + (notes[matched] + 1) + '.'
      if (wrong) return tr('That note was different.', 'Нота не совпала.')
      return tr(matched + ' of 4 notes matched.', 'Верно сыграно ' + matched + ' из 4.')
    }
    if (phase === 'compose')
      return notes.length < beats
        ? tr('Play any four notes.', 'Сыграй любые четыре ноты.')
        : tr('Ready! Pass the turn.', 'Готово! Передай ход.')
    if (phase === 'listen') return tr('Watch the keys light up.', 'Запомни порядок клавиш.')
    if (phase === 'won') return tr('You lit the beacon!', 'Маяк горит!')
    if (hint) return tr('Next, press ', 'Теперь нажми ') + (notes[matched] + 1) + '.'
    if (wrong) return tr('Try a different note.', 'Попробуй другую ноту.')
    return tr('Play it back from memory.', 'Повтори мелодию по памяти.')
  }

  function refresh() {
    const composing = phase === 'compose',
      answering = phase === 'answer'
    const player = composing ? 0 : 1
    const number = panel.querySelector('.pnum')
    number.textContent = player + 1
    number.classList.toggle('blue', !composing)
    // Names are user input. Keep them out of the HTML template.
    panel.querySelector('bdi').textContent =
      String(names?.[player] ?? '').trim() || tr('Player ', 'Игрок ') + (player + 1)
    panel.querySelector('.duet-verb').textContent =
      guest && composing
        ? tr('is composing', 'сочиняет')
        : host && phase === 'listen'
          ? tr('is watching', 'запоминает')
          : host && answering
            ? tr('is playing', 'повторяет')
            : ''
    const text = instruction()
    if (line.textContent !== text) line.textContent = text
    line.classList.toggle('missed', wrong && !hint)
    const count = composing ? notes.length : phase === 'listen' ? cursor : matched
    const visible = notes.slice(0, count).map((n) => n + 1)
    score.setAttribute('aria-label', tr('Notes played', 'Сыгранные ноты') + ' ' + (visible.join(', ') || '0'))
    for (const [i, slot] of [...score.children].entries()) {
      const filled = i < count
      slot.classList.toggle('current', phase === 'listen' ? i === count - 1 : i === count)
      slot.classList.toggle('missed', wrong && !hint && i === count)
      if (filled) {
        slot.dataset.tone = notes[i]
        slot.textContent = notes[i] + 1
      } else {
        delete slot.dataset.tone
        slot.innerHTML = icon(wrong && !hint && i === count ? 'close' : 'note')
      }
    }
    keys.forEach((key, i) => {
      key.disabled = !(answering && !host) && !(composing && !guest && notes.length < beats)
      key.classList.toggle('suggested', hint && notes[matched] === i)
    })
    control('undo').hidden = control('pass').hidden = !composing
    control('hint').hidden = control('replay').hidden = composing
    control('undo').disabled = guest || !composing || !notes.length
    control('pass').disabled = guest || !composing || notes.length !== beats
    control('hint').disabled = control('replay').disabled = host || !answering
  }

  function showNext() {
    strike(notes[cursor++], 350)
    refresh()
  }

  function answer() {
    release()
    phase = 'answer'
    refresh()
    if (!host && document.activeElement === line) focus(keys[0])
  }

  function replay() {
    phase = 'listen'
    cursor = 0
    wrong = hint = false
    release()
    refresh()
    focus(line)
    // Only the guest runs the clock online. The host mirrors the actual
    // playback, even when a mobile browser throttles the guest's timers.
    if (host) return
    function next() {
      if (!panel.isConnected || closed) return
      if (cursor === beats) {
        answer()
        report('ready')
        return
      }
      showNext()
      nextTimer = setTimeout(next, cursor === beats ? 790 : 570)
      report('show')
    }
    nextTimer = setTimeout(next, 520)
  }

  function play(key) {
    if (phase === 'compose' && notes.length < beats) {
      notes.push(key)
      strike(key, 165)
      refresh()
      if (notes.length === beats) focus(control('pass'))
    } else if (phase === 'answer') {
      strike(key, 165)
      wrong = key !== notes[matched]
      if (!wrong) {
        hint = false
        if (++matched === beats) phase = 'won'
      }
      refresh()
      if (phase === 'won') {
        focus(line)
        if (!host) nextTimer = setTimeout(win, 580)
      }
    }
  }

  function act(action, element) {
    if (closed || element.disabled) return
    audio.unlock()
    if (action === 'strike') {
      const key = Number(element.dataset.tone)
      play(key)
      report('key', key)
    } else if (action === 'undo') {
      notes.pop()
      audio.play('back')
      refresh()
      focus(keys[0])
    } else if (action === 'hint') {
      hint = true
      refresh()
      focus(keys[notes[matched]])
      report('hint')
    } else if (action === 'pass') {
      replay()
      if (host) peer.send({ op: 'melody', notes: [...notes] })
    } else if (action === 'replay') {
      replay()
      report('replay')
    }
  }

  function report(op, key) {
    if (!guest) return
    const packet = { op, seq: ++sequence }
    if (op === 'key') packet.key = key
    peer.send(packet)
  }

  // The host counts matches against its own melody. A claimed win or progress
  // alone never advances the game. Each accepted event consumes one sequence.
  function receive(packet) {
    if (
      !peer ||
      closed ||
      !panel.isConnected ||
      !popup.open ||
      !packet ||
      typeof packet !== 'object' ||
      Array.isArray(packet)
    )
      return false
    if (guest) {
      if (
        phase !== 'compose' ||
        !fields(packet, 'op', 'notes') ||
        packet.op !== 'melody' ||
        !Array.isArray(packet.notes) ||
        packet.notes.length !== beats
      )
        return false
      const melody = [...packet.notes]
      if (!melody.every(isTone)) return false
      notes.push(...melody)
      replay()
      return true
    }
    const { op, seq } = packet
    if (
      !Number.isSafeInteger(seq) ||
      seq !== sequence + 1 ||
      !(op === 'key' ? fields(packet, 'op', 'seq', 'key') : fields(packet, 'op', 'seq'))
    )
      return false
    if (phase === 'listen' && op === 'show' && cursor < beats) showNext()
    else if (phase === 'listen' && op === 'ready' && cursor === beats) answer()
    else if (phase === 'answer' && op === 'key' && isTone(packet.key)) play(packet.key)
    else if (phase === 'answer' && op === 'hint') {
      hint = true
      refresh()
    } else if (phase === 'answer' && op === 'replay') replay()
    else if (phase === 'won' && op === 'win' && matched === beats) win()
    else return false
    sequence = seq
    return true
  }

  function win() {
    if (closed || !panel.isConnected) return
    destroy()
    report('win')
    onWin([...notes])
  }

  function keydown(event) {
    if (!panel.isConnected) return cleanup()
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
    const digit = /^[1-5]$/.test(event.key) ? event.key : /^(?:Digit|Numpad)([1-5])$/.exec(event.code)?.[1]
    if (digit) {
      event.preventDefault()
      if (!event.repeat) keys[Number(digit) - 1].click()
    } else if (event.key === 'Backspace' && phase === 'compose') {
      event.preventDefault()
      if (!event.repeat) control('undo').click()
    } else if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
    }
  }

  function cleanup() {
    closed = true
    clearTimeout(nextTimer)
    clearTimeout(releaseTimer)
    popup.removeEventListener('keydown', keydown)
    popup.removeEventListener('close', externalClose)
  }
  function destroy() {
    if (closed) return
    cleanup()
    if (panel.isConnected) hideModal()
  }
  function cancel() {
    if (closed) return
    cleanup()
    onClose?.()
  }
  function externalClose() {
    // A close event from a previous dialog can arrive after this one opens.
    if (!popup.open) cancel()
  }
}
