import { Search, Sun, Moon, Bookmark, Newspaper } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useDarkMode } from '@/hooks/useDarkMode'
import { useFilterStore } from '@/store/filterStore'

interface HeaderProps {
  sidebarTrigger?: React.ReactNode
}

export function Header({ sidebarTrigger }: HeaderProps) {
  const { isDark, toggle } = useDarkMode()
  const { searchQuery, setSearchQuery } = useFilterStore()

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center gap-3 px-4">
        {sidebarTrigger}

        <Link to="/" className="flex items-center gap-2.5 shrink-0 mr-1 select-none">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 shadow-sm shrink-0">
            <Newspaper className="h-4 w-4 text-white" />
          </div>
          <div className="hidden sm:flex flex-col leading-none">
            <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground leading-none">
              Digital
            </span>
            <span className="text-[17px] font-bold tracking-tight text-foreground leading-none mt-0.5">
              Patrika
            </span>
          </div>
        </Link>

        <div className="flex-1 max-w-lg mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              type="search"
              placeholder="Search articles…"
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 rounded-full border-border/60 bg-muted/50 text-sm focus-visible:bg-background transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center gap-0.5">
          <Button asChild variant="ghost" size="icon" className="h-9 w-9 rounded-full">
            <Link to="/bookmarks">
              <Bookmark className="h-4 w-4" />
              <span className="sr-only">Bookmarks</span>
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full" onClick={toggle}>
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span className="sr-only">Toggle theme</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
