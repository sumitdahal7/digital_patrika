import { RefreshCw, AlertCircle, Newspaper } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FrontPage } from './FrontPage'
import { StoryList, STORY_GRID } from './StoryList'
import { Story } from './Story'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from './EmptyState'
import { useNews } from '@/hooks/useNews'
import { useFilterStore } from '@/store/filterStore'
import { SOURCE_BY_ID, SOURCES } from '@/config/sources'
import { useI18n } from '@/i18n'
import type { Category } from '@/types/news'

const fold = (s: string) => s.normalize('NFC').toLowerCase()

export function NewsFeed({ category }: { category: Category }) {
  const { articles, generatedAt, isLoading, isError, isFetching, refetch } = useNews()
  const { source, searchQuery, setSource, resetFilters } = useFilterStore()
  const { t, num, timeAgo } = useI18n()

  if (isLoading) {
    return (
      <div className={STORY_GRID} aria-busy="true">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="aspect-[4/3] w-full" />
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

  const isHome = category === 'all' && source === 'all' && !query
  const [first, ...others] = filtered
  const active = new Set(articles.map((a) => a.sourceId))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label={t.sources}
          value={source}
          onChange={(e) => setSource(e.target.value)}
          className="order-1 h-9 rounded-sm border border-input bg-background px-2 text-sm"
        >
          <option value="all">{t.allSources}</option>
          {SOURCES.filter((s) => active.has(s.id)).map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <h1 className={isHome ? 'sr-only' : 'border-l-4 border-brand pl-3 font-serif text-2xl font-extrabold'}>
          {t.categories[category]}
        </h1>
        <div className="order-2 ml-auto flex items-center gap-2 text-xs text-muted-foreground">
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
      ) : isHome ? (
        <FrontPage articles={filtered} />
      ) : (
        <>
          <div className="max-w-3xl">
            <Story article={first} variant="lead" />
          </div>
          {/* A new key sends "load more" back to the first page when filters change. */}
          <StoryList key={`${category}|${source}|${query}`} articles={others} />
        </>
      )}
    </div>
  )
}
