import { Story } from './Story'
import { SectionTitle } from './SectionTitle'
import { StoryList } from './StoryList'
import { frontPage } from '@/lib/frontPage'
import { useI18n } from '@/i18n'
import type { NewsItem } from '@/types/news'

export function FrontPage({ articles }: { articles: NewsItem[] }) {
  const { t, lang } = useI18n()
  const { lead, second, latest, blocks, rest } = frontPage(articles, lang)

  return (
    <div className="space-y-12">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">{lead && <Story article={lead} variant="lead" />}</div>
        <div className="space-y-5 divide-y divide-border lg:col-span-3 [&>*+*]:pt-5">
          {second.map((a) => (
            <Story key={a.link} article={a} variant="row" />
          ))}
        </div>
        {latest.length > 0 && (
          <section className="lg:col-span-3">
            <SectionTitle title={t.latest} />
            <ol className="ml-1 space-y-4 border-l border-border">
              {latest.map((a) => (
                <li key={a.link} className="relative pl-4">
                  <span className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full bg-brand" />
                  <Story article={a} variant="brief" />
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      {blocks.map(({ category, stories: [first, ...others] }) => (
        <section key={category}>
          <SectionTitle title={t.categories[category]} to={`/${category}`} more={t.more} />
          <div className="grid gap-6 md:grid-cols-2">
            <Story article={first} variant="card" />
            <div className="space-y-4 divide-y divide-border [&>*+*]:pt-4">
              {others.map((a) => (
                <Story key={a.link} article={a} variant="row" />
              ))}
            </div>
          </div>
        </section>
      ))}

      {rest.length > 0 && (
        <section>
          <SectionTitle title={t.moreNews} />
          <StoryList articles={rest} />
        </section>
      )}
    </div>
  )
}
