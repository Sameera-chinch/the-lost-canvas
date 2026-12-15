import { recipient } from './recipient.js'
import fs from 'node:fs'
const dir = process.argv[2]
const read = (name) => fs.readFileSync(dir + '/' + name, 'utf8')
const html = read('legacy.html')
const css = read(html.match(/href="(\.\/assets\/.*?css)"/)[1]).replace(
  /url\(\.\/(cover-[^)]+)\)/g,
  (_, file) =>
    'url(data:image/png;base64,' +
    fs.readFileSync(dir + '/assets/' + file).toString('base64') +
    ')',
)
const js = read(html.match(/src="(\.\/assets\/.*?js)"/)[1]).replace(
  /<\/script/gi,
  '<\\/script',
)
const standalone = html
  .replace(/<script type="module".*?<\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace('</body>', () => '<script type="module">' + js + '</script></body>')
if (dir === 'dist' && recipient && standalone.includes(recipient))
  throw Error('Unexpected birthday content')
fs.writeFileSync(dir + '/Play.html', standalone)

