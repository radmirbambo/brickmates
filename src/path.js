import { W, H, legal, point, distance, clamp } from './world.js'
const cell = 2,
  width = W / cell,
  height = H / cell,
  count = width * height
const offsets = [1, -1, width, -width, width + 1, width - 1, 1 - width, -1 - width]
const xOf = (i) => (i % width) * cell,
  yOf = (i) => Math.floor(i / width) * cell
const index = (p) => Math.round(p.y / cell) * width + Math.round(p.x / cell)
const pos = (i) => point(xOf(i), yOf(i))
const graphs = new Map()
function graph(step) {
  const key = step < 2 ? 0 : step > 2 ? 3 : 2
  if (graphs.has(key)) return graphs.get(key)
  const available = new Uint8Array(count)
  const links = new Uint8Array(count)
  for (let i = 0; i < count; i++) available[i] = Number(legal(xOf(i), yOf(i), key))
  for (let i = 0; i < count; i++)
    if (available[i]) {
      for (let j = 0; j < 8; j++) {
        const to = i + offsets[j]
        if (!available[to]) continue
        if (
          j > 3 &&
          (!available[i + (offsets[j] > 0 ? width : -width)] ||
            !available[i + (offsets[j] === width + 1 || offsets[j] === 1 - width ? 1 : -1)])
        )
          continue
        links[i] |= 1 << j
      }
    }
  graphs.set(key, { available, links })
  return { available, links }
}
function visible(from, to, step) {
  const n = Math.ceil(distance(from, to) / 2)
  for (let i = 1; i <= n; i++)
    if (!legal(from.x + ((to.x - from.x) * i) / n, from.y + ((to.y - from.y) * i) / n, step)) return false
  return true
}
// The board is small enough for a single breadth-first flood. A missed click
// resolves to the closest reachable patch on the current side of the water.
export function route(from, target, step) {
  const goal = point(clamp(target.x, 0, W - 1), clamp(target.y, 0, H - 1))
  if (visible(from, goal, step)) return [goal]
  const { available, links } = graph(step)
  let start = index(from)
  if (!available[start] || !visible(from, pos(start), step)) {
    const origin = start
    start = undefined
    // Narrow strips between a crate and the dock can be thinner than a cell.
    for (let r = 1; r <= 6 && start === undefined; r++) {
      let min = Infinity
      for (let x = -r; x <= r; x++)
        for (let y = -r; y <= r; y++) {
          const i = origin + x + y * width
          if (Math.max(Math.abs(x), Math.abs(y)) !== r || !available[i]) continue
          const d = distance(from, pos(i))
          if (d < min && visible(from, pos(i), step)) {
            start = i
            min = d
          }
        }
    }
  }
  if (start === undefined) return []
  const prev = new Int32Array(count),
    queue = new Int32Array(count)
  prev[start] = -1
  queue[0] = start
  let n = 1,
    best = start,
    d = Infinity
  for (let j = 0; j < n; j++) {
    const i = queue[j]
    const err = (xOf(i) - goal.x) ** 2 + (yOf(i) - goal.y) ** 2
    if (err < d) {
      best = i
      d = err
      if (d <= 4) break
    }
    const mask = links[i]
    for (let k = 0; k < 8; k++) {
      if (!(mask & (1 << k))) continue
      const next = i + offsets[k]
      if (prev[next]) continue
      prev[next] = i
      queue[n++] = next
    }
  }
  const path = []
  for (let i = best; i !== start; i = prev[i]) path.push(pos(i))
  if (distance(from, pos(start)) > 0.01) path.push(pos(start))
  if (!path.length) return []
  const out = []
  let cursor = from
  for (let i = path.length - 1; i >= 0; ) {
    let j = i
    while (j > 0 && visible(cursor, path[j - 1], step)) j--
    cursor = path[j]
    out.push(cursor)
    i = j - 1
  }
  if (distance(cursor, goal) > 0.01 && legal(goal.x, goal.y, step) && visible(cursor, goal, step))
    out.push(goal)
  return out
}
