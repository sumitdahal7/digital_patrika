import type { ReactNode } from 'react'
import type { Category, NewsItem } from '@/types/news'

// Unfiltered Nepal's own artwork: one motif per section, varied per story.
// Deliberately abstract so it is never mistaken for a photo of the event.
// Brand kit colours: paper and ink carry the tile, red is only an accent.
const TONES = [
  { ground: '#171717', ink: '#F5F2EB' },
  { ground: '#2B2926', ink: '#F5F2EB' },
  { ground: '#E6E1D5', ink: '#171717' },
  { ground: '#DDD8CC', ink: '#171717' },
]
const RED = '#C62828'

function motif(category: Exclude<Category, 'all'>, r: (i: number, n: number) => number): ReactNode {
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
    case 'entertainment':
      return (
        <g>
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={30 + i * 50 + r(1, 20)} y={56} width={34} height={112} rx={3} />
          ))}
          {Array.from({ length: 16 }, (_, i) => (
            <rect key={`h${i}`} x={8 + i * 25} y={28} width={11} height={14} />
          ))}
        </g>
      )
    case 'health':
      return (
        <path
          d={`M0 130 H${90 + r(0, 80)} l18 -60 l30 116 l26 -84 l14 28 H400`}
          fill="none"
          stroke="currentColor"
          strokeWidth={9}
          strokeLinejoin="round"
        />
      )
    default:
      return (
        <g>
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={48} y={40 + i * 28} width={150 + r(i, 150)} height={12} />
          ))}
        </g>
      )
  }
}

export function Cover({ article, className }: { article: NewsItem; className?: string }) {
  const category = article.category === 'all' ? 'general' : article.category
  // A small deterministic "random" number taken from the story id.
  const seed = parseInt(article.id.slice(0, 8), 16) || 1
  const r = (i: number, n: number) => ((seed >>> (i % 24)) + i * 37) % n
  const tone = TONES[seed % TONES.length]

  return (
    <svg
      viewBox="0 0 400 225"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="400" height="225" fill={tone.ground} />
      <g color={tone.ink} fill="currentColor" opacity={0.22}>
        {motif(category, r)}
      </g>
      <rect x={24} y={0} width={56} height={8} fill={RED} />
    </svg>
  )
}
