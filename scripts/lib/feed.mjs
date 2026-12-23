// Turns an outlet's RSS/Atom feed into the headline, short description and
// link-back that the site shows. Outlets' photos are deliberately not collected.
// Runs in Node at build time.
import { createHash } from 'node:crypto'
import { XMLParser } from 'fast-xml-parser'
import { categorize } from './categorize.mjs'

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
      publishedAt: publishedAt.toISOString(),
      sourceId: source.id,
      category: categorize({ title, description, tags, link, fallback: source.category }),
    }]
  })
}
