import { useState } from 'react'
import { RefreshCw, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FeaturedCard, NewsCard } from './NewsCard'
import { FeaturedCardSkeleton, NewsCardSkeleton } from './NewsCardSkeleton'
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

  const featured = articles[0]
  const rest = articles.slice(1)
  const pagedRest = rest.slice(0, page * PAGE_SIZE)
  const hasMore = pagedRest.length < rest.length

  if (isLoading) {
    return (
      <div className="space-y-5">
        <FeaturedCardSkeleton />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <NewsCardSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <div className="h-14 w-14 rounded-full bg-destructive/10 flex items-center justify-center">
          <AlertCircle className="w-7 h-7 text-destructive" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">Couldn't load news</h3>
          <p className="text-sm text-muted-foreground mt-1">
            There was a problem fetching the feeds. Check your connection.
          </p>
        </div>
        <Button variant="outline" onClick={() => refetch()} className="rounded-full">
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
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {articles.length} article{articles.length !== 1 ? 's' : ''}
          {isFiltered ? ' (filtered)' : ` of ${totalCount} total`}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2.5 text-xs gap-1.5 rounded-full"
          onClick={() => refetch()}
        >
          <RefreshCw className="h-3 w-3" />
          Refresh
        </Button>
      </div>

      {/* Hero / featured article */}
      {featured && <FeaturedCard article={featured} />}

      {/* Article grid */}
      {pagedRest.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {pagedRest.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}

      {hasMore && (
        <div className="flex justify-center pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            className="rounded-full px-6"
          >
            Load more articles
          </Button>
        </div>
      )}
    </div>
  )
}
