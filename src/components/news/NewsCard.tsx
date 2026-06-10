import { useState } from 'react'
import { ExternalLink, Bookmark, BookmarkCheck } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useBookmarks } from '@/hooks/useBookmarks'
import { cn } from '@/lib/utils'
import type { NewsItem } from '@/types/news'

interface NewsCardProps {
  article: NewsItem
}

function BookmarkButton({ article }: { article: NewsItem }) {
  const { isBookmarked, addBookmark, removeBookmark } = useBookmarks()
  const bookmarked = isBookmarked(article.id)

  function handleBookmark(e: React.MouseEvent) {
    e.preventDefault()
    if (bookmarked) removeBookmark(article.id)
    else addBookmark(article)
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          size="icon"
          variant="secondary"
          className={cn(
            'h-8 w-8 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm',
            bookmarked && 'opacity-100'
          )}
          onClick={handleBookmark}
        >
          {bookmarked ? (
            <BookmarkCheck className="h-4 w-4 text-primary" />
          ) : (
            <Bookmark className="h-4 w-4" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{bookmarked ? 'Remove bookmark' : 'Save article'}</TooltipContent>
    </Tooltip>
  )
}

export function FeaturedCard({ article }: NewsCardProps) {
  const [imgError, setImgError] = useState(false)
  const timeAgo = formatDistanceToNow(article.publishedAt, { addSuffix: true })

  return (
    <Card className="group relative overflow-hidden rounded-2xl border border-border/50 shadow-sm hover:shadow-lg transition-all duration-300">
      <a
        href={article.link}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col sm:flex-row"
      >
        {/* Image */}
        <div className="relative overflow-hidden bg-muted aspect-video sm:aspect-auto sm:w-[55%] sm:min-h-[260px] shrink-0">
          {article.imageUrl && !imgError ? (
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={() => setImgError(true)}
              loading="eager"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-white text-4xl font-black"
              style={{
                background: `linear-gradient(135deg, ${article.source.color}99, ${article.source.color})`,
              }}
            >
              <span className="opacity-30 select-none">
                {article.source.name.slice(0, 2).toUpperCase()}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
        </div>

        {/* Content */}
        <div className="flex flex-col justify-between p-5 sm:p-6 sm:flex-1">
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                className="text-white text-[11px] px-2 py-0.5 font-medium shadow-sm border-0"
                style={{ backgroundColor: article.source.color }}
              >
                {article.source.name}
              </Badge>
              <span className="text-xs text-muted-foreground">{timeAgo}</span>
            </div>
            <h2 className="text-xl font-bold leading-snug line-clamp-3 group-hover:text-primary transition-colors">
              {article.title}
            </h2>
            {article.description && (
              <p className="text-sm text-muted-foreground line-clamp-4 leading-relaxed">
                {article.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-primary mt-5">
            Read full article
            <ExternalLink className="h-3.5 w-3.5" />
          </div>
        </div>
      </a>

      <div className="absolute top-3 right-3">
        <BookmarkButton article={article} />
      </div>
    </Card>
  )
}

export function NewsCard({ article }: NewsCardProps) {
  const [imgError, setImgError] = useState(false)
  const timeAgo = formatDistanceToNow(article.publishedAt, { addSuffix: true })

  return (
    <Card className="group relative overflow-hidden rounded-2xl border border-border/50 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col h-full">
      <a
        href={article.link}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col flex-1"
      >
        {/* Thumbnail */}
        <div className="relative overflow-hidden bg-muted aspect-video">
          {article.imageUrl && !imgError ? (
            <>
              <img
                src={article.imageUrl}
                alt={article.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                onError={() => setImgError(true)}
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
            </>
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-white text-3xl font-black"
              style={{
                background: `linear-gradient(135deg, ${article.source.color}99, ${article.source.color})`,
              }}
            >
              <span className="opacity-30 select-none">
                {article.source.name.slice(0, 2).toUpperCase()}
              </span>
            </div>
          )}
          {/* Source badge overlaid */}
          <div className="absolute bottom-2 left-2">
            <Badge
              className="text-white text-[10px] px-1.5 py-0.5 font-medium shadow-sm border-0"
              style={{ backgroundColor: `${article.source.color}e0` }}
            >
              {article.source.name}
            </Badge>
          </div>
        </div>

        <CardContent className="p-4 flex flex-col flex-1 gap-1.5">
          <span className="text-[11px] text-muted-foreground">{timeAgo}</span>
          <h3 className="font-semibold leading-snug line-clamp-2 text-sm group-hover:text-primary transition-colors">
            {article.title}
          </h3>
          {article.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed flex-1">
              {article.description}
            </p>
          )}
          <div className="flex items-center gap-1 mt-auto pt-1.5 text-xs text-muted-foreground">
            <ExternalLink className="w-3 h-3 shrink-0" />
            <span>Read more</span>
          </div>
        </CardContent>
      </a>

      <div className="absolute top-2 right-2">
        <BookmarkButton article={article} />
      </div>
    </Card>
  )
}
