import { useState } from 'react'
import { RefreshCw, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NewsCard } from './NewsCard'
import { NewsCardSkeleton } from './NewsCardSkeleton'
import { EmptyState } from './EmptyState'
import { useFilteredNews } from '@/hooks/useFilteredNews'
import { useFilterStore } from '@/store/filterStore'

const PAGE_SIZE = 12

export function NewsFeed() {
  const { articles, isLoading, isError, refetch, totalCount } = useFilteredNews()
  const { category, source, searchQuery } = useFilterStore()
  const [page, setPage] = useState(1)

  const isFiltered =
    category !== 'all' || source !== 'all' || searchQuery.trim() !== ''

  const paged = articles.slice(0, page * PAGE_SIZE)
  const hasMore = paged.length < articles.length

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 9 }).map((_, i) => (
          <NewsCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
        <AlertCircle className="w-12 h-12 text-destructive" />
        <div>
          <h3 className="text-lg font-semibold">Failed to load news</h3>
          <p className="text-sm text-muted-foreground mt-1">
            There was a problem fetching the news feeds.
          </p>
        </div>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Try again
        </Button>
      </div>
    )
  }

  if (articles.length === 0) {
    return <EmptyState isFiltered={isFiltered} />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {articles.length} article{articles.length !== 1 ? 's' : ''}
          {isFiltered ? ' (filtered)' : ` of ${totalCount} total`}
        </span>
        <Button variant="ghost" size="sm" onClick={() => refetch()}>
          <RefreshCw className="mr-1 h-3 w-3" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {paged.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center pt-4">
          <Button variant="outline" onClick={() => setPage((p) => p + 1)}>
            Load more
          </Button>
        </div>
      )}
    </div>
  )
}
