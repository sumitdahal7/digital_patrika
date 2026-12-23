import { useQuery } from '@tanstack/react-query'
import type { NewsData } from '@/types/news'

async function fetchNews(): Promise<NewsData> {
  // Built by scripts/fetch-news.mjs and served with the site.
  const response = await fetch(`${import.meta.env.BASE_URL}news.json`, { cache: 'no-cache' })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

export function useNews() {
  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ['news'],
    queryFn: fetchNews,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 10 * 60 * 1000,
  })

  return {
    articles: data?.articles ?? [],
    generatedAt: data?.generatedAt,
    isLoading,
    // A failed background refresh keeps showing what is already loaded.
    isError: isError && !data,
    isFetching,
    refetch,
  }
}
