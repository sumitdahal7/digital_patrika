import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export function SectionTitle({ title, to, more }: { title: string; to?: string; more?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between border-t-2 border-foreground">
      <h2 className="bg-brand px-3 py-1 text-base font-bold text-primary-foreground">{title}</h2>
      {to && (
        <Link to={to} className="flex items-center text-sm font-semibold text-muted-foreground hover:text-brand">
          {more}
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  )
}
