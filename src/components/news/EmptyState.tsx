import { Newspaper } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useFilterStore } from '@/store/filterStore'

interface EmptyStateProps {
  isFiltered: boolean
}

export function EmptyState({ isFiltered }: EmptyStateProps) {
  const resetFilters = useFilterStore((s) => s.resetFilters)

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
      <Newspaper className="w-12 h-12 text-muted-foreground" />
      <div>
        <h3 className="text-lg font-semibold">No articles found</h3>
        <p className="text-sm text-muted-foreground mt-1">
          {isFiltered
            ? 'No articles match your current filters.'
            : 'No news loaded yet. Check your connection and try again.'}
        </p>
      </div>
      {isFiltered && (
        <Button variant="outline" size="sm" onClick={resetFilters}>
          Clear filters
        </Button>
      )}
    </div>
  )
}
