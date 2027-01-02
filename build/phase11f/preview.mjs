import {createServer} from 'node:http'
import {createReadStream, readFileSync, statSync} from 'node:fs'

const files = new Map([
  ['/img/send2note-share-v1.png', ['../../SendToNote/public/img/send2note-share-v1.png', 'image/png']],
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/send2note.svg', ['../../SendToNote/public/send2note.svg', 'image/svg+xml']]
])
for (const shape of ['wide','portrait','mix-wide','mix-portrait']) {
  for (const [ext,type] of [['mp4','video/mp4'],['png','image/png']]) {
    if (shape.startsWith('mix-') && ext === 'png') continue
    files.set('/'+shape+'.'+ext, ['../send2note-'+shape+'.'+ext,type])
  }
}

createServer((req,res) => {
  if (req.url === '/share' && ['GET','HEAD'].includes(req.method)) {
    const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
    const page = read('../../SendToNote/public/index.html')
    const og = name => page.match(new RegExp('<meta property="og:' + name + '" content="([^"]+)">'))?.[1]
    const fields = {title:og('title'),description:og('description'),alt:og('image:alt'),
      path: new URL(og('image') || '/', 'https://send2note.com').pathname}
    const html = read('share.html').replace(/{{(\w+)}}/g, (_,key) => fields[key] || '')
    return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(html)
  }
  const entry = files.get(req.url)
  if (!entry || !['GET','HEAD'].includes(req.method)) return res.writeHead(404).end()
  const path = new URL(entry[0],import.meta.url)
  const stat = statSync(path,{throwIfNoEntry:false})
  if (!stat) return res.writeHead(404).end()
  const size = stat.size
  const range = req.headers.range
  let start = 0, end = size-1
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range)
    if (!match || (!match[1] && !match[2])) return res.writeHead(416,{'Content-Range':'bytes */'+size}).end()
    start = match[1] ? Number(match[1]) : Math.max(0,size-Number(match[2]))
    if (match[1] && match[2]) end = Math.min(end,Number(match[2]))
    if (start>end) return res.writeHead(416,{'Content-Range':'bytes */'+size}).end()
    res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`)
  }
  res.writeHead(range?206:200,{'Accept-Ranges':'bytes','Content-Type':entry[1],
    'Content-Length':end-start+1,'Cache-Control':'no-store'})
  if (req.method==='HEAD') return res.end()
  const stream = createReadStream(path,{start,end})
  res.on('close',()=>stream.destroy())
  stream.on('error',()=>res.destroy()).pipe(res)
}).listen(8799,'127.0.0.1',()=>console.log('http://127.0.0.1:8799/'))
