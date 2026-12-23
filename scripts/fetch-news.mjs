// Fetches every source and writes public/news.json.
// Set SITE_URL to carry over stories from the currently published site.
import { readFile, writeFile } from 'node:fs/promises'
import { parseFeed } from './lib/feed.mjs'
import { mergeArticles } from './lib/merge.mjs'
import { addPhotos } from './lib/photos.mjs'

const root = new URL('../', import.meta.url)
const sources = JSON.parse(await readFile(new URL('src/config/sources.json', root), 'utf8'))
const USER_AGENT = 'UnfilteredNepalBot/1.0 (news headline aggregator)'

async function get(url, headers = {}, retried = false) {
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, ...headers },
    signal: AbortSignal.timeout(20000),
  })
  // Wait and try once more when a server asks us to slow down.
  const wait = Number(response.headers.get('retry-after'))
  if (response.status === 429 && wait > 0 && wait <= 60 && !retried) {
    await new Promise((resolve) => setTimeout(resolve, wait * 1000))
    return get(url, headers, true)
  }
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.text()
}

async function previousArticles() {
  if (!process.env.SITE_URL) return []
  try {
    const url = `${process.env.SITE_URL.replace(/\/$/, '')}/news.json`
    return JSON.parse(await get(url)).articles ?? []
  } catch (error) {
    console.warn(`No previously published news: ${error.message}`)
    return []
  }
}

const results = await Promise.all(
  sources.map(async (source) => {
    try {
      const articles = parseFeed(await get(source.url), source)
      console.log(`${articles.length ? 'ok   ' : 'EMPTY'} ${source.name}: ${articles.length}`)
      return articles
    } catch (error) {
      console.warn(`FAIL  ${source.name}: ${error.cause?.code ?? error.message}`)
      return []
    }
  })
)

const fresh = results.flat()
// Failing here leaves the last good deployment online.
if (fresh.length === 0) {
  console.error('No feed returned any article; not writing news.json.')
  process.exit(1)
}

const previous = await previousArticles()
const articles = mergeArticles(fresh, previous, new Set(sources.map((s) => s.id)))
if (articles.length === 0) {
  console.error('No article from the last 7 days; not writing news.json.')
  process.exit(1)
}
await addPhotos(articles, {
  previous,
  getJson: async (url, headers) => JSON.parse(await get(url, headers)),
  braveKey: process.env.BRAVE_API_KEY,
  braveLimit: Number(process.env.BRAVE_MAX_SEARCHES || 1),
  blockedHosts: sources.map((s) => new URL(s.url).hostname.replace(/^(www|english)\./, '')),
})
await writeFile(
  new URL('public/news.json', root),
  JSON.stringify({ generatedAt: new Date().toISOString(), articles })
)
console.log(`Wrote ${articles.length} articles.`)
