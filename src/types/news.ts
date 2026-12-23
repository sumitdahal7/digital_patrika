export type Category =
  | 'all'
  | 'politics'
  | 'business'
  | 'sports'
  | 'tech'
  | 'world'
  | 'entertainment'
  | 'health'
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

export interface Photo {
  src: string
  /** Page the photo comes from. */
  page: string
  /** Author on Commons, or the website for a web search result. */
  credit: string
  licence?: string
  provider: 'commons' | 'brave'
}

export interface NewsItem {
  photo?: Photo
  id: string
  title: string
  description: string
  link: string
  /** ISO 8601 */
  publishedAt: string
  sourceId: string
  category: Category
}

export interface NewsData {
  generatedAt: string
  articles: NewsItem[]
}
