import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n'

export default function NotFoundPage() {
  const { t, num } = useI18n()

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
      <p className="text-6xl font-bold text-muted-foreground">{num(404)}</p>
      <h1 className="text-lg">{t.notFound}</h1>
      <Button asChild>
        <Link to="/">{t.home}</Link>
      </Button>
    </div>
  )
}
