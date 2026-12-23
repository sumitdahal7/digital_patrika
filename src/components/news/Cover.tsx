import type { ReactNode } from 'react'
import type { Category, NewsItem } from '@/types/news'

// Unfiltered Nepal's own artwork: one motif per section, varied per story.
// Deliberately abstract so it is never mistaken for a photo of the event.
type Theme = { shades: [string, string][]; ink: string }

const THEMES: Record<Exclude<Category, 'all'>, Theme> = {
  politics: { shades: [['#7a0c1e', '#d31f3c'], ['#4a0d2b', '#a8234f'], ['#5c1408', '#c23b22']], ink: '#ffd9df' },
  business: { shades: [['#05372f', '#0f8f76'], ['#0b3a1c', '#2f8f46'], ['#04313a', '#0e7f8f']], ink: '#c9fff0' },
  sports: { shades: [['#7a3300', '#e8750c'], ['#6b2204', '#d4500f'], ['#5f4300', '#c99204']], ink: '#ffe8cc' },
  tech: { shades: [['#141852', '#4a56d6'], ['#2a1152', '#7b45c9'], ['#0a2352', '#2f6fd0']], ink: '#d9ddff' },
  world: { shades: [['#062a47', '#1273b5'], ['#05303d', '#12849b'], ['#101f4d', '#2c56a8']], ink: '#d2efff' },
  general: { shades: [['#1c2a4a', '#c2566b'], ['#10343c', '#4f9a8b'], ['#2b1f47', '#8a6bb8'], ['#3b2415', '#c08a4a']], ink: '#fdf1e6' },
}

function motif(category: keyof typeof THEMES, r: (i: number, n: number) => number): ReactNode {
  switch (category) {
    case 'politics':
      return (
        <g>
          <path d={`M60 88 L200 ${28 + r(0, 20)} L340 88 Z`} />
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={74 + i * 40} y={98} width={14 + r(1, 6)} height={92} />
          ))}
          <rect x={56} y={196} width={288} height={10} />
        </g>
      )
    case 'business':
      return (
        <g>
          {Array.from({ length: 9 }, (_, i) => {
            const h = 30 + i * 11 + r(i, 40)
            return <rect key={i} x={40 + i * 38} y={225 - h} width={22} height={h} />
          })}
        </g>
      )
    case 'sports':
      return (
        <g fill="none" stroke="currentColor" strokeWidth={14}>
          {[40, 80, 120, 160, 200].map((radius, i) => (
            <circle key={radius} cx={80 + r(0, 240)} cy={225} r={radius + r(i, 16)} />
          ))}
        </g>
      )
    case 'tech':
      return (
        <g stroke="currentColor" strokeWidth={3} fill="currentColor">
          {Array.from({ length: 8 }, (_, i) => {
            const y = 20 + i * 27
            const x = 60 + r(i, 260)
            return (
              <g key={i}>
                <path d={`M0 ${y} H${x} l18 18 H${x + 60}`} fill="none" />
                <circle cx={x + 60} cy={y + 18} r={5} />
              </g>
            )
          })}
        </g>
      )
    case 'world':
      return (
        <g fill="none" stroke="currentColor" strokeWidth={3} transform={`translate(${150 + r(0, 130)} 112)`}>
          <circle r={130} />
          {[25, 60, 100].map((rx) => (
            <ellipse key={rx} rx={rx + r(1, 12)} ry={130} />
          ))}
          {[-70, 0, 70].map((y) => (
            <path key={y} d={`M-125 ${y} H125`} />
          ))}
        </g>
      )
    default:
      return (
        <g>
          {[0, 1, 2].map((layer) => {
            const base = 120 + layer * 34
            const points = Array.from(
              { length: 9 },
              (_, i) => `L${i * 50} ${base - (i % 2 ? r(i + layer, 60) : r(i + layer * 3, 20) - 20)}`
            ).join(' ')
            return <path key={layer} d={`M0 225 ${points} L400 225 Z`} opacity={0.5} />
          })}
          <circle cx={60 + r(2, 280)} cy={52} r={22} />
        </g>
      )
  }
}

export function Cover({ article, className }: { article: NewsItem; className?: string }) {
  const category = article.category === 'all' ? 'general' : article.category
  const theme = THEMES[category]
  // A small deterministic "random" number taken from the story id.
  const seed = parseInt(article.id.slice(0, 8), 16) || 1
  const r = (i: number, n: number) => ((seed >>> (i % 24)) + i * 37) % n
  const shade = seed % theme.shades.length
  const [from, to] = theme.shades[shade]
  const gradient = `cover-${category}-${shade}`

  return (
    <svg
      viewBox="0 0 400 225"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradient} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${gradient})`} />
      <circle cx={r(3, 400)} cy={r(5, 110)} r={90 + r(7, 70)} fill="#fff" opacity={0.07} />
      <g color={theme.ink} fill="currentColor" opacity={0.3}>
        {motif(category, r)}
      </g>
    </svg>
  )
}
