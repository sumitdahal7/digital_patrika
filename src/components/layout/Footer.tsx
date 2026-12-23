import { Link } from 'react-router-dom'
import { Brand } from './Brand'
import { CATEGORIES } from '@/config/sources'
import { useI18n } from '@/i18n'

export function Footer() {
  const { t } = useI18n()

  return (
    <footer className="mt-10 border-t-4 border-[#c62828] bg-[#171717] text-white/75">
      <div className="mx-auto max-w-7xl space-y-5 px-4 py-10">
        <Brand />
        <nav aria-label={t.sections} className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
          {CATEGORIES.map((c) => (
            <Link key={c} to={c === 'all' ? '/' : `/${c}`} className="hover:text-white">
              {t.categories[c]}
            </Link>
          ))}
          <Link to="/about" className="hover:text-white">
            {t.about}
          </Link>
        </nav>
        <p className="max-w-2xl border-t border-white/15 pt-5 text-sm">{t.footer}</p>
      </div>
    </footer>
  )
}
