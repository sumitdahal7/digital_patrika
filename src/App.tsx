import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AppShell } from '@/components/layout/AppShell'
import { CATEGORIES } from '@/config/sources'
import { useLanguage } from '@/i18n'
import FeedPage from '@/pages/FeedPage'

const BookmarksPage = lazy(() => import('@/pages/BookmarksPage'))
const AboutPage = lazy(() => import('@/pages/AboutPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 2 } },
})

export function App() {
  const lang = useLanguage((s) => s.lang)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppShell>
          <Suspense fallback={null}>
            <Routes>
              {CATEGORIES.map((c) => (
                <Route
                  key={c}
                  path={c === 'all' ? '/' : `/${c}`}
                  element={<FeedPage category={c} />}
                />
              ))}
              <Route path="/saved" element={<BookmarksPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AppShell>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
