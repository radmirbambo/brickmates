import { openLink, readInvite } from './linkplay.js'
import { btn, square, tr, popup, showModal, hideModal, audio, lang, switchLang } from './ui.js'
import { icon, safe } from './icons.js'
import { cast, drawActor } from './actors.js'

export function partyFrom(packet) {
  if (!Array.isArray(packet) || packet.length !== 2) return null
  if (
    packet.some(
      (h) => !h || !Number.isInteger(h.id) || !cast[h.id] || typeof h.name !== 'string' || h.name.length > 14
    )
  )
    return null
  if (packet[0].id === packet[1].id) return null
  return packet.map(({ id, name }) => ({
    id,
    name: name.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/gu, '').trim()
  }))
}
const reasonText = (reason) => {
  switch (reason) {
    case 'timeout':
      return tr(
        'The invitation timed out. Make a fresh link and keep both tabs open.',
        'Срок приглашения истёк. Создайте новую ссылку и оставьте обе вкладки открытыми.'
      )
    case 'unsupported':
      return tr(
        'Open the game in a browser that supports WebRTC over HTTPS.',
        'Откройте игру по HTTPS в браузере с поддержкой WebRTC.'
      )
    case 'invalid':
      return tr(
        'This invitation is incomplete. Ask for a fresh link.',
        'Ссылка неполная. Попросите новое приглашение.'
      )
    default:
      return tr(
        'Couldn’t reach the other player. Try a fresh invitation or a different network. You can still play on one screen.',
        'Не удалось соединиться. Попробуйте новую ссылку или другую сеть. На одном экране можно играть без подключения.'
      )
  }
}
export function offerJoin(start, locale) {
  if (!location.hash.startsWith('#join=')) return
  const token = readInvite()
  history.replaceState(null, '', location.pathname + location.search)
  if (token) lobby({ invite: token, start, locale })
  else
    showModal(
      tr('Invitation', 'Приглашение'),
      '<p>' +
        reasonText('invalid') +
        '</p><div class="buttons">' +
        btn('ok', tr('Close', 'Закрыть')) +
        '</div>',
      hideModal
    )
}

// The room link and all signalling state live in this closure, never in a save.
export function lobby({ invite = null, heroes = null, start, cancel, locale, continuing = false }) {
  if (location.protocol === 'file:') {
    showModal(
      tr('Two screens', 'Два экрана'),
      '<p>' +
        tr(
          'Open the web version to invite someone. You can play together on this device offline.',
          'Для приглашения откройте веб-версию. На этом устройстве можно играть вдвоём без интернета.'
        ) +
        '</p><div class="buttons"><a class="slab primary" href="https://radmirbambo.github.io/brickmates/" target="_blank" rel="noopener noreferrer">' +
        tr('Open the game', 'Открыть игру') +
        '</a></div>',
      () => {},
      { onClose: cancel }
    )
    return
  }
  const guest = !!invite,
    seat = guest ? 1 : 0
  let connection,
    active = false,
    retired = false,
    link = '',
    deadline,
    subscription,
    closed = false
  const buffer = []
  let picking = false
  function leave() {
    clearTimeout(deadline)
    retired = true
    connection?.close()
    cancel?.()
  }
  const opts = { cls: 'lobby', onClose: leave }
  function intro() {
    const title = guest ? tr('Join an island', 'Вас ждут на острове') : tr('Two screens', 'Два экрана')
    const label = guest ? tr('Join game', 'Присоединиться') : tr('Create invite', 'Создать ссылку')
    const hint = guest
      ? tr(
          'You’ll play as the second hero. The island is saved on the first player’s device.',
          'Вам достанется второй герой. Остров сохранится на устройстве первого игрока.'
        )
      : tr('You play as ', 'Ваш герой — ') +
        safe(heroes[0].name || cast[heroes[0].id][lang]) +
        '. ' +
        (continuing
          ? tr('Your partner will continue as ', 'Вторым героем останется ') +
            safe(heroes[1].name || cast[heroes[1].id][lang]) +
            '.'
          : tr(
              'Your partner can pick their own hero and name.',
              'Второй игрок сможет выбрать своего героя и имя.'
            ))
    const privacy = tr(
      'Only play with someone you trust. Hero names and moves are shared. A direct connection can reveal your IP to your partner. PeerJS and Cloudflare help connect you.',
      'Играйте со знакомым человеком. Вы увидите имена героев и ходы друг друга. При прямом соединении партнёр может видеть ваш IP. Подключиться помогают PeerJS и Cloudflare.'
    )
    showModal(
      title,
      '<p>' +
        hint +
        '</p><p class="smallprint">' +
        privacy +
        '</p><div class="buttons">' +
        btn('start', icon('globe') + label, 'primary') +
        '</div>' +
        (guest ? '<button data-act="locale" class="subtle">' + tr('Русский', 'English') + '</button>' : ''),
      (a) => {
        if (a === 'locale') {
          switchLang()
          locale?.()
          intro()
          return
        }
        if (a === 'start') connect()
      },
      opts
    )
  }
  function fail(reason) {
    if (retired || active) return
    retired = true
    clearTimeout(deadline)
    connection?.close()
    showModal(
      tr('Connection failed', 'Нет соединения'),
      '<p>' +
        reasonText(reason) +
        '</p><div class="buttons">' +
        btn('back', tr('Back', 'Назад')) +
        btn('retry', tr('Try again', 'Ещё раз'), 'primary') +
        '</div>',
      (a) => {
        hideModal()
        if (a === 'retry') lobby({ invite, heroes, start, cancel, locale, continuing })
        else cancel?.()
      },
      { cls: 'lobby', onClose: cancel }
    )
  }
  function go(party) {
    if (active || retired) return
    clearTimeout(deadline)
    active = true
    hideModal()
    audio.play('success')
    const channel = {
      seat,
      send: (msg) => connection.send(msg),
      close: () => {
        retired = true
        clearTimeout(deadline)
        connection.close()
      },
      listen(fn, disconnect) {
        subscription = { fn, disconnect }
        for (const packet of buffer.splice(0)) queueMicrotask(() => fn(packet))
        if (closed) queueMicrotask(disconnect)
      }
    }
    start(channel, party)
  }
  function guestPicker(party) {
    let player = party[1].id
    const title = tr('Choose your hero', 'Выберите героя')
    const name = tr('Your name', 'Ваше имя')
    const hostName = party[0].name || cast[party[0].id][lang]
    const body =
      '<p>' +
      tr('Player 1 is ', 'Первый игрок — ') +
      safe(hostName) +
      '</p><div class="builder join-pick"><div class="pick-row">' +
      square('older', 'left', tr('Previous hero', 'Предыдущий герой')) +
      '<div class="portrait"><canvas width="36" height="42"></canvas></div>' +
      square('newer', 'right', tr('Next hero', 'Следующий герой')) +
      '</div>' +
      '<label>' +
      icon('pencil') +
      '<input aria-label="' +
      name +
      '" maxlength="14" spellcheck="false" dir="auto" value="' +
      safe(party[1].name) +
      '"></label></div>' +
      '<div class="buttons">' +
      btn('ready', tr('Ready', 'Играем') + icon('right'), 'primary') +
      '</div>'
    showModal(
      title,
      body,
      (a, el) => {
        if (a === 'ready') {
          const picked = { id: player, name: popup.querySelector('input').value.trim().slice(0, 14) }
          el.disabled = true
          if (!connection.send({ t: 'confirm', picked })) fail('unavailable')
          return
        }
        const shift = a === 'newer' ? 1 : -1
        do {
          player = (player + shift + cast.length) % cast.length
        } while (player === party[0].id)
        audio.play('change')
        draw()
      },
      opts
    )
    function draw() {
      popup.querySelector('input').placeholder = cast[player][lang]
      const c = popup.querySelector('canvas').getContext('2d')
      c.clearRect(0, 0, 36, 42)
      drawActor(c, player, 18, 38, { pose: 'wave', flip: true })
    }
    draw()
  }
  function openPicker() {
    clearTimeout(deadline)
    deadline = setTimeout(() => fail('timeout'), 180000)
    picking = true
  }
  function launch(party) {
    if (!connection.send({ t: 'start', v: 1, party })) return fail('unavailable')
    go(party)
  }
  function message(packet) {
    if (retired || packet == null || typeof packet !== 'object' || typeof packet.t !== 'string') return
    if (active) {
      if (subscription) subscription.fn(packet)
      else if (buffer.length < 60) buffer.push(packet)
      return
    }
    if (!guest && packet.t === 'ready' && packet.v === 1 && !picking) {
      if (continuing) return launch(heroes)
      openPicker()
      showModal(
        tr('Partner connected', 'Партнёр здесь'),
        '<p role="status">' +
          tr(
            'Your partner is picking a hero. The game will start when they’re ready.',
            'Второй игрок выбирает героя. Как только он будет готов, вы попадёте на остров.'
          ) +
          '</p>',
        () => {},
        opts
      )
      connection.send({ t: 'pick', party: heroes })
    } else if (!guest && packet.t === 'confirm' && picking) {
      const party = partyFrom([heroes[0], packet.picked])
      if (!party) return fail('invalid')
      launch(party)
    } else if (guest && packet.t === 'pick' && !picking) {
      const party = partyFrom(packet.party)
      if (!party) return fail('invalid')
      openPicker()
      guestPicker(party)
    } else if (guest && packet.t === 'start' && packet.v === 1) {
      const party = partyFrom(packet.party)
      if (!party) return fail('invalid')
      go(party)
    }
  }
  function status(state, detail) {
    if (retired) return
    if (state === 'closed') {
      closed = true
      if (active) return subscription?.disconnect()
      fail(detail)
      return
    }
    if (state === 'waiting') {
      link = detail
      showModal(
        tr('Invite your partner', 'Пригласите партнёра'),
        '<p>' +
          tr(
            'Send this link privately. Keep this tab open. Your invitation expires in five minutes.',
            'Отправьте ссылку в личном сообщении и оставьте вкладку открытой. Ссылка действует пять минут.'
          ) +
          '</p>' +
          '<input id="invite-link" readonly spellcheck="false" aria-label="' +
          tr('Invitation link', 'Ссылка на игру') +
          '" value="' +
          safe(link) +
          '"><div class="buttons">' +
          btn('copy', tr('Copy link', 'Скопировать ссылку'), 'primary') +
          '</div><p class="link-state" role="status">' +
          tr('Waiting for player 2…', 'Ждём второго игрока…') +
          '</p>',
        async (a) => {
          if (a !== 'copy') return
          const input = popup.querySelector('input')
          const state = popup.querySelector('.link-state')
          try {
            await navigator.clipboard.writeText(link)
            state.textContent = tr('Copied. Waiting for player 2…', 'Скопировано. Ждём второго игрока…')
          } catch {
            input.select()
            input.setSelectionRange(0, input.value.length)
            state.textContent = tr('Select Copy in your browser.', 'Выберите «Копировать» в браузере.')
          }
        },
        opts
      )
      popup.querySelector('input').addEventListener('click', (e) => e.target.select())
    }
    if (state === 'open') {
      if (guest) connection.send({ t: 'ready', v: 1 })
      deadline = setTimeout(() => fail('timeout'), 12000)
    }
  }
  function connect() {
    showModal(
      tr('Connecting…', 'Подключаемся…'),
      '<p role="status">' +
        tr(
          'Keep this tab open while the devices connect.',
          'Оставьте вкладку открытой, пока устройства соединяются.'
        ) +
        '</p>',
      () => {},
      opts
    )
    audio.play('click')
    connection = openLink({ invite, onState: status, onMessage: message })
  }
  intro()
}
