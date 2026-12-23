import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { NewsItem } from '@/types/news'

interface BookmarkState {
  bookmarks: NewsItem[]
  toggleBookmark: (article: NewsItem) => void
  clearBookmarks: () => void
}

type LegacyItem = NewsItem & { source?: { id: string } }

// Web search results may not be stored, so their photos are dropped.
const keepable = (article: NewsItem): NewsItem =>
  article.photo?.provider === 'brave' ? { ...article, photo: undefined } : article

export const useBookmarks = create<BookmarkState>()(
  persist(
    (set) => ({
      bookmarks: [],
      // Keyed by link, which stays stable across rebuilds.
      toggleBookmark: (article) =>
        set(({ bookmarks }) => ({
          bookmarks: bookmarks.some((b) => b.link === article.link)
            ? bookmarks.filter((b) => b.link !== article.link)
            : [keepable(article), ...bookmarks],
        })),
      clearBookmarks: () => set({ bookmarks: [] }),
    }),
    {
      name: 'nepali-news-bookmarks',
      version: 1,
      // Version 0 stored the whole source object on each article.
      migrate: (persisted) => {
        const { bookmarks = [] } = persisted as { bookmarks?: LegacyItem[] }
        return {
          bookmarks: bookmarks.map(({ source, ...item }) => ({
            ...item,
            sourceId: item.sourceId ?? source?.id,
          })),
        } as BookmarkState
      },
    }
  )
)
