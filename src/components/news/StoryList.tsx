import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Story } from './Story'
import { useI18n } from '@/i18n'
import type { NewsItem } from '@/types/news'

const PAGE_SIZE = 12

export const STORY_GRID = 'grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4'

export function StoryList({ articles }: { articles: NewsItem[] }) {
  const [page, setPage] = useState(1)
  const { t } = useI18n()
  const shown = articles.slice(0, page * PAGE_SIZE)

  return (
    <>
      <div className={STORY_GRID}>
        {shown.map((a) => (
          <Story key={a.link} article={a} variant="card" />
        ))}
      </div>
      {shown.length < articles.length && (
        <div className="flex justify-center pt-8">
          <Button onClick={() => setPage((p) => p + 1)} className="px-10 font-bold">
            {t.loadMore}
          </Button>
        </div>
      )}
    </>
  )
}
