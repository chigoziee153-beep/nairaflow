// Embed Metro's script and local fonts so the demo works on file:// and GitHub Pages.
import fs from 'node:fs'
const read = (p) => fs.readFileSync('dist/' + p, 'utf8')
const data = (path, mime) =>
  'data:' + mime + ';base64,' + fs.readFileSync('dist/' + path).toString('base64')
let html = read('index.html')
const script = html.match(/<script src="\/([^"]+)" defer><\/script>/)
if (!script) throw Error('Unexpected Expo export. Check dist/index.html.')
const js = read(script[1])
  .replace(/"\/(assets\/[^"]+?\.ttf)"/g, (_, p) => JSON.stringify(data(p, 'font/ttf')))
  .replace(/<\/script/gi, '<\\/script')
html = html
  .replace(script[0], () => '<script>' + js + '</script>')
  .replace('/favicon.ico', data('favicon.ico', 'image/x-icon'))
fs.mkdirSync('preview', { recursive: true })
fs.writeFileSync('preview/index.html', html)
