// Fetches every source and writes public/news.json.
// Set SITE_URL to carry over stories from the currently published site.
import { readFile, writeFile } from 'node:fs/promises'
import { parseFeed } from './lib/feed.mjs'
import { mergeArticles } from './lib/merge.mjs'

const root = new URL('../', import.meta.url)
const sources = JSON.parse(await readFile(new URL('src/config/sources.json', root), 'utf8'))
const USER_AGENT = 'UnfilteredNepalBot/1.0 (news headline aggregator)'

async function get(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(20000),
  })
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

const articles = mergeArticles(fresh, await previousArticles(), new Set(sources.map((s) => s.id)))
if (articles.length === 0) {
  console.error('No article from the last 7 days; not writing news.json.')
  process.exit(1)
}
await writeFile(
  new URL('public/news.json', root),
  JSON.stringify({ generatedAt: new Date().toISOString(), articles })
)
console.log(`Wrote ${articles.length} articles.`)
