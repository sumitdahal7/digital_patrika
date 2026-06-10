export type Category =
  | 'all'
  | 'politics'
  | 'business'
  | 'sports'
  | 'tech'
  | 'world'
  | 'general'

export interface NewsSource {
  id: string
  name: string
  url: string
  category: Category
  color: string
  language: 'ne' | 'en'
}

export interface NewsItem {
  id: string
  title: string
  description: string
  link: string
  imageUrl: string | null
  publishedAt: Date
  source: NewsSource
  category: Category
}
