import { useState } from 'react'
import { ExternalLink, Bookmark, BookmarkCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SOURCE_BY_ID } from '@/config/sources'
import { useBookmarks } from '@/hooks/useBookmarks'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/utils'
import type { NewsItem } from '@/types/news'

interface NewsCardProps {
  article: NewsItem
  featured?: boolean
}

function BookmarkButton({ article }: { article: NewsItem }) {
  const bookmarked = useBookmarks((s) => s.bookmarks.some((b) => b.link === article.link))
  const toggle = useBookmarks((s) => s.toggleBookmark)
  const { t } = useI18n()
  const label = bookmarked ? t.unsave : t.save

  return (
    <Button
      size="icon"
      variant="secondary"
      className="absolute top-2 right-2 h-9 w-9 rounded-full shadow-md"
      aria-label={label}
      aria-pressed={bookmarked}
      title={label}
      onClick={() => toggle(article)}
    >
      {bookmarked ? <BookmarkCheck className="text-primary" /> : <Bookmark />}
    </Button>
  )
}

export function NewsCard({ article, featured = false }: NewsCardProps) {
  const [imgError, setImgError] = useState(false)
  const { t, timeAgo } = useI18n()
  const source = SOURCE_BY_ID.get(article.sourceId)
  const name = source?.name ?? article.sourceId
  const Heading = featured ? 'h2' : 'h3'

  return (
    <article
      className={cn(
        'group relative flex overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition-shadow hover:shadow-lg',
        featured ? 'flex-col sm:flex-row' : 'flex-col h-full'
      )}
      lang={source?.language}
    >
      <div
        className={cn(
          'relative aspect-video overflow-hidden bg-muted shrink-0',
          featured && 'sm:aspect-auto sm:w-[52%] sm:min-h-[280px]'
        )}
      >
        {article.imageUrl && !imgError ? (
          <img
            src={article.imageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImgError(true)}
            loading={featured ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-white"
            style={{ backgroundColor: source?.color }}
            aria-hidden="true"
          >
            {name}
          </div>
        )}
      </div>

      <div className={cn('flex flex-1 flex-col gap-2', featured ? 'p-5 sm:p-6' : 'p-4')}>
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: source?.color }} />
          <span className="font-semibold text-foreground">
            {t.source}: {name}
          </span>
          <time dateTime={article.publishedAt}>{timeAgo(article.publishedAt)}</time>
        </p>
        <Heading
          className={cn(
            'font-bold leading-snug group-hover:text-primary',
            featured ? 'text-2xl line-clamp-4' : 'text-base line-clamp-3'
          )}
        >
          {/* The ::after stretches the link over the whole card. */}
          <a
            href={article.link}
            target="_blank"
            rel="noopener"
            className="after:absolute after:inset-0"
          >
            {article.title}
          </a>
        </Heading>
        {article.description && (
          <p
            className={cn(
              'text-sm leading-relaxed text-muted-foreground',
              featured ? 'line-clamp-4' : 'line-clamp-3'
            )}
          >
            {article.description}
          </p>
        )}
        <p className="mt-auto flex items-center gap-1.5 pt-2 text-sm font-semibold text-primary">
          {t.readAt(name)}
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </p>
      </div>

      <BookmarkButton article={article} />
    </article>
  )
}
