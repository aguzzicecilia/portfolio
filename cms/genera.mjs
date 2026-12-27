// Legge Sanity e scrive nel sito quello che i social e Google leggono senza eseguire script:
// titolo, descrizione e immagine di condivisione, una pagina per ogni progetto (projects/<nome>/) e content.json di riserva.
// Lo lancia GitHub una volta al giorno e a ogni aggiornamento del codice.
import fs from 'node:fs'
import path from 'node:path'
const root = path.join(import.meta.dirname, '..')
const base = 'https://aguzzicecilia.github.io/portfolio/'
const file = path.join(root, 'index.html')
let html = fs.readFileSync(file, 'utf8')
const id = html.match(/const SANITY='([a-z0-9]+)'/)[1]
const query = html.match(/const QUERY=`([\s\S]*?)`;/)[1]
const shape = new Function('return (' + html.match(/function shape\(d\)\{[\s\S]*?\n\}/)[0] + ')')()
const raw = process.env.PROVA
  ? JSON.parse(fs.readFileSync(process.env.PROVA, 'utf8'))
  : await fetch(`https://${id}.api.sanity.io/v2025-02-19/data/query/production?perspective=published&query=${encodeURIComponent(query)}`).then((r) => {
      if (!r.ok) throw Error('Sanity ' + r.status)
      return r.json()
    })
if (!raw.result?.settings || !raw.result.home) throw Error('Contenuti incompleti: non aggiorno')
const d = shape(raw.result)
const {name, tab, description, favicon, share} = d.settings
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const social = (u) => u && u.split('?')[0] + '?w=1200&h=630&fit=crop&fm=jpg&q=85'
const icon = favicon && (favicon.endsWith('.svg') ? favicon : favicon + '?w=128&h=128&fit=crop')
const tags = ({title, text, image, url}) =>
  [
    text && `<meta name="description" content="${esc(text)}">`,
    `<link rel="canonical" href="${esc(url)}">`,
    icon && `<link rel="icon" href="${esc(icon)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    text && `<meta property="og:description" content="${esc(text)}">`,
    image && `<meta property="og:image" content="${esc(image)}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">`,
  ]
    .filter(Boolean)
    .join('\n')
const home = tab || name
html = html
  .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(home)}</title>`)
  .replace(/<!-- condivisione -->[\s\S]*?<!-- \/condivisione -->/, () => `<!-- condivisione -->\n${tags({title: home, text: description, image: social(share), url: base})}\n<!-- /condivisione -->`)
fs.writeFileSync(file, html)
fs.writeFileSync(path.join(root, 'content.json'), JSON.stringify(d, null, 1) + '\n')
let n = 0
for (const p of d.projects) {
  if (!p.blocks || !/^[a-z0-9-]+$/i.test(p.id)) continue
  const i = p.blocks[0].items[0]
  const title = p.tab || `${name} – ${p.full}`
  const dir = path.join(root, 'projects', p.id)
  fs.mkdirSync(dir, {recursive: true})
  fs.writeFileSync(
    path.join(dir, 'index.html'),
    `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
${tags({title, text: p.heading || description, image: social(i.poster || i.image), url: `${base}projects/${p.id}/`})}
<script>location.replace('../../#${p.id}')</script>
</head>
<body><a href="../../#${p.id}">${esc(title)}</a></body>
</html>
`,
  )
  n++
}
console.log(`Aggiornato: home e ${n} progetti`)
