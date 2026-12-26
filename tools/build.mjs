import { cp, mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
await mkdir('dist', { recursive: true })
for (const path of ['index.html', 'style.css', 'src', 'assets', 'LICENSE', 'CREDITS.md']) {
  await cp(path, 'dist/' + path, { recursive: true, filter: (path) => !path.endsWith('.png') })
}
await writeFile('dist/.nojekyll', '')
