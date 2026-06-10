import { Bookmark } from 'lucide-react'
import { NewsCard } from '@/components/news/NewsCard'
import { useBookmarks } from '@/hooks/useBookmarks'
import { Button } from '@/components/ui/button'

export default function BookmarksPage() {
  const { bookmarks, removeBookmark } = useBookmarks()

  if (bookmarks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
        <Bookmark className="w-12 h-12 text-muted-foreground" />
        <div>
          <h3 className="text-lg font-semibold">No bookmarks yet</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Hover over a news card and click the bookmark icon to save articles.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">
          Bookmarks ({bookmarks.length})
        </h1>
        <Button variant="outline" size="sm" onClick={() => bookmarks.forEach((b) => removeBookmark(b.id))}>
          Clear all
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {bookmarks.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>
    </div>
  )
}
