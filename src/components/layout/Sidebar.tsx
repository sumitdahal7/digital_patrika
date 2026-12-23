import { LayoutGrid, Landmark, TrendingUp, Trophy, Cpu, Globe } from 'lucide-react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { CATEGORIES, SOURCES } from '@/config/sources'
import { useFilterStore } from '@/store/filterStore'
import { useNews } from '@/hooks/useNews'
import { useI18n } from '@/i18n'

const ICONS = {
  all: LayoutGrid,
  politics: Landmark,
  business: TrendingUp,
  sports: Trophy,
  tech: Cpu,
  world: Globe,
  general: LayoutGrid,
}

const HEADING = 'mb-2.5 px-1 text-xs font-bold text-muted-foreground'

const item = (active: boolean) =>
  cn(
    'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors',
    active
      ? 'bg-primary font-medium text-primary-foreground shadow-sm'
      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
  )

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { source, setSource } = useFilterStore()
  const { articles } = useNews()
  const { t, num } = useI18n()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  function chooseSource(id: string) {
    setSource(id)
    if (pathname === '/saved' || pathname === '/about') navigate('/')
    onNavigate?.()
  }

  const counts = new Map<string, number>()
  for (const a of articles) counts.set(a.sourceId, (counts.get(a.sourceId) ?? 0) + 1)
  const active = SOURCES.filter((s) => counts.has(s.id))

  return (
    <div className="space-y-5 px-3 py-5">
      <nav aria-label={t.sections} className="space-y-0.5">
        <h2 className={HEADING}>{t.sections}</h2>
        {CATEGORIES.map((c) => {
          const Icon = ICONS[c]
          return (
            <NavLink
              key={c}
              to={c === 'all' ? '/' : `/${c}`}
              end
              onClick={onNavigate}
              className={({ isActive }) => item(isActive)}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {t.categories[c]}
            </NavLink>
          )
        })}
      </nav>

      <div className="mx-1 h-px bg-border" />

      <div className="space-y-0.5">
        <h2 className={HEADING}>{t.sources}</h2>
        {[{ id: 'all', name: t.allSources, color: '' }, ...active].map((s) => (
          <button
            key={s.id}
            onClick={() => chooseSource(s.id)}
            aria-pressed={source === s.id}
            className={item(source === s.id)}
          >
            {s.color && (
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
            )}
            <span className="flex-1 truncate">{s.name}</span>
            <span className="text-xs tabular-nums opacity-70">
              {num(s.id === 'all' ? articles.length : counts.get(s.id)!)}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
