import { SOURCES } from '@/config/sources'
import type { NewsItem } from '@/types/news'
import { fetchFeed } from './rssService'

export async function fetchAllNews(): Promise<NewsItem[]> {
  const results = await Promise.allSettled(
    SOURCES.map((source) => fetchFeed(source))
  )

  const allArticles: NewsItem[] = []
  const seenLinks = new Set<string>()

  for (const result of results) {
    if (result.status === 'fulfilled') {
      for (const article of result.value) {
        if (article.link && !seenLinks.has(article.link)) {
          seenLinks.add(article.link)
          allArticles.push(article)
        }
      }
    }
  }

  return allArticles.sort(
    (a, b) => b.publishedAt.getTime() - a.publishedAt.getTime()
  )
}
