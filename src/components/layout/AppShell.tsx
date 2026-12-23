import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { Header } from './Header'
import { SidebarContent } from './Sidebar'
import { useI18n } from '@/i18n'

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { t } = useI18n()

  const mobileTrigger = (
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full lg:hidden" aria-label={t.menu}>
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 overflow-y-auto p-0" aria-describedby={undefined}>
        <SheetTitle className="sr-only">{t.menu}</SheetTitle>
        <SidebarContent onNavigate={() => setMobileOpen(false)} />
      </SheetContent>
    </Sheet>
  )

  return (
    <div className="min-h-screen bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        {t.skip}
      </a>
      <Header sidebarTrigger={mobileTrigger} />

      <div className="flex">
        <aside className="hidden lg:block w-56 xl:w-64 shrink-0">
          <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto border-r border-border/50">
            <SidebarContent />
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <main id="main" tabIndex={-1} className="max-w-5xl mx-auto py-6 px-4 lg:px-6 focus:outline-none">
            {children}
          </main>
          <footer className="max-w-5xl mx-auto border-t border-border/50 px-4 lg:px-6 py-6 text-sm text-muted-foreground">
            <p>{t.footer}</p>
            <Link to="/about" className="mt-2 inline-block underline">
              {t.about}
            </Link>
          </footer>
        </div>
      </div>
    </div>
  )
}
