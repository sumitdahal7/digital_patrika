import { SOURCE_BY_ID } from '@/config/sources'
import type { Category, Language, NewsItem } from '@/types/news'

export const BLOCKS: Category[] = ['politics', 'business', 'sports', 'world', 'tech', 'entertainment', 'health', 'general']

/** Takes the newest stories, at most one per outlet, so one busy feed cannot fill the top. */
function diverse(articles: NewsItem[], count: number): NewsItem[] {
  const picked: NewsItem[] = []
  const outlets = new Set<string>()
  for (const a of articles) {
    if (picked.length === count) break
    if (!outlets.has(a.sourceId)) {
      picked.push(a)
      outlets.add(a.sourceId)
    }
  }
  return picked
}

/** Splits a newest-first list into the front-page areas without repeating a story. */
export function frontPage(articles: NewsItem[], lang: Language) {
  const used = new Set<string>()
  const take = (list: NewsItem[]) => {
    for (const a of list) used.add(a.link)
    return list
  }
  const free = () => articles.filter((a) => !used.has(a.link))

  // The top slot prefers a recent story in the reader's language from a named section.
  const all = free().filter((a) => a.description)
  const own = all.filter((a) => SOURCE_BY_ID.get(a.sourceId)?.language === lang)
  const described = own.length > 0 ? own : all
  const newsy = described.slice(0, 15).filter((a) => a.category !== 'general')
  const [lead] = take(diverse(newsy.length > 0 ? newsy : described, 1))
  const second = take(diverse(free().filter((a) => a.sourceId !== lead?.sourceId), 3))
  const latest = take(free().slice(0, 6))
  const blocks = BLOCKS.map((category) => ({
    category,
    stories: take(diverse(free().filter((a) => a.category === category), 4)),
  })).filter((b) => b.stories.length > 0)

  return { lead: lead ?? second.shift(), second, latest, blocks, rest: free() }
}
