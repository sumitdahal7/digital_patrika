// Turns an outlet's RSS/Atom feed into the headline, short description,
// thumbnail and link-back that the site shows. Runs in Node at build time.
import { createHash } from 'node:crypto'
import { XMLParser } from 'fast-xml-parser'

const EXCERPT_LENGTH = 220

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  parseTagValue: false,
  processEntities: false,
  isArray: (name) => ['item', 'entry'].includes(name),
})

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  hellip: '…', mdash: '—', ndash: '–', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”',
}

export function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
    if (code[0] !== '#') return NAMED_ENTITIES[code.toLowerCase()] ?? match
    const point = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : Number(code.slice(1))
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : match
  })
}

function rawText(value) {
  if (Array.isArray(value)) return rawText(value[0])
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') return rawText(value['#text'])
  return ''
}

export function cleanText(html) {
  // Decode first (feeds often escape their markup), then strip tags, then
  // decode again for entities that were double-escaped.
  const text = decodeEntities(html)
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?[a-z!][^>]*>/gi, ' ')
  return decodeEntities(text)
    .replace(/\s*The post .{0,300}? appeared first on .*$/s, '')
    .replace(/\s*\[(…|\.\.\.)\]\s*$/, '…')
    .replace(/\s+/g, ' ')
    .trim()
}

export function excerpt(text, max = EXCERPT_LENGTH) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const space = cut.lastIndexOf(' ')
  return `${cut.slice(0, space > max / 2 ? space : max).replace(/[\s,;:।.-]+$/, '')}…`
}

/** Returns an absolute http(s) URL, or null for anything else. */
export function safeUrl(value, base) {
  const trimmed = decodeEntities(value ?? '').trim()
  if (!trimmed) return null
  try {
    const url = new URL(trimmed, base)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

function extractLink(link) {
  const candidates = Array.isArray(link) ? link : [link]
  const alternate = candidates.find(
    (l) => typeof l === 'object' && (!l?.['@_rel'] || l['@_rel'] === 'alternate')
  )
  return alternate?.['@_href'] ?? rawText(candidates[0])
}

function extractImage(item, pageUrl) {
  const attr = (node) => [node].flat()[0]?.['@_url']
  const enclosure = [item.enclosure].flat()[0]
  const html = decodeEntities(
    `${rawText(item['content:encoded'])} ${rawText(item.description)} ${rawText(item.content)}`
  )
  const found =
    attr(item['media:content']) ??
    attr(item['media:thumbnail']) ??
    (rawText(item.image).trim() || undefined) ??
    (enclosure?.['@_type']?.startsWith('image/') === false ? undefined : enclosure?.['@_url']) ??
    html.match(/<img\b[^>]*?\ssrc=["']([^"']+)["']/i)?.[1]
  const url = safeUrl(found, pageUrl)
  // An http image would be blocked as mixed content on an https site.
  return url ? url.replace(/^http:/, 'https:') : null
}

// Devanagari words take suffixes (सरकारले), so only the start of a word is
// anchored. This stops short stems matching mid-word.
const nepali = (words) => new RegExp(`(?<![\\u0900-\\u0963])(${words})`, 'g')

const KEYWORDS = {
  sports: [
    /\b(sports?|cricket|football|soccer|tennis|ipl|athletics|tournament|wickets?|olympics?)\b/g,
    nepali('खेलकुद|खेलाडी|क्रिकेट|फुटबल|टेनिस|भलिबल|ब्याडमिन्टन|विश्वकप|स्वर्ण पदक'),
  ],
  tech: [
    /\b(tech|technology|software|apps?|digital|cyber|internet|ai|smartphones?|computers?|startups?)\b/g,
    nepali('प्रविधि|डिजिटल|एआई|सफ्टवेयर|इन्टरनेट|कम्प्युटर|साइबर|स्मार्टफोन'),
  ],
  business: [
    /\b(business|economy|economic|markets?|trade|stocks?|finance|investment|banks?|gdp|inflation|budget|revenue)\b/g,
    nepali('कारोबार|अर्थतन्त्र|बजार|सेयर|शेयर|बैंक|लगानी|बीमा|व्यापार|आर्थिक|बजेट|निर्यात|आयात|राजस्व'),
  ],
  politics: [
    /\b(politics|political|elections?|votes?|parliament|minister|government|party|president|coalition)\b/g,
    nepali('राजनीति|सरकार|चुनाव|संसद|मन्त्री|प्रधानमन्त्री|राष्ट्रपति|निर्वाचन|संविधान|प्रतिनिधिसभा|एमाले|कांग्रेस|माओवादी'),
  ],
  world: [
    /\b(world|international|global|foreign|usa|india|china|russia|ukraine|nato|gaza|israel)\b/g,
    nepali('विश्व(?!कप|विद्यालय)|अन्तर्राष्ट्रिय|भारत|चीन|अमेरिका|रुस|युक्रेन|पाकिस्तान|इजरायल|इरान'),
  ],
}

const count = (text, patterns) =>
  patterns.reduce((n, re) => n + (text.match(re)?.length ?? 0), 0)

function bestCategory(text) {
  let best = null
  let score = 0
  for (const [category, patterns] of Object.entries(KEYWORDS)) {
    const n = count(text, patterns)
    if (n > score) [best, score] = [category, n]
  }
  return { best, score }
}

/** The outlet's own tags win, then the headline, then its beat, then the description. */
export function categorize({ title, description, tags, fallback }) {
  const lower = (s) => s.toLowerCase()
  const fromTags = bestCategory(lower(tags.join(' | '))).best
  if (fromTags) return fromTags
  const fromTitle = bestCategory(lower(title)).best
  if (fromTitle) return fromTitle
  if (fallback !== 'general') return fallback
  const fromDescription = bestCategory(lower(description))
  return fromDescription.score >= 2 ? fromDescription.best : 'general'
}

export function parseFeed(xml, source, now = new Date()) {
  const parsed = parser.parse(xml)
  const items =
    parsed?.rss?.channel?.item ?? parsed?.feed?.entry ?? parsed?.['rdf:RDF']?.item ?? []

  return items.flatMap((item) => {
    const link = safeUrl(extractLink(item.link), source.url)
    const title = cleanText(rawText(item.title))
    if (!link || !title) return []

    const description = excerpt(
      cleanText(
        rawText(item.description) ||
          rawText(item.summary) ||
          rawText(item['content:encoded']) ||
          rawText(item.content)
      )
    )
    const stamp = new Date(
      rawText(item.pubDate || item.published || item.updated || item['dc:date']).trim()
    )
    // Unreadable or future dates would otherwise pin a story to the top.
    const publishedAt = Number.isNaN(stamp.getTime()) || stamp > now ? now : stamp
    const tags = [item.category].flat().map((c) => cleanText(c?.['@_term'] ?? rawText(c)))

    return [{
      id: createHash('sha1').update(link).digest('hex').slice(0, 12),
      title,
      description,
      link,
      imageUrl: extractImage(item, link),
      publishedAt: publishedAt.toISOString(),
      sourceId: source.id,
      category: categorize({ title, description, tags, fallback: source.category }),
    }]
  })
}
