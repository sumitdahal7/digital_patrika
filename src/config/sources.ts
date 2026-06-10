import type { NewsSource } from '@/types/news'

export const SOURCES: NewsSource[] = [
  {
    id: 'onlinekhabar',
    name: 'Online Khabar',
    url: 'https://www.onlinekhabar.com/feed',
    category: 'general',
    color: '#e53e3e',
    language: 'ne',
  },
  {
    id: 'ratopati',
    name: 'Ratopati',
    url: 'https://ratopati.com/feed',
    category: 'general',
    color: '#dd6b20',
    language: 'ne',
  },
  {
    id: 'swasthyakhabar',
    name: 'Swasthya Khabar',
    url: 'https://swasthyakhabar.com/feed',
    category: 'general',
    color: '#2b6cb0',
    language: 'ne',
  },
  {
    id: 'karobar',
    name: 'Karobar Daily',
    url: 'https://karobardaily.com/feed',
    category: 'business',
    color: '#276749',
    language: 'ne',
  },
  {
    id: 'nepalnews',
    name: 'Nepal News',
    url: 'https://nepalnews.com/feed',
    category: 'general',
    color: '#553c9a',
    language: 'en',
  },
]

export const CATEGORIES = [
  { value: 'all', label: 'All News' },
  { value: 'politics', label: 'Politics' },
  { value: 'business', label: 'Business' },
  { value: 'sports', label: 'Sports' },
  { value: 'tech', label: 'Technology' },
  { value: 'world', label: 'World' },
] as const
