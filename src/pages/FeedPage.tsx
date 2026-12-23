import { useEffect } from 'react'
import { NewsFeed } from '@/components/news/NewsFeed'
import { SITE } from '@/config/site'
import { useI18n } from '@/i18n'
import type { Category } from '@/types/news'

export default function FeedPage({ category }: { category: Category }) {
  const { t } = useI18n()

  useEffect(() => {
    document.title =
      category === 'all' ? `${SITE.name} | ${SITE.nameNe}` : `${t.categories[category]} | ${SITE.name}`
  }, [category, t])

  return <NewsFeed category={category} />
}
