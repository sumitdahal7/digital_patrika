import { useEffect } from 'react'
import { SITE } from '@/config/site'
import { SOURCES } from '@/config/sources'
import { useI18n } from '@/i18n'

export default function AboutPage() {
  const { t } = useI18n()

  useEffect(() => {
    document.title = `${t.about} | ${SITE.name}`
  }, [t])

  return (
    <article className="max-w-2xl space-y-4 leading-relaxed">
      <h1 className="text-2xl font-bold">{t.aboutTitle}</h1>
      {t.aboutBody.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {SITE.contactEmail && (
        <p>
          {t.removal}{' '}
          <a className="text-primary underline" href={`mailto:${SITE.contactEmail}`}>
            {SITE.contactEmail}
          </a>
        </p>
      )}
      <h2 className="pt-2 text-lg font-bold">{t.sources}</h2>
      <ul className="list-disc pl-5">
        {SOURCES.map((s) => (
          <li key={s.id}>
            <a className="text-primary underline" href={new URL(s.url).origin} target="_blank" rel="noopener">
              {s.name}
            </a>
          </li>
        ))}
      </ul>
    </article>
  )
}
