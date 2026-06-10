import { X, LayoutGrid, Landmark, TrendingUp, Trophy, Cpu, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CATEGORIES, SOURCES } from '@/config/sources'
import { useFilterStore } from '@/store/filterStore'
import { useNews } from '@/hooks/useNews'
import type { Category } from '@/types/news'
import type { ComponentType } from 'react'

const CATEGORY_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  all: LayoutGrid,
  politics: Landmark,
  business: TrendingUp,
  sports: Trophy,
  tech: Cpu,
  world: Globe,
}

export function SidebarContent() {
  const { category, source, setCategory, setSource, resetFilters } =
    useFilterStore()
  const { articles } = useNews()

  const hasFilters = category !== 'all' || source !== 'all'

  function countBySource(sourceId: string) {
    return articles.filter((a) => a.source.id === sourceId).length
  }

  return (
    <div className="py-5 px-3 space-y-5">
      {/* Categories */}
      <div>
        <div className="flex items-center justify-between mb-2.5 px-1">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
            Categories
          </h2>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="h-5 px-1.5 text-[10px] text-muted-foreground hover:text-foreground"
              onClick={resetFilters}
            >
              <X className="h-2.5 w-2.5 mr-0.5" />
              Reset
            </Button>
          )}
        </div>
        <nav className="space-y-0.5">
          {CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.value]
            return (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value as Category)}
                className={cn(
                  'w-full text-left px-3 py-2 text-sm rounded-lg transition-all duration-150 flex items-center gap-2.5',
                  category === cat.value
                    ? 'bg-primary text-primary-foreground font-medium shadow-sm'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                {Icon && <Icon className="h-3.5 w-3.5 shrink-0 opacity-80" />}
                {cat.label}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="h-px bg-border/60 mx-1" />

      {/* Sources */}
      <div>
        <h2 className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground px-1 mb-2.5">
          Sources
        </h2>
        <nav className="space-y-0.5">
          <button
            onClick={() => setSource('all')}
            className={cn(
              'w-full text-left px-3 py-2 text-sm rounded-lg transition-all duration-150 flex items-center justify-between',
              source === 'all'
                ? 'bg-primary text-primary-foreground font-medium shadow-sm'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground'
            )}
          >
            <span>All Sources</span>
            <span className={cn('text-xs tabular-nums', source === 'all' ? 'opacity-70' : 'opacity-50')}>
              {articles.length}
            </span>
          </button>
          {SOURCES.map((src) => (
            <button
              key={src.id}
              onClick={() => setSource(src.id)}
              className={cn(
                'w-full text-left px-3 py-2 text-sm rounded-lg transition-all duration-150 flex items-center gap-2.5',
                source === src.id
                  ? 'bg-primary text-primary-foreground font-medium shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0 ring-1 ring-black/10 dark:ring-white/10"
                style={{ backgroundColor: src.color }}
              />
              <span className="flex-1 truncate">{src.name}</span>
              <span className={cn('text-xs tabular-nums', source === src.id ? 'opacity-70' : 'opacity-50')}>
                {countBySource(src.id)}
              </span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}
