import { icon, safe } from './icons.js'
import { createAudio } from './audio.js'
export const $ = (sel) => document.querySelector(sel)
export const screen = $('#screen'),
  popup = $('#popup'),
  canvas = $('#scene')
export const audio = createAudio()
export const motion = matchMedia('(prefers-reduced-motion: reduce)')
export const touch = matchMedia('(pointer: coarse)')
export const repo = 'https://github.com/radmirbambo/brickmates'

export const store = {
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(key))
    } catch {
      return null
    }
  },
  put(key, obj) {
    try {
      localStorage.setItem(key, JSON.stringify(obj))
      return true
    } catch {
      return false
    }
  }
}
const languageFromURL = new URL(location.href).searchParams.get('lang')
export let lang = ['ru', 'en'].includes(languageFromURL)
  ? languageFromURL
  : store.get('brickmates.lang') === 'ru' ||
      (!store.get('brickmates.lang') && navigator.language.startsWith('ru'))
    ? 'ru'
    : 'en'
export let muted = !!store.get('brickmates.mute')
audio.mute(muted)
export function tr(en, ru) {
  return lang === 'ru' ? ru : en
}
function setLocale() {
  document.documentElement.lang = lang
  document.title = 'Brickmates · ' + tr('An island for two', 'Остров на двоих')
}
setLocale()
export function switchLang() {
  lang = tr('ru', 'en')
  setLocale()
  store.put('brickmates.lang', lang)
  if (languageFromURL) {
    const u = new URL(location.href)
    u.searchParams.set('lang', lang)
    history.replaceState(null, '', u)
  }
  audio.play('change')
}
export function toggleSound() {
  muted = !muted
  audio.mute(muted)
  store.put('brickmates.mute', muted)
  if (!muted) {
    audio.unlock()
    audio.play('change')
  }
}
export const btn = (act, body, cls = '', label = '', attr = '') =>
  '<button type="button" class="slab ' +
  cls +
  '" data-act="' +
  act +
  '" ' +
  (label ? 'aria-label="' + safe(label) + '" title="' + safe(label) + '" ' : '') +
  attr +
  '>' +
  body +
  '</button>'
export const square = (act, img, label, cls = '') => btn(act, icon(img), 'square ' + cls, label)
export const closeBtn = () => square('dismiss', 'close', tr('Close', 'Закрыть'), 'close')
export const github = () =>
  '<a class="slab" id="stars" href="' +
  repo +
  '" target="_blank" rel="noopener noreferrer">' +
  icon('star') +
  tr('Star on GitHub', 'Звезда на GitHub') +
  '</a>'
export function toolRow(inGame = false) {
  $('#tools').innerHTML =
    (!inGame ? btn('lang', icon('globe') + tr('EN', 'RU'), '', tr('Русский', 'English'), 'id="lang"') : '') +
    square(
      'sound',
      muted ? 'mute' : 'sound',
      muted ? tr('Turn sound on', 'Включить звук') : tr('Mute', 'Выключить звук')
    ) +
    (inGame ? square('pause', 'pause', tr('Pause', 'Пауза')) : '')
}
let toastTimer
export function toast(text, ms = 2400) {
  const el = $('#toast')
  if (!el) return
  clearTimeout(toastTimer)
  el.textContent = text
  el.classList.toggle('show', !!text)
  if (text) toastTimer = setTimeout(() => el.classList.remove('show'), ms)
}
let onAction = null,
  onDismiss = null,
  closeAllowed = false
export function showModal(
  title,
  content,
  handler,
  { onClose = null, closable = true, cls = '', focus = '[autofocus]' } = {}
) {
  toast('')
  popup.className = 'panel ' + cls
  popup.innerHTML =
    '<div class="paper">' +
    (closable ? closeBtn() : '') +
    '<h2 id="popup-title">' +
    safe(title) +
    '</h2>' +
    content +
    '</div>'
  onAction = handler
  onDismiss = onClose
  closeAllowed = closable
  if (!popup.open) popup.showModal()
  popup.scrollTop = 0
  ;(
    popup.querySelector(focus) ||
    popup.querySelector('.buttons button:not(:disabled)') ||
    popup.querySelector('button:not(.close)') ||
    popup
  ).focus({ preventScroll: true })
}
export function hideModal() {
  onAction = null
  onDismiss = null
  closeAllowed = false
  popup.close()
  popup.replaceChildren()
}
export function closeModal() {
  if (!popup.open || !closeAllowed) return
  const done = onDismiss
  audio.play('back')
  hideModal()
  done?.()
}
popup.addEventListener('cancel', (e) => {
  e.preventDefault()
  closeModal()
})
popup.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]')
  if (el) {
    if (el.dataset.act === 'dismiss') closeModal()
    else onAction?.(el.dataset.act, el)
  } else if (e.target === popup) {
    const r = popup.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeModal()
  }
})
export const keyCap = (t) => '<kbd>' + safe(t) + '</kbd>'
export function instructions() {
  return (
    '<div class="keys"><span>' +
    tr('Player 1', 'Игрок 1') +
    '</span>' +
    keyCap('W A S D') +
    keyCap('E') +
    '<span>' +
    tr('Player 2', 'Игрок 2') +
    '</span>' +
    keyCap('← ↑ ↓ →') +
    keyCap('Enter') +
    '</div>' +
    '<p>' +
    tr(
      'Move with the keys on the left. Use the key on the right to interact. Stand close and press it for a hug.',
      'В середине — клавиши движения, справа — действие. Подойдите друг к другу и нажмите действие, чтобы обняться.'
    ) +
    '</p>' +
    '<p>' +
    tr(
      'Or tap a hero, then tap where to go. Tap an object to walk up and use it. You can switch heroes while they move.',
      'Можно и без клавиатуры. Коснитесь героя, затем места или предмета. Герой подойдёт и всё сделает. Пока он идёт, можно выбрать второго.'
    ) +
    '</p>'
  )
}
export function help(after) {
  showModal(
    tr('How to play', 'Как играть'),
    instructions() + '<div class="buttons">' + btn('ok', tr('Got it', 'Понятно'), 'primary') + '</div>',
    () => closeModal(),
    { onClose: after, cls: 'help' }
  )
}
