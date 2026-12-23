import { Bookmark } from 'lucide-react'
import { NewsCard } from '@/components/news/NewsCard'
import { EmptyState } from '@/components/news/EmptyState'
import { useBookmarks } from '@/hooks/useBookmarks'
import { useI18n } from '@/i18n'
import { Button } from '@/components/ui/button'

export default function BookmarksPage() {
  const { bookmarks, clearBookmarks } = useBookmarks()
  const { t, num } = useI18n()

  if (bookmarks.length === 0) {
    return <EmptyState icon={Bookmark} title={t.noSaved} hint={t.noSavedHint} />
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">{t.saved}</h1>
          <p className="text-sm text-muted-foreground">{t.count(num(bookmarks.length))}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={() => window.confirm(t.confirmClear) && clearBookmarks()}
        >
          {t.clearAll}
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {bookmarks.map((article) => (
          <NewsCard key={article.link} article={article} />
        ))}
      </div>
    </div>
  )
}
