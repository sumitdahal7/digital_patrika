import { create } from 'zustand'
import type { Category } from '@/types/news'

interface FilterState {
  category: Category
  source: string
  searchQuery: string
  setCategory: (category: Category) => void
  setSource: (source: string) => void
  setSearchQuery: (query: string) => void
  resetFilters: () => void
}

export const useFilterStore = create<FilterState>((set) => ({
  category: 'all',
  source: 'all',
  searchQuery: '',
  setCategory: (category) => set({ category }),
  setSource: (source) => set({ source }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  resetFilters: () => set({ category: 'all', source: 'all', searchQuery: '' }),
}))
