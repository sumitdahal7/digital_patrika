import { Bookmark } from 'lucide-react'
import { NewsCard } from '@/components/news/NewsCard'
import { useBookmarks } from '@/hooks/useBookmarks'
import { Button } from '@/components/ui/button'

export default function BookmarksPage() {
  const { bookmarks, removeBookmark } = useBookmarks()

  if (bookmarks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
          <Bookmark className="w-7 h-7 text-muted-foreground" />
        </div>
        <div>
          <h3 className="text-xl font-bold">No saved articles</h3>
          <p className="text-sm text-muted-foreground mt-1.5 max-w-xs">
            Save articles to read later by clicking the bookmark icon on any card.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Saved Articles</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {bookmarks.length} article{bookmarks.length !== 1 ? 's' : ''} saved
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => bookmarks.forEach((b) => removeBookmark(b.id))}
          className="rounded-full text-xs"
        >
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
