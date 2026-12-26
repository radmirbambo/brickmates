// Each running island remembers the exact save it last read or wrote. A stale
// tab must never overwrite a newer island, even on pagehide or returning home.
export const saveKey = 'brickmates.story.v1'
export function readSave(fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(saveKey))
  } catch {
    return fallback
  }
}
export function makeWriter() {
  let expected
  try {
    expected = localStorage.getItem(saveKey)
  } catch {
    return () => 'blocked'
  }
  return (state) => {
    try {
      if (localStorage.getItem(saveKey) !== expected) return 'changed'
      const text = JSON.stringify(state)
      localStorage.setItem(saveKey, text)
      expected = text
      return 'saved'
    } catch {
      return 'blocked'
    }
  }
}
