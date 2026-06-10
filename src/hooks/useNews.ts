import { useQuery } from '@tanstack/react-query'
import { fetchAllNews } from '@/services/newsService'
import type { NewsItem } from '@/types/news'

export function useNews() {
  const { data, isLoading, isError, refetch } = useQuery<NewsItem[]>({
    queryKey: ['news'],
    queryFn: fetchAllNews,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 10 * 60 * 1000,
  })

  return {
    articles: data ?? [],
    isLoading,
    isError,
    refetch,
  }
}
