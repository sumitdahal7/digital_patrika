const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000
const PER_SOURCE = 50

/**
 * Combines this run's articles with the previously published ones, so an
 * outlet that is briefly unreachable keeps its stories on the site.
 */
export function mergeArticles(fresh, previous, sourceIds, now = new Date()) {
  const byLink = new Map()
  // Previous first: a re-fetched story keeps its first-seen date if the feed
  // gave none, while fresh text replaces the old text.
  for (const stored of previous) {
    const article = { ...stored }
    // Earlier builds saved outlet photo addresses; do not carry them forward.
    delete article.imageUrl
    // Photos are assigned afresh each run.
    delete article.photo
    byLink.set(article.link, article)
  }
  for (const article of fresh) {
    const old = byLink.get(article.link)
    const publishedAt =
      old && old.publishedAt < article.publishedAt ? old.publishedAt : article.publishedAt
    byLink.set(article.link, { ...article, publishedAt })
  }

  const perSource = new Map()
  return [...byLink.values()]
    .filter((a) => sourceIds.has(a.sourceId))
    .filter((a) => now - new Date(a.publishedAt) <= MAX_AGE_MS)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .filter((a) => {
      const n = (perSource.get(a.sourceId) ?? 0) + 1
      perSource.set(a.sourceId, n)
      return n <= PER_SOURCE
    })
}
