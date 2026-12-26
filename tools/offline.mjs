// A self-contained HTML download. Normal play uses native modules, no build step.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const read = (p) => readFile(p, 'utf8')
const inline = async (file, type) => 'data:' + type + ';base64,' + (await readFile(file)).toString('base64')
let html = await read('index.html')
const styles = [...html.matchAll(/<link\b[^>]*rel="stylesheet"\s+href="([^"]+)"[^>]*>/g)]
const css = (await Promise.all(styles.map((s) => read(s[1])))).join('\n')
html = html
  .replace(/<link[^>]*rel="(?:preload|stylesheet)"[^>]*>/gs, '')
  .replace('</head>', () => '<style>' + css + '</style>\n</head>')
for (const [file, type] of [
  ['assets/fonts/PixelifySans.ttf', 'font/ttf'],
  ['assets/fonts/Onest.ttf', 'font/ttf'],
  ['assets/heart.svg', 'image/svg+xml'],
  ['assets/shore.webp', 'image/webp'],
  ['assets/shore-phone.webp', 'image/webp']
])
  html = html.replaceAll(file, await inline(file, type))
const script = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  write: false,
  format: 'esm',
  target: 'es2022',
  minify: true
})
const credits = await Promise.all(
  ['onest', 'pixelify'].map((name) => read('assets/fonts/' + name + '-OFL.txt'))
)
credits.unshift(await read('LICENSE'))
const code = script.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
html = html
  .replace(
    /<script\b[^>]*src="src\/main\.js"[^>]*><\/script>/,
    () => '<script type="module">' + code + '</script>'
  )
  .replace(
    '</body>',
    () => '<script type="text/plain" id="licenses">' + credits.join('\n') + '</script>\n</body>'
  )
if (!html.includes(code) || !html.includes('data:font/ttf') || html.includes('src/main.js'))
  throw Error('Incomplete HTML bundle')
await mkdir('dist', { recursive: true })
await writeFile('dist/brickmates.html', html)
console.log('Offline game written to dist/brickmates.html')
