import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { NewsItem } from '@/types/news'

interface BookmarkState {
  bookmarks: NewsItem[]
  addBookmark: (article: NewsItem) => void
  removeBookmark: (id: string) => void
  isBookmarked: (id: string) => boolean
}

export const useBookmarks = create<BookmarkState>()(
  persist(
    (set, get) => ({
      bookmarks: [],
      addBookmark: (article) =>
        set((state) => ({
          bookmarks: [article, ...state.bookmarks],
        })),
      removeBookmark: (id) =>
        set((state) => ({
          bookmarks: state.bookmarks.filter((b) => b.id !== id),
        })),
      isBookmarked: (id) => get().bookmarks.some((b) => b.id === id),
    }),
    {
      name: 'nepali-news-bookmarks',
    }
  )
)
