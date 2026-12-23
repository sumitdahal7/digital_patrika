export type Category =
  | 'all'
  | 'politics'
  | 'business'
  | 'sports'
  | 'tech'
  | 'world'
  | 'general'

export type Language = 'ne' | 'en'

export interface NewsSource {
  id: string
  name: string
  url: string
  category: Category
  color: string
  language: Language
}

export interface NewsItem {
  id: string
  title: string
  description: string
  link: string
  imageUrl: string | null
  /** ISO 8601 */
  publishedAt: string
  sourceId: string
  category: Category
}

export interface NewsData {
  generatedAt: string
  articles: NewsItem[]
}
