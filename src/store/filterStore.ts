import { create } from 'zustand'

// The section lives in the URL; only source and search are kept here.
interface FilterState {
  source: string
  searchQuery: string
  setSource: (source: string) => void
  setSearchQuery: (query: string) => void
  resetFilters: () => void
}

export const useFilterStore = create<FilterState>((set) => ({
  source: 'all',
  searchQuery: '',
  setSource: (source) => set({ source }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  resetFilters: () => set({ source: 'all', searchQuery: '' }),
}))
