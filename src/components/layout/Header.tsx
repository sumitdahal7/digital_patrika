import { Sun, Moon, Newspaper, Bookmark } from 'lucide-react'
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
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center gap-3 px-4">
        {sidebarTrigger}

        <Link to="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
          <Newspaper className="h-5 w-5 text-primary" />
          <span className="hidden sm:inline">Nepali News</span>
        </Link>

        <div className="flex-1 max-w-md mx-auto">
          <Input
            type="search"
            placeholder="Search news..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="h-8 text-sm"
          />
        </div>

        <div className="flex items-center gap-1 ml-auto">
          <Button asChild variant="ghost" size="icon" className="h-8 w-8">
            <Link to="/bookmarks">
              <Bookmark className="h-4 w-4" />
              <span className="sr-only">Bookmarks</span>
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggle}>
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
            <span className="sr-only">Toggle dark mode</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
