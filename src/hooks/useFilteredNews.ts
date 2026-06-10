import { useMemo } from 'react'
import { useNews } from './useNews'
import { useFilterStore } from '@/store/filterStore'
import type { NewsItem } from '@/types/news'

export function useFilteredNews(): {
  articles: NewsItem[]
  isLoading: boolean
  isError: boolean
  refetch: () => void
  totalCount: number
} {
  const { articles, isLoading, isError, refetch } = useNews()
  const { category, source, searchQuery } = useFilterStore()

  const filtered = useMemo(() => {
    let result = articles

    if (category !== 'all') {
      result = result.filter((a) => a.category === category)
    }

    if (source !== 'all') {
      result = result.filter((a) => a.source.id === source)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(query) ||
          a.description.toLowerCase().includes(query)
      )
    }

    return result
  }, [articles, category, source, searchQuery])

  return {
    articles: filtered,
    isLoading,
    isError,
    refetch,
    totalCount: articles.length,
  }
}
