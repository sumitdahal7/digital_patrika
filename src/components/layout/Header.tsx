import { Search, Sun, Moon, Bookmark } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CATEGORIES } from '@/config/sources'
import { SITE } from '@/config/site'
import { useDarkMode } from '@/hooks/useDarkMode'
import { useFilterStore } from '@/store/filterStore'
import { useI18n, useLanguage } from '@/i18n'

export function Header({ sidebarTrigger }: { sidebarTrigger?: React.ReactNode }) {
  const { isDark, toggle } = useDarkMode()
  const { searchQuery, setSearchQuery } = useFilterStore()
  const toggleLanguage = useLanguage((s) => s.toggle)
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  function search(query: string) {
    setSearchQuery(query)
    // Results only show on section pages.
    const onFeed = CATEGORIES.some((c) => pathname === (c === 'all' ? '/' : `/${c}`))
    if (!onFeed) navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/50 bg-background/95 backdrop-blur">
      <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-4">
        {sidebarTrigger}

        <Link to="/" className="flex shrink-0 select-none items-center gap-2" aria-label={SITE.name}>
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-9 w-9" />
          <span className="hidden sm:flex flex-col leading-none" lang="en">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand">
              Unfiltered
            </span>
            <span className="text-lg font-bold tracking-tight">Nepal</span>
          </span>
        </Link>

        <div className="mx-auto min-w-0 max-w-lg flex-1">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label={t.search}
              placeholder={t.search}
              value={searchQuery}
              onChange={(e) => search(e.target.value)}
              className="h-9 rounded-full bg-muted/50 pl-9"
            />
          </div>
        </div>

        <div className="flex items-center">
          <Button variant="ghost" size="sm" className="rounded-full px-2 font-bold" onClick={toggleLanguage}>
            {lang === 'ne' ? <span lang="en">EN</span> : <span lang="ne">ने</span>}
          </Button>
          <Button asChild variant="ghost" size="icon" className="h-9 w-9 rounded-full">
            <Link to="/saved" aria-label={t.saved} title={t.saved}>
              <Bookmark />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full" onClick={toggle} aria-label={t.theme} title={t.theme}>
            {isDark ? <Sun /> : <Moon />}
          </Button>
        </div>
      </div>
    </header>
  )
}
