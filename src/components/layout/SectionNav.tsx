import { NavLink } from 'react-router-dom'
import { CATEGORIES } from '@/config/sources'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/utils'

export function SectionNav() {
  const { t } = useI18n()

  return (
    <div className="sticky top-0 z-40 border-b-2 border-brand bg-background">
      <nav aria-label={t.sections} className="mx-auto flex max-w-7xl overflow-x-auto sm:px-4">
        {CATEGORIES.map((c) => (
          <NavLink
            key={c}
            to={c === 'all' ? '/' : `/${c}`}
            end
            className={({ isActive }) =>
              cn(
                'shrink-0 px-3.5 py-2.5 text-base font-bold',
                isActive ? 'bg-brand text-primary-foreground' : 'hover:text-brand'
              )
            }
          >
            {t.categories[c]}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
