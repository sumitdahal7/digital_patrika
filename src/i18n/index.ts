import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Category, Language } from '@/types/news'

const ne = {
  categories: {
    all: 'गृहपृष्ठ', politics: 'राजनीति', business: 'अर्थ', sports: 'खेलकुद',
    tech: 'प्रविधि', world: 'विश्व', entertainment: 'मनोरञ्जन', health: 'स्वास्थ्य', general: 'समाज',
  } as Record<Category, string>,
  sections: 'विधा',
  latest: 'भर्खरै',
  filePhoto: 'फाइल तस्बिर',
  more: 'सबै हेर्नुहोस्',
  moreNews: 'अन्य समाचार',
  weekdays: ['आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'],
  months: ['जनवरी', 'फेब्रुअरी', 'मार्च', 'अप्रिल', 'मे', 'जुन', 'जुलाई', 'अगस्ट', 'सेप्टेम्बर', 'अक्टोबर', 'नोभेम्बर', 'डिसेम्बर'],
  sources: 'स्रोत',
  allSources: 'सबै स्रोत',
  search: 'समाचार खोज्नुहोस्…',
  saved: 'सुरक्षित समाचार',
  save: 'सुरक्षित गर्नुहोस्',
  unsave: 'सुरक्षितबाट हटाउनुहोस्',
  noSaved: 'कुनै समाचार सुरक्षित छैन',
  noSavedHint: 'पछि पढ्न समाचारको बुकमार्क चिन्ह थिच्नुहोस्।',
  clearAll: 'सबै हटाउनुहोस्',
  confirmClear: 'सबै सुरक्षित समाचार हटाउने?',
  source: 'स्रोत',
  readAt: (name: string) => `${name} मा पूरा पढ्नुहोस्`,
  updated: 'अद्यावधिक',
  refresh: 'ताजा गर्नुहोस्',
  loadMore: 'थप समाचार',
  count: (n: string) => `${n} समाचार`,
  loadError: 'समाचार लोड हुन सकेन',
  loadErrorHint: 'इन्टरनेट जाँचेर फेरि प्रयास गर्नुहोस्।',
  retry: 'फेरि प्रयास गर्नुहोस्',
  noResults: 'कुनै समाचार भेटिएन',
  noResultsHint: 'खोज वा छनोट बदलेर हेर्नुहोस्।',
  clearFilters: 'छनोट हटाउनुहोस्',
  about: 'हाम्रो बारेमा',
  notFound: 'पृष्ठ भेटिएन',
  home: 'गृहपृष्ठ',
  menu: 'मेनु',
  theme: 'उज्यालो/अँध्यारो',
  skip: 'मुख्य सामग्रीमा जानुहोस्',
  footer: 'शीर्षक र सारांश सम्बन्धित सञ्चारमाध्यमका हुन्। पूरा समाचार उनीहरूकै वेबसाइटमा पढ्नुहोस्।',
  justNow: 'भर्खरै',
  ago: (n: string, unit: 'minute' | 'hour' | 'day') =>
    `${n} ${{ minute: 'मिनेट', hour: 'घण्टा', day: 'दिन' }[unit]} अघि`,
  aboutTitle: 'अनफिल्टर्ड नेपाल के हो?',
  aboutBody: [
    'अनफिल्टर्ड नेपालले नेपाली सञ्चारमाध्यमका सार्वजनिक फिडबाट समाचारका शीर्षक र छोटो सारांश एकै ठाउँमा देखाउँछ।',
    'हरेक समाचारमा मूल स्रोतको नाम र लिङ्क हुन्छ। पूरा सामग्रीको अधिकार सम्बन्धित प्रकाशकमै रहन्छ, र हामी पूरा लेख प्रतिलिपि गर्दैनौं।',
    'तस्बिरहरू सम्बन्धित स्थान वा संस्थाका फाइल तस्बिर हुन्, घटनाका होइनन्; स्रोत तस्बिरमुनि दिइएको छ। तस्बिर नभएका समाचारमा हाम्रै ग्राफिक राखिन्छ।',
    'विधा वर्गीकरण स्वचालित हो, त्यसैले कहिलेकाहीँ गलत हुन सक्छ।',
    'हामी भ्रमण गन्न कुकी प्रयोग नगर्ने Cloudflare Web Analytics प्रयोग गर्छौं। तस्बिरहरू Wikimedia जस्ता अन्य सेवाबाट खुल्छन्, जसले तपाईंको IP ठेगाना देख्छन्।',
  ],
  removal: 'सुधार वा सामग्री हटाउने अनुरोधका लागि:',
}

const en: typeof ne = {
  categories: {
    all: 'Home', politics: 'Politics', business: 'Business', sports: 'Sports',
    tech: 'Technology', world: 'World', entertainment: 'Entertainment', health: 'Health', general: 'Society',
  },
  sections: 'Sections',
  latest: 'Latest',
  filePhoto: 'File photo',
  more: 'See all',
  moreNews: 'More news',
  weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  sources: 'Sources',
  allSources: 'All sources',
  search: 'Search news…',
  saved: 'Saved stories',
  save: 'Save story',
  unsave: 'Remove from saved',
  noSaved: 'No saved stories',
  noSavedHint: 'Tap the bookmark on any story to read it later.',
  clearAll: 'Clear all',
  confirmClear: 'Remove all saved stories?',
  source: 'Source',
  readAt: (name) => `Read the full story at ${name}`,
  updated: 'Updated',
  refresh: 'Refresh',
  loadMore: 'Load more',
  count: (n) => `${n} stories`,
  loadError: "Couldn't load news",
  loadErrorHint: 'Check your connection and try again.',
  retry: 'Try again',
  noResults: 'No stories found',
  noResultsHint: 'Try a different search or filter.',
  clearFilters: 'Clear filters',
  about: 'About',
  notFound: 'Page not found',
  home: 'Home',
  menu: 'Menu',
  theme: 'Light/dark',
  skip: 'Skip to content',
  footer: 'Headlines and summaries belong to their publishers. Read the full story on their websites.',
  justNow: 'Just now',
  ago: (n, unit) => `${n} ${unit}${n === '1' ? '' : 's'} ago`,
  aboutTitle: 'What is Unfiltered Nepal?',
  aboutBody: [
    'Unfiltered Nepal collects headlines, short summaries from the public feeds of Nepali news outlets.',
    'Every story credits and links to its original publisher. Full articles stay with the publisher; we do not copy them.',
    'Photos are file photos of the place or institution, not of the event, with their source underneath. Stories without one carry our own graphics.',
    'Sections are assigned automatically and can sometimes be wrong.',
    'We count visits with Cloudflare Web Analytics, which uses no cookies. Photos load from other services, such as Wikimedia, which see your IP address.',
  ],
  removal: 'For corrections or removal requests:',
}

export const useLanguage = create<{ lang: Language; toggle: () => void }>()(
  persist(
    (set) => ({
      lang: 'ne',
      toggle: () => set((s) => ({ lang: s.lang === 'ne' ? 'en' : 'ne' })),
    }),
    { name: 'uf-lang' }
  )
)

const digits = (n: number, lang: Language) =>
  lang === 'ne' ? String(n).replace(/\d/g, (d) => '०१२३४५६७८९'[Number(d)]) : String(n)

export function useI18n() {
  const lang = useLanguage((s) => s.lang)
  const t = lang === 'ne' ? ne : en

  return {
    lang,
    t,
    num: (n: number) => digits(n, lang),
    today: () => {
      const d = new Date()
      return `${t.weekdays[d.getDay()]}, ${digits(d.getDate(), lang)} ${t.months[d.getMonth()]} ${digits(d.getFullYear(), lang)}`
    },
    // Written by hand because not every browser ships Nepali Intl data.
    timeAgo: (iso: string) => {
      const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
      if (!(minutes >= 1)) return t.justNow
      if (minutes < 60) return t.ago(digits(minutes, lang), 'minute')
      if (minutes < 1440) return t.ago(digits(Math.floor(minutes / 60), lang), 'hour')
      return t.ago(digits(Math.floor(minutes / 1440), lang), 'day')
    },
  }
}
