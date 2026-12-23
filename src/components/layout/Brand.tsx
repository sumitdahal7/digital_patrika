import { Link } from 'react-router-dom'
import { SITE } from '@/config/site'

export function Brand() {
  return (
    <Link to="/" className="flex shrink-0 select-none items-center gap-1.5" aria-label={SITE.name} lang="en">
      <span className="text-xl font-extrabold uppercase leading-none tracking-tight text-white sm:text-3xl">
        Unfiltered
      </span>
      <span className="bg-[#c8102e] px-1.5 py-1 text-xl font-extrabold uppercase leading-none tracking-tight text-white sm:text-3xl">
        Nepal
      </span>
    </Link>
  )
}
