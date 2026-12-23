import type { Category, NewsSource } from '@/types/news'
import data from './sources.json'

export const SOURCES = data as NewsSource[]

export const SOURCE_BY_ID = new Map(SOURCES.map((s) => [s.id, s]))

export const CATEGORIES: Category[] = ['all', 'politics', 'business', 'sports', 'tech', 'world', 'entertainment', 'health', 'general']
