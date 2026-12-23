import { Bookmark } from 'lucide-react'
import { Story } from '@/components/news/Story'
import { STORY_GRID } from '@/components/news/StoryList'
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
      <div className={STORY_GRID}>
        {bookmarks.map((article) => (
          <Story key={article.link} article={article} variant="card" />
        ))}
      </div>
    </div>
  )
}
