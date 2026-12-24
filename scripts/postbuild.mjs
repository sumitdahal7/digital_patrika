// GitHub Pages only serves real files, so give every route its own index.html.
// With SITE_URL set, also writes canonical/social tags, sitemap and robots.txt.
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const dist = new URL('../dist/', import.meta.url)
const site = process.env.SITE_URL?.replace(/\/$/, '')
const routes = {
  '': 'Unfiltered Nepal | अनफिल्टर्ड नेपाल',
  politics: 'राजनीति | Unfiltered Nepal',
  business: 'अर्थ | Unfiltered Nepal',
  sports: 'खेलकुद | Unfiltered Nepal',
  tech: 'प्रविधि | Unfiltered Nepal',
  world: 'विश्व | Unfiltered Nepal',
  entertainment: 'मनोरञ्जन | Unfiltered Nepal',
  health: 'स्वास्थ्य | Unfiltered Nepal',
  general: 'समाज | Unfiltered Nepal',
  about: 'हाम्रो बारेमा | Unfiltered Nepal',
  saved: 'सुरक्षित समाचार | Unfiltered Nepal',
}

const csp =
  "default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com; img-src 'self' data: https://upload.wikimedia.org https://thumb.wikimedia.org https://imgs.search.brave.com; style-src 'self' 'unsafe-inline'; base-uri 'self'; object-src 'none'"
const template = (await readFile(new URL('index.html', dist), 'utf8')).replace(
  '<meta charset="UTF-8" />',
  `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`
)
const description = template.match(/name="description" content="([^"]*)"/)?.[1] ?? ''

function page(route, title) {
  const tags = [
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Unfiltered Nepal" />',
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
  ]
  if (site) {
    const url = `${site}/${route ? `${route}/` : ''}`
    tags.push(
      `<link rel="canonical" href="${url}" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:image" content="${site}/og.png" />`,
      '<meta name="twitter:card" content="summary_large_image" />'
    )
  }
  if (route === 'saved') tags.push('<meta name="robots" content="noindex" />')
  return template
    .replace(/<title>.*<\/title>/, `<title>${title}</title>`)
    .replace('</head>', `  ${tags.join('\n    ')}\n  </head>`)
}

for (const [route, title] of Object.entries(routes)) {
  const dir = new URL(route ? `${route}/` : './', dist)
  await mkdir(dir, { recursive: true })
  await writeFile(new URL('index.html', dir), page(route, title))
}
await writeFile(new URL('404.html', dist), template)

if (site) {
  const urls = Object.keys(routes)
    .filter((r) => r !== 'saved')
    .map((r) => `  <url><loc>${site}/${r ? `${r}/` : ''}</loc></url>`)
  await writeFile(
    new URL('sitemap.xml', dist),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
  )
  await writeFile(new URL('robots.txt', dist), `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`)
}
