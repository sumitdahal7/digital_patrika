// Finds an illustrative photo per topic: Wikimedia Commons first, then Brave
// image search when Commons has nothing relevant (needs BRAVE_API_KEY).
import { cleanText, safeUrl } from './feed.mjs'
import { topicFor, TOPICS } from './topics.mjs'

const FREE_LICENCE = /^(cc0|cc[ -]by|public domain|pd)/i
const NOT_A_PHOTO = /\b(map|logo|flag|diagram|chart|coat of arms|stamp|seal|locator|svg)\b/i
// Pictures dated to the 1800s or 1900s would mislead next to today's news.
const HISTORIC = /\b1[89]\d\ds?\b/
// A picture of a named person must never illustrate someone else's story.
const PERSON = /\b(member|minister|president|mp|portrait|chairman|speaker|mayor|hon)\b|माननीय|सांसद|मन्त्री/i
const words = (text) => text.replace(/_/g, ' ')
const POOL = 6

export function pickCommons(response, topic) {
  return Object.values(response?.query?.pages ?? {})
    .sort((a, b) => a.index - b.index)
    .flatMap((page) => {
      const info = page.imageinfo?.[0]
      const meta = info?.extmetadata ?? {}
      const licence = meta.LicenseShortName?.value ?? ''
      const text = `${page.title} ${cleanText(meta.ImageDescription?.value ?? '')}`
      const src = safeUrl(info?.thumburl)
      const link = safeUrl(info?.descriptionurl)
      const usable =
        src && link && info.mime === 'image/jpeg' && info.width >= info.height &&
        info.width >= 800 && FREE_LICENCE.test(licence) && topic.must.test(text) &&
        !NOT_A_PHOTO.test(page.title) && !HISTORIC.test(page.title) && !PERSON.test(words(page.title))
      if (!usable) return []
      const author = cleanText(meta.Artist?.value ?? '').slice(0, 60) || 'Unknown author'
      return [{ src, page: link, credit: author, licence, provider: 'commons' }]
    })
    .slice(0, POOL)
}

export function pickBrave(response, topic, blockedHosts) {
  return (response?.results ?? [])
    .flatMap((r) => {
      const src = safeUrl(r.thumbnail?.src)
      const link = safeUrl(r.url)
      if (!src || !link || !topic.must.test(r.title ?? '') || NOT_A_PHOTO.test(r.title ?? '') || PERSON.test(r.title ?? '')) return []
      const host = new URL(link).hostname.replace(/^www\./, '')
      // Never show a followed outlet's own photo.
      if (blockedHosts.some((b) => host === b || host.endsWith(`.${b}`))) return []
      return [{ src, page: link, credit: host, provider: 'brave' }]
    })
    .slice(0, POOL)
}

const commonsUrl = (query) =>
  `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({
    action: 'query', format: 'json', generator: 'search', gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: '6', gsrlimit: '20', prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata', iiurlwidth: '960',
  })}`

const braveUrl = (query) =>
  `https://api.search.brave.com/res/v1/images/search?${new URLSearchParams({
    q: query, count: '20', safesearch: 'strict',
  })}`

/**
 * Adds `photo` to articles whose topic has one.
 *
 * Commons photos already on the previously published site are reused, which
 * keeps requests to Wikimedia low. Brave results are only used for this run (its
 * terms forbid keeping them), and at most `braveLimit` searches are made, since
 * each is billed.
 */
export async function addPhotos(
  articles,
  { getJson, braveKey, braveLimit = 1, blockedHosts = [], previous = [], pause = 1500 }
) {
  const known = new Map()
  for (const { photo } of previous) {
    if (photo?.provider !== 'commons') continue
    // Re-check what an earlier build chose, so a tightened rule takes effect.
    const name = words(decodeURIComponent(photo.page.split('File:')[1] ?? ''))
    const topic = TOPICS.find((t) => t.id === photo.topic)
    if (name && (!topic?.must.test(name) || PERSON.test(name) || HISTORIC.test(name))) continue
    if (!known.has(photo.topic)) known.set(photo.topic, new Map())
    known.get(photo.topic).set(photo.src, photo)
  }

  const topics = new Map()
  for (const article of articles) {
    delete article.photo
    const topic = topicFor(article)
    if (!topic) continue
    if (!topics.has(topic)) topics.set(topic, [])
    topics.get(topic).push(article)
  }

  let braveUsed = 0
  // One request at a time, as Wikimedia asks of automated clients.
  for (const [topic, stories] of topics) {
    let photos = [...(known.get(topic.id)?.values() ?? [])]
    let commonsFailed = false
    if (photos.length === 0) {
      try {
        await new Promise((resolve) => setTimeout(resolve, pause))
        const response = await getJson(commonsUrl(topic.query))
        // Wikimedia can answer 200 with an error body; that is not "no photos".
        if (response.error) throw new Error(response.error.code)
        photos = pickCommons(response, topic)
      } catch (error) {
        commonsFailed = true
        console.warn(`Commons "${topic.id}": ${error.message}`)
      }
    }
    // A failed request says nothing about what Commons has, so do not pay for Brave.
    if (photos.length === 0 && !commonsFailed && braveKey && braveUsed < braveLimit) {
      braveUsed++
      try {
        const response = await getJson(braveUrl(topic.query), { 'X-Subscription-Token': braveKey })
        photos = pickBrave(response, topic, blockedHosts)
      } catch (error) {
        console.warn(`Brave "${topic.id}": ${error.message}`)
      }
    }
    console.log(`photo ${topic.id}: ${photos.length} for ${stories.length} stories`)
    if (photos.length === 0) continue
    // Spread the pool across stories so neighbours rarely repeat.
    stories.forEach((story, i) => {
      story.photo = { ...photos[i % photos.length], topic: topic.id }
    })
  }
  return articles
}
