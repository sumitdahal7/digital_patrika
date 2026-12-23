import { Search, Sun, Moon, Bookmark } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Brand } from './Brand'
import { CATEGORIES } from '@/config/sources'
import { useDarkMode } from '@/hooks/useDarkMode'
import { useFilterStore } from '@/store/filterStore'
import { useI18n, useLanguage } from '@/i18n'

const ICON = 'flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10'

export function Header() {
  const { isDark, toggle } = useDarkMode()
  const { searchQuery, setSearchQuery } = useFilterStore()
  const toggleLanguage = useLanguage((s) => s.toggle)
  const { t, lang, today } = useI18n()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  function search(query: string) {
    setSearchQuery(query)
    // Results only show on section pages.
    const onFeed = CATEGORIES.some((c) => pathname === (c === 'all' ? '/' : `/${c}`))
    if (!onFeed) navigate('/')
  }

  const searchBox = (className: string) => (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
      <input
        type="search"
        aria-label={t.search}
        placeholder={t.search}
        value={searchQuery}
        onChange={(e) => search(e.target.value)}
        className="h-9 w-full rounded-sm border border-white/25 bg-white/10 pl-9 pr-3 text-sm text-white placeholder:text-white/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
      />
    </div>
  )

  return (
    <header className="bg-[#0d0f14] text-white">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:py-4">
        <div>
          <Brand />
          <p className="mt-1 hidden text-xs text-white/65 sm:block">
            {today()} · {t.tagline}
          </p>
        </div>
        {searchBox('ml-auto hidden w-72 md:block')}
        <div className="ml-auto flex items-center md:ml-0">
          <button type="button" className={`${ICON} text-sm font-bold`} onClick={toggleLanguage}>
            {lang === 'ne' ? <span lang="en">EN</span> : <span lang="ne">ने</span>}
          </button>
          <Link to="/saved" className={ICON} aria-label={t.saved} title={t.saved}>
            <Bookmark className="h-4 w-4" />
          </Link>
          <button type="button" className={ICON} onClick={toggle} aria-label={t.theme} title={t.theme}>
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {searchBox('mx-4 pb-3 md:hidden [&>svg]:top-[18px]')}
    </header>
  )
}
