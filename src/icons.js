const shapes = {
  play: 'M4 2h2v1h2v1h2v1h2v1h2v4h-2v1h-2v1H8v1H6v1H4z',
  sound:
    'M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1zM10 5h1v1h1v4h-1v1h-1zM12 2h1v1h1v2h1v6h-1v2h-1v1h-1v-2h1V4h-1z',
  mute: 'M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1zM10 5h2v1h1V5h2v2h-1v2h1v2h-2v-1h-1v1h-2V9h1V7h-1z',
  help: 'M5 1h6v1h2v5h-1v1h-2v1H9v1H6V7h2V6h2V4H6v2H3V3h1V2h1zM6 12h3v3H6z',
  right: 'M4 2h3v1h1v1h1v1h1v1h1v1h1v2h-1v1h-1v1H9v1H8v1H7v1H4v-3h1v-1h1V9h1V7H6V6H5V5H4z',
  left: 'M12 2H9v1H8v1H7v1H6v1H5v1H4v2h1v1h1v1h1v1h1v1h1v1h3v-3h-1v-1h-1V9H9V7h1V6h1V5h1z',
  back: 'M7 1h2v3H8v1H7v1h8v4H7v1h1v1h1v3H7v-1H6v-1H5v-1H4v-1H3v-1H2V9H1V7h1V6h1V5h1V4h1V3h1V2h1z',
  close:
    'M2 2h3v1h1v1h1v1h2V4h1V3h1V2h3v3h-1v1h-1v1h-1v2h1v1h1v1h1v3h-3v-1h-1v-1H9v-1H7v1H6v1H5v1H2v-3h1v-1h1V9h1V7H4V6H3V5H2z',
  pause: 'M3 2h4v12H3zM9 2h4v12H9z',
  star: 'M7 1h2v2h1v2h5v2h-1v1h-1v1h-1v2h1v4h-2v-1h-1v-1H9v-1H7v1H6v1H5v1H3v-4h1V9H3V8H2V7H1V5h5V3h1z',
  heart: 'M2 2h4v1h1v1h2V3h1V2h4v1h1v1h1v5h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V4h1V3h1z',
  note: 'M5 2h4V1h6v11h-1v1h-3v-1h-1v-2h1V9h2V5H9v1H7v7H6v1H5v1H2v-1H1v-3h1v-1h3z',
  download: 'M6 1h4v5h3v2h-2v2H9v2H7v-2H5V8H3V6h3zM1 11h2v2h10v-2h2v4H1z',
  check:
    'M1 7h3v1h1v1h1V8h1V7h1V6h1V5h1V4h1V3h1V2h3v3h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H5v-1H4v-1H3v-1H2V9H1z',
  swap: 'M1 4h9V1h2v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-2V7H1zM15 12H6v3H4v-1H3v-1H2v-1H1v-2h1V9h1V8h1V7h2v2h9z',
  home: 'M7 1h2v1h2v2h2v2h2v3h-2v6H9v-5H7v5H3V9H1V6h2V4h2V2h2z',
  redo: 'M5 1h6v1h2v2h2v8h-2v2h-2v1H5v-1H3v-2h4v1h3v-1h2v-2h1V6h-1V4h-2V3H6v1H5v1h3v3H1V1h2v2h1V2h1z',
  box: 'M6 1h4v3h4v2h1v8H1V6h1V4h4zM3 7v4h3V7zm7 0v4h3V7zM7 4v9h2V4z',
  globe:
    'M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2zM7 3v4h2V3zM5 4H4v1H3v2h2zm6 0v3h2V5h-1V4zM7 9v4h2V9zM3 9v2h1v1h1V9zm8 0v3h1v-1h1V9z',
  pencil: 'M11 1h2v1h1v1h1v2h-1v1h-1v1l-4-4h1V2h1zM8 4l4 4-6 6-5 1 1-5zM3 11v2h2z',
  camera: 'M5 2h6v2h4v10H1V4h4zM6 6v1H5v4h1v1h4v-1h1V7h-1V6zm1 2h2v2H7z',
  sun: 'M7 0h2v3H7zM7 13h2v3H7zM0 7h3v2H0zM13 7h3v2h-3zM2 2h2v2H2zM12 2h2v2h-2zM2 12h2v2H2zM12 12h2v2h-2zM6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z',
  map: 'M1 3l5-2 5 2 4-2v12l-4 2-5-2-5 2zm4 1-2 1v7l2-1zm5 1L7 4v7l3 1zm3-1-1 1v7l1-1z'
}
export const icon = (key, cls = '') =>
  '<svg class="i ' +
  cls +
  '" aria-hidden="true" width="20" height="20" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="' +
  shapes[key] +
  '" fill="currentColor" fill-rule="evenodd"/></svg>'
export const safe = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]
  )
