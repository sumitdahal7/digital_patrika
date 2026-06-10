import { XMLParser } from 'fast-xml-parser'
import type { NewsItem, NewsSource } from '@/types/news'

// In dev, Vite middleware handles /api/rss-proxy (no CORS, Node fetches directly).
// In production builds, corsproxy.io is used — works from real browsers.
const PROXY_URL =
  import.meta.env.DEV
    ? '/api/rss-proxy?url='
    : 'https://corsproxy.io/?'

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  isArray: (name) => ['item', 'entry'].includes(name),
})

interface RssMediaContent {
  '@_url'?: string
}

interface RssItem {
  title?: string | Record<string, unknown>
  description?: string | Record<string, unknown>
  link?: string | Record<string, unknown>
  pubDate?: string
  'media:content'?: RssMediaContent | RssMediaContent[]
  'media:thumbnail'?: RssMediaContent
  enclosure?: { '@_url'?: string }
  content?: string
  summary?: string
}

function extractImageUrl(item: RssItem): string | null {
  const mc = item['media:content']
  if (mc) {
    const first = Array.isArray(mc) ? mc[0] : mc
    if (first?.['@_url']) return first['@_url']
  }
  if (item['media:thumbnail']?.['@_url']) {
    return item['media:thumbnail']['@_url']
  }
  if (item.enclosure?.['@_url']) {
    return item.enclosure['@_url']
  }
  const html = typeof item.description === 'string' ? item.description : ''
  const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["']/)
  return imgMatch?.[1] ?? null
}

function toText(value: unknown): string {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    if (typeof obj['#text'] === 'string') return obj['#text']
    if (typeof obj._text === 'string') return obj._text
  }
  return ''
}

function detectCategory(title: string, description: string): import('@/types/news').Category {
  // \b only works for ASCII chars; Devanagari is \W so use plain substring regex for Nepali
  const text = `${title} ${description}`.toLowerCase()

  const en = (re: RegExp) => re.test(text)
  const ne = (...words: string[]) => words.some((w) => text.includes(w))

  if (
    en(/\b(sports?|cricket|football|soccer|tennis|ipl|cwc|athletics|tournament|match|goal|wicket)\b/) ||
    ne('खेल', 'क्रिकेट', 'फुटबल', 'टेनिस', 'ब्याडमिन्टन', 'खेलाडी', 'स्वर्ण', 'रजत')
  ) return 'sports'

  if (
    en(/\b(tech|technology|software|app|digital|cyber|internet|ai|smartphone|computer|startup|innovation)\b/) ||
    ne('प्रविधि', 'डिजिटल', 'एआई', 'सफ्टवेयर', 'इन्टरनेट', 'कम्प्युटर', 'साइबर')
  ) return 'tech'

  if (
    en(/\b(business|economy|market|trade|stock|finance|investment|bank|gdp|inflation|economic|budget|revenue)\b/) ||
    ne('कारोबार', 'अर्थतन्त्र', 'बजार', 'शेयर', 'बैंक', 'लगानी', 'बीमा', 'व्यापार', 'आर्थिक', 'बजेट', 'निर्यात', 'आयात', 'राजस्व')
  ) return 'business'

  if (
    en(/\b(politics|political|election|vote|parliament|minister|government|party|policy|president|congress|coalition)\b/) ||
    ne('राजनीति', 'सरकार', 'चुनाव', 'संसद', 'मन्त्री', 'प्रधानमन्त्री', 'राष्ट्रपति', 'दल', 'निर्वाचन', 'संविधान', 'प्रतिनिधिसभा', 'नेता', 'प्रमुख')
  ) return 'politics'

  if (
    en(/\b(world|international|global|foreign|usa|india|china|russia|ukraine|nato)\b/) ||
    ne('विश्व', 'अन्तर्राष्ट्रिय', 'भारत', 'चीन', 'अमेरिका', 'रुस', 'विदेश', 'युक्रेन', 'पाकिस्तान')
  ) return 'world'

  return 'general'
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
}

function generateId(link: string, title: string): string {
  const str = `${link}::${title}`
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(36)
}

export async function fetchFeed(source: NewsSource): Promise<NewsItem[]> {
  const proxyTarget = `${PROXY_URL}${encodeURIComponent(source.url)}`

  const response = await fetch(proxyTarget, { signal: AbortSignal.timeout(15000) })
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${source.url}`)

  const xml = await response.text()
  if (!xml.trim()) return []

  interface ParsedFeed {
    rss?: { channel?: { item?: RssItem[] } }
    feed?: { entry?: RssItem[] }
  }

  const parsed = parser.parse(xml) as ParsedFeed
  const items: RssItem[] =
    parsed?.rss?.channel?.item ?? parsed?.feed?.entry ?? []

  return items.map((item) => {
    const linkRaw = item.link
    let link = ''
    if (typeof linkRaw === 'string') {
      link = linkRaw
    } else if (linkRaw && typeof linkRaw === 'object') {
      const obj = linkRaw as Record<string, unknown>
      link = (typeof obj['@_href'] === 'string' ? obj['@_href'] : toText(linkRaw)) ?? ''
    }

    const title = stripHtml(toText(item.title) || 'Untitled')
    const description = stripHtml(
      toText(item.description) || toText(item.summary) || toText(item.content) || ''
    ).slice(0, 300)

    return {
      id: generateId(link, title),
      title,
      description,
      link,
      imageUrl: extractImageUrl(item),
      publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
      source,
      category: detectCategory(title, description),
    }
  })
}
