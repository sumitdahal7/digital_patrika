import { Header } from './Header'
import { SectionNav } from './SectionNav'
import { Footer } from './Footer'
import { useI18n } from '@/i18n'

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useI18n()

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        {t.skip}
      </a>
      <Header />
      <SectionNav />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 focus:outline-none">
        {children}
      </main>
      <Footer />
    </div>
  )
}
