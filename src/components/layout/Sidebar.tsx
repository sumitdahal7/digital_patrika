import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { CATEGORIES, SOURCES } from '@/config/sources'
import { useFilterStore } from '@/store/filterStore'
import { useNews } from '@/hooks/useNews'
import type { Category } from '@/types/news'

export function SidebarContent() {
  const { category, source, setCategory, setSource, resetFilters } =
    useFilterStore()
  const { articles } = useNews()

  const hasFilters = category !== 'all' || source !== 'all'

  function countBySource(sourceId: string) {
    return articles.filter((a) => a.source.id === sourceId).length
  }

  return (
    <ScrollArea className="h-full">
      <div className="py-4 px-3 space-y-6">
        {/* Categories */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
              Categories
            </h2>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={resetFilters}
              >
                <X className="mr-1 h-3 w-3" />
                Clear
              </Button>
            )}
          </div>
          <nav className="space-y-0.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value as Category)}
                className={cn(
                  'w-full text-left px-3 py-2 text-sm rounded-md transition-colors',
                  category === cat.value
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                {cat.label}
              </button>
            ))}
          </nav>
        </div>

        <Separator />

        {/* Sources */}
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1 mb-2">
            Sources
          </h2>
          <nav className="space-y-0.5">
            <button
              onClick={() => setSource('all')}
              className={cn(
                'w-full text-left px-3 py-2 text-sm rounded-md transition-colors flex items-center justify-between',
                source === 'all'
                  ? 'bg-primary text-primary-foreground font-medium'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <span>All Sources</span>
              <span className="text-xs opacity-70">{articles.length}</span>
            </button>
            {SOURCES.map((src) => (
              <button
                key={src.id}
                onClick={() => setSource(src.id)}
                className={cn(
                  'w-full text-left px-3 py-2 text-sm rounded-md transition-colors flex items-center gap-2',
                  source === src.id
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: src.color }}
                />
                <span className="flex-1 truncate">{src.name}</span>
                <span className="text-xs opacity-70">{countBySource(src.id)}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </ScrollArea>
  )
}
