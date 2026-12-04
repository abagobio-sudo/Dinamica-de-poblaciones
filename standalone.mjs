import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const directory = resolve('dist')
let html = await readFile(resolve(directory, 'index.html'), 'utf8')
const script = html.match(/<script type="module"[^>]+src="\.\/([^"]+)"[^>]*><\/script>/)
const style = html.match(/<link rel="stylesheet"[^>]+href="\.\/([^"]+)"[^>]*>/)
if (!script || !style) throw new Error('Ejecuta npm run build antes de generar la previsualización.')

const js = await readFile(resolve(directory, script[1]), 'utf8')
const css = await readFile(resolve(directory, style[1]), 'utf8')
const license = await readFile(resolve('src/scene/THREE-LICENSE.txt'), 'utf8')
html = html
  .replace(script[0], () => '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(style[0], () => '<style>' + css + '</style>')
html = html.replace('</head>', () => '<!-- Three.js\n' + license + '\n-->\n</head>')
await writeFile(resolve(process.argv[2] ?? 'dist/EcoLab-F04a3.html'), html)

