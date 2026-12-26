import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { extname, resolve, sep } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const base = process.env.DIST === '1' ? resolve(root, 'dist') + sep : root
const port = Number(process.env.PORT || 4173)
const media = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.txt': 'text/plain',
  '.webmanifest': 'application/manifest+json',
  '.ico': 'image/x-icon',
  '.zip': 'application/zip'
}
export const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    const file = resolve(base, '.' + (path.endsWith('/') ? path + 'index.html' : path))
    const rel = file.slice(base.length)
    if (
      !file.startsWith(base) ||
      !/^(?:index\.html|style\.css|manifest\.webmanifest|sw\.js|src\/|assets\/|tests\/(?:audio|duet|roof|mosaic)|vendor\/|brickmates\.zip)/.test(
        rel
      ) ||
      !media[extname(file)]
    )
      throw Error()
    const data = await readFile(file)
    res.writeHead(200, {
      'Content-Type': media[extname(file)],
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    })
    res.end(data)
  } catch {
    res.writeHead(404)
    res.end('Not found')
  }
}).listen(port, '127.0.0.1', () => console.log('Brickmates · http://127.0.0.1:' + server.address().port))
