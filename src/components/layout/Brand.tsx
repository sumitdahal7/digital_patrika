import { Link } from 'react-router-dom'
import { SITE } from '@/config/site'

/** For dark surfaces: the official reverse monogram, used as supplied. */
export function Brand() {
  return (
    <Link to="/" className="flex shrink-0 select-none items-center gap-3" aria-label={SITE.name} lang="en">
      <img
        src={`${import.meta.env.BASE_URL}logo-reverse.webp`}
        alt=""
        width={240}
        height={243}
        className="h-11 w-auto sm:h-14"
      />
      <span className="flex flex-col gap-1">
        <span className="whitespace-nowrap text-base font-extrabold uppercase leading-none tracking-[0.18em] text-white sm:text-2xl">
          Unfiltered Nepal
        </span>
        <span className="hidden text-xs leading-none text-white/65 sm:block">{SITE.tagline}</span>
      </span>
    </Link>
  )
}
