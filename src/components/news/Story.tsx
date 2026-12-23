import { useState } from 'react'
import { ExternalLink, Bookmark, BookmarkCheck } from 'lucide-react'
import { Cover } from './Cover'
import { SOURCE_BY_ID } from '@/config/sources'
import { useBookmarks } from '@/hooks/useBookmarks'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/utils'
import type { NewsItem, Photo } from '@/types/news'

/**
 * lead: the front-page story. card: cover on top. row: thumbnail beside text.
 * brief: text only, for dense lists.
 */
export type StoryVariant = 'lead' | 'card' | 'row' | 'brief'

function SaveButton({ article }: { article: NewsItem }) {
  const saved = useBookmarks((s) => s.bookmarks.some((b) => b.link === article.link))
  const toggle = useBookmarks((s) => s.toggleBookmark)
  const { t } = useI18n()
  const label = saved ? t.unsave : t.save

  return (
    <button
      type="button"
      className="relative z-10 ml-auto -my-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-accent hover:text-foreground"
      aria-label={label}
      aria-pressed={saved}
      title={label}
      onClick={() => toggle(article)}
    >
      {saved ? <BookmarkCheck className="h-4 w-4 text-brand" /> : <Bookmark className="h-4 w-4" />}
    </button>
  )
}

/** Every photo is an illustration, not a picture of the event, and says so. */
function PhotoCredit({ photo, compact, className }: { photo: Photo; compact: boolean; className?: string }) {
  const { t } = useI18n()
  const text = [t.filePhoto, photo.credit, photo.licence, !compact && photo.provider === 'commons' && 'Wikimedia Commons']
    .filter(Boolean)
    .join(' · ')

  return (
    <a
      href={photo.page}
      target="_blank"
      rel="noopener"
      className={cn('relative z-10 block text-[10px] leading-tight text-muted-foreground hover:underline', className)}
    >
      {text}
    </a>
  )
}

const HEADLINE: Record<StoryVariant, string> = {
  lead: 'pt-1 text-2xl sm:text-4xl font-extrabold leading-[1.55] sm:leading-[1.55] line-clamp-4',
  card: 'text-lg font-semibold leading-normal line-clamp-3',
  row: 'text-base font-semibold leading-normal line-clamp-3',
  brief: 'text-[15px] font-semibold leading-normal line-clamp-3',
}

export function Story({ article, variant }: { article: NewsItem; variant: StoryVariant }) {
  const { t, lang, timeAgo } = useI18n()
  const source = SOURCE_BY_ID.get(article.sourceId)
  const name = source?.name ?? article.sourceId
  const Heading = variant === 'lead' ? 'h2' : 'h3'
  const [failedSrc, setFailedSrc] = useState('')
  const photo = article.photo && article.photo.src !== failedSrc ? article.photo : undefined

  return (
    <article
      className={cn('group relative flex gap-3', variant === 'row' ? 'flex-row-reverse' : 'flex-col')}
    >
      {variant !== 'brief' && (
        <div className={cn('shrink-0', variant === 'row' && 'w-28 sm:w-32 xl:w-28')}>
          <div
            className={cn(
              'relative overflow-hidden rounded-sm',
              variant === 'row' ? 'h-20 sm:h-24' : 'aspect-video w-full'
            )}
          >
            {photo ? (
              <img
                src={photo.src}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading={variant === 'lead' ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setFailedSrc(photo.src)}
              />
            ) : (
              <Cover
                article={article}
                className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105"
              />
            )}
            {variant !== 'row' && (
              <span
                className="absolute bottom-0 left-0 bg-black/75 px-2.5 py-1 text-xs font-bold text-white"
                lang={lang}
              >
                {t.categories[article.category]}
              </span>
            )}
          </div>
          {photo && <PhotoCredit photo={photo} compact={variant === 'row'} className="mt-1 break-words" />}
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Heading className={cn('font-serif group-hover:text-brand', HEADLINE[variant])} lang={source?.language}>
          {/* The ::after stretches the link over the whole story. */}
          <a href={article.link} target="_blank" rel="noopener" className="after:absolute after:inset-0">
            {article.title}
          </a>
        </Heading>

        {(variant === 'lead' || variant === 'card') && article.description && (
          <p
            className={cn(
              'leading-relaxed text-muted-foreground',
              variant === 'lead' ? 'text-base line-clamp-3' : 'text-sm line-clamp-3'
            )}
            lang={source?.language}
          >
            {article.description}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-xs text-muted-foreground">
          <span className="h-3 w-1 shrink-0" style={{ backgroundColor: source?.color }} />
          <span className="font-bold text-foreground">
            {t.source}: {name}
          </span>
          <ExternalLink className="h-3 w-3 shrink-0" />
          <time className="shrink-0" dateTime={article.publishedAt}>
            {timeAgo(article.publishedAt)}
          </time>
          <SaveButton article={article} />
        </div>
      </div>
    </article>
  )
}
