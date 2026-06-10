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

export function NewsCard({ article }: NewsCardProps) {
  const { isBookmarked, addBookmark, removeBookmark } = useBookmarks()
  const [imgError, setImgError] = useState(false)
  const bookmarked = isBookmarked(article.id)

  function handleBookmark(event: React.MouseEvent) {
    event.preventDefault()
    if (bookmarked) {
      removeBookmark(article.id)
    } else {
      addBookmark(article)
    }
  }

  const timeAgo = formatDistanceToNow(article.publishedAt, { addSuffix: true })

  return (
    <Card className="group relative overflow-hidden transition-shadow duration-200 hover:shadow-lg flex flex-col h-full">
      <a
        href={article.link}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col flex-1"
      >
        {/* Thumbnail */}
        <div className="relative h-48 overflow-hidden bg-muted">
          {article.imageUrl && !imgError ? (
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              onError={() => setImgError(true)}
              loading="lazy"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-white text-2xl font-bold"
              style={{
                background: `linear-gradient(135deg, ${article.source.color}99, ${article.source.color})`,
              }}
            >
              {article.source.name.slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>

        <CardContent className="p-4 flex flex-col flex-1 gap-2">
          {/* Source badge + time */}
          <div className="flex items-center justify-between gap-2">
            <Badge
              variant="secondary"
              className="text-white text-xs font-medium truncate max-w-[140px]"
              style={{ backgroundColor: article.source.color }}
            >
              {article.source.name}
            </Badge>
            <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
              {timeAgo}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-semibold leading-snug line-clamp-2 text-sm group-hover:text-primary transition-colors">
            {article.title}
          </h3>

          {/* Description */}
          {article.description && (
            <p className="text-xs text-muted-foreground line-clamp-3 flex-1">
              {article.description}
            </p>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between mt-auto pt-2">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <ExternalLink className="w-3 h-3" />
              Read more
            </span>
          </div>
        </CardContent>
      </a>

      {/* Bookmark button (outside anchor to prevent navigation) */}
      <div className="absolute top-2 right-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              variant="secondary"
              className={cn(
                'h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity',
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
          <TooltipContent>
            {bookmarked ? 'Remove bookmark' : 'Bookmark'}
          </TooltipContent>
        </Tooltip>
      </div>
    </Card>
  )
}
