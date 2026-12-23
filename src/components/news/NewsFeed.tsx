import { useState } from 'react'
import { RefreshCw, AlertCircle, Newspaper } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NewsCard } from './NewsCard'
import { NewsCardSkeleton } from './NewsCardSkeleton'
import { EmptyState } from './EmptyState'
import { useNews } from '@/hooks/useNews'
import { useFilterStore } from '@/store/filterStore'
import { SOURCE_BY_ID } from '@/config/sources'
import { useI18n } from '@/i18n'
import type { Category, NewsItem } from '@/types/news'

const PAGE_SIZE = 12
const GRID = 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'
const fold = (s: string) => s.normalize('NFC').toLowerCase()

function Results({ articles }: { articles: NewsItem[] }) {
  const [page, setPage] = useState(1)
  const { t } = useI18n()
  const [featured, ...rest] = articles
  const shown = rest.slice(0, page * PAGE_SIZE)

  return (
    <>
      <NewsCard article={featured} featured />
      <div className={GRID}>
        {shown.map((article) => (
          <NewsCard key={article.link} article={article} />
        ))}
      </div>
      {shown.length < rest.length && (
        <div className="flex justify-center pt-2">
          <Button variant="outline" onClick={() => setPage((p) => p + 1)} className="rounded-full px-6">
            {t.loadMore}
          </Button>
        </div>
      )}
    </>
  )
}

export function NewsFeed({ category }: { category: Category }) {
  const { articles, generatedAt, isLoading, isError, isFetching, refetch } = useNews()
  const { source, searchQuery, resetFilters } = useFilterStore()
  const { t, num, timeAgo } = useI18n()

  if (isLoading) {
    return (
      <div className={GRID} aria-busy="true">
        {Array.from({ length: 9 }, (_, i) => (
          <NewsCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <EmptyState icon={AlertCircle} title={t.loadError} hint={t.loadErrorHint}>
        <Button variant="outline" onClick={() => refetch()} className="rounded-full">
          <RefreshCw />
          {t.retry}
        </Button>
      </EmptyState>
    )
  }

  const query = fold(searchQuery.trim())
  const filtered = articles.filter(
    (a) =>
      (category === 'all' || a.category === category) &&
      (source === 'all' || a.sourceId === source) &&
      (!query ||
        fold(`${a.title} ${a.description} ${SOURCE_BY_ID.get(a.sourceId)?.name}`).includes(query))
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">{t.categories[category]}</h1>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>
            {t.count(num(filtered.length))}
            {generatedAt && ` · ${t.updated} ${timeAgo(generatedAt)}`}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-full"
            aria-label={t.refresh}
            title={t.refresh}
            onClick={() => refetch()}
          >
            <RefreshCw className={isFetching ? 'animate-spin' : undefined} />
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Newspaper} title={t.noResults} hint={t.noResultsHint}>
          {(source !== 'all' || query) && (
            <Button variant="outline" size="sm" onClick={resetFilters}>
              {t.clearFilters}
            </Button>
          )}
        </EmptyState>
      ) : (
        // A new key sends "load more" back to the first page when filters change.
        <Results key={`${category}|${source}|${query}`} articles={filtered} />
      )}
    </div>
  )
}
