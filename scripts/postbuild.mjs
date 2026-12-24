// GitHub Pages only serves real files, so give every route its own index.html.
// With SITE_URL set, also writes canonical/social tags, sitemap and robots.txt.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { headlineList, siteJsonLd } from './lib/seo.mjs'

const dist = new URL('../dist/', import.meta.url)
const site = process.env.SITE_URL?.replace(/\/$/, '')
// [title, description]; the home page keeps the description in index.html.
const routes = {
  '': ['Unfiltered Nepal | अनफिल्टर्ड नेपाल'],
  politics: ['राजनीति | Unfiltered Nepal', 'नेपालको राजनीति, संसद् र सरकारका ताजा समाचार शीर्षक, मूल स्रोतको लिङ्कसहित। Nepal politics headlines.'],
  business: ['अर्थ | Unfiltered Nepal', 'अर्थतन्त्र, बैंक, शेयर बजार र व्यापारका ताजा समाचार शीर्षक। Nepal business and economy headlines.'],
  sports: ['खेलकुद | Unfiltered Nepal', 'क्रिकेट, फुटबल र अन्य खेलका ताजा समाचार शीर्षक। Nepal sports headlines.'],
  tech: ['प्रविधि | Unfiltered Nepal', 'प्रविधि, इन्टरनेट र ग्याजेटका ताजा समाचार शीर्षक। Technology news from Nepali outlets.'],
  world: ['विश्व | Unfiltered Nepal', 'विश्वका ताजा समाचार शीर्षक, नेपाली सञ्चारमाध्यमबाट। World news headlines from Nepali outlets.'],
  entertainment: ['मनोरञ्जन | Unfiltered Nepal', 'चलचित्र, सङ्गीत र कलाका ताजा समाचार शीर्षक। Nepali film, music and entertainment headlines.'],
  health: ['स्वास्थ्य | Unfiltered Nepal', 'स्वास्थ्य, अस्पताल र रोगसम्बन्धी ताजा समाचार शीर्षक। Nepal health headlines.'],
  general: ['समाज | Unfiltered Nepal', 'समाज, शिक्षा र जनजीवनका ताजा समाचार शीर्षक। Nepal society headlines.'],
  about: ['हाम्रो बारेमा | Unfiltered Nepal', 'अनफिल्टर्ड नेपाल के हो, समाचार कहाँबाट आउँछन् र हाम्रो गोपनीयता नीति। About Unfiltered Nepal.'],
  saved: ['सुरक्षित समाचार | Unfiltered Nepal', 'तपाईंले सुरक्षित गरेका समाचार। Your saved stories.'],
}
// Pages that list stories, and so get headlines in their HTML.
const feeds = Object.keys(routes).filter((r) => r !== 'about' && r !== 'saved')

const csp =
  "default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com; img-src 'self' data: https://upload.wikimedia.org https://thumb.wikimedia.org https://imgs.search.brave.com; style-src 'self' 'unsafe-inline'; base-uri 'self'; object-src 'none'"
const template = (await readFile(new URL('index.html', dist), 'utf8')).replace(
  '<meta charset="UTF-8" />',
  `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`
)
const homeDescription = template.match(/name="description" content="([^"]*)"/)?.[1] ?? ''
const sources = JSON.parse(await readFile(new URL('../src/config/sources.json', import.meta.url), 'utf8'))
// Missing when the build runs without fetching first, as in CI.
const articles = await readFile(new URL('news.json', dist), 'utf8').then(
  (text) => JSON.parse(text).articles,
  () => []
)
const base = `${(process.env.BASE_PATH ?? '').replace(/\/$/, '')}/`
const sections = feeds.map((r) => [r ? `${base}${r}/` : base, r ? routes[r][0].split(' | ')[0] : 'गृहपृष्ठ'])

function page(route, [title, description = homeDescription]) {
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
  if (site && !route) tags.push(siteJsonLd(site))

  const stories = route ? articles.filter((a) => a.category === route) : articles
  const body =
    feeds.includes(route) && stories.length
      ? headlineList(title.split(' | ')[0], stories, sources, sections)
      : ''

  // Replacements are functions so that "$" in a headline is not treated specially.
  return template
    .replace(/<title>.*<\/title>/, () => `<title>${title}</title>`)
    .replace(/(name="description" content=")[^"]*"/, (_, start) => `${start}${description}"`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
    .replace('</head>', () => `  ${tags.join('\n    ')}\n  </head>`)
}

for (const [route, meta] of Object.entries(routes)) {
  const dir = new URL(route ? `${route}/` : './', dist)
  await mkdir(dir, { recursive: true })
  await writeFile(new URL('index.html', dir), page(route, meta))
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
