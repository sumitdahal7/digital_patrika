// Decides which section a story belongs in. What the outlet says about its own
// story (URL section, section tags) is trusted before any guess from words.

// URL path segments that name a section.
const URL_SECTIONS = {
  sports: 'sports', politics: 'politics', economy: 'business', business: 'business',
  international: 'world', world: 'world', health: 'health', technology: 'tech',
  entertainment: 'entertainment', arts: 'entertainment',
  'social-affairs': 'general', society: 'general', education: 'general',
}

// Exact section names outlets put in <category>. Topic tags (names, places) and
// layout tags such as "Banner" or "मुख्य समाचार" are deliberately absent.
const SECTION_TAGS = {
  sports: ['खेलकुद', 'खेलकुद समाचार', 'क्रिकेट', 'फुटबल', 'sports'],
  health: ['स्वास्थ्य', 'स्वास्थ्य/जीवनशैली', 'health'],
  entertainment: ['मनोरञ्जन', 'मनोरन्जन', 'मनोरञ्जन होम', 'मनोरञ्जन प्रमुख', 'entertainment'],
  tech: ['प्रविधि', 'सूचना-प्रविधि', 'विज्ञान/प्रविधि', 'technology', 'tech'],
  business: [
    'अर्थ', 'अर्थतन्त्र', 'आर्थिक', 'अर्थनीति', 'उद्योग/वाणिज्य', 'शेयर बजार', 'बिमा', 'कर्पोरेट',
    'रोजगार', 'बिजनेस समाचार', 'बिजनेस विशेष', 'बिजनेस प्रमुख', 'विजनेश होम', 'banking', 'auto',
    'economy', 'economic', 'business', 'corporate', 'sharemarket', 'employment',
  ],
  world: ['अन्तर्राष्ट्रिय', 'अन्तर्राष्ट्रिय समाचार', 'विश्व', 'world', 'international'],
  politics: ['राजनीति', 'politics'],
  general: ['समाज', 'society', 'शिक्षा', 'सुरक्षा/अपराध', 'crime', 'धर्म / संस्कृति', 'life style'],
}

// Devanagari words take suffixes (सरकारले), so only the start of a word is
// anchored. This stops short stems matching mid-word.
const nepali = (words) => new RegExp(`(?<![\\u0900-\\u0963])(${words})`, 'g')

// Order breaks ties, most specific first.
const KEYWORDS = {
  sports: [
    /\b(sports?|cricket|football|soccer|tennis|ipl|athletics|tournament|wickets?|olympics?)\b/g,
    nepali('खेलकुद|खेलाडी|क्रिकेट|फुटबल|फुटसल|टेनिस|भलिबल|ब्याडमिन्टन|कराते|विश्वकप|स्वर्ण पदक'),
  ],
  health: [
    /\b(health|hospital|doctors?|disease|virus|vaccine)\b/g,
    nepali('स्वास्थ्य|अस्पताल|चिकित्सक|रोग|भाइरस|संक्रमण|सङ्क्रमण|खोप'),
  ],
  entertainment: [
    /\b(films?|movies?|actors?|actress|singers?|music|cinema)\b/g,
    nepali('चलचित्र|फिल्म|अभिनेता|अभिनेत्री|गायक|गायिका|सङ्गीत|संगीत|हलिउड|बलिउड|मञ्चन|नाटक'),
  ],
  tech: [
    /\b(tech|technology|software|apps?|digital|cyber|internet|ai|smartphones?|computers?|startups?)\b/g,
    nepali('प्रविधि|डिजिटल|एआई|सफ्टवेयर|इन्टरनेट|कम्प्युटर|साइबर|स्मार्टफोन'),
  ],
  business: [
    /\b(business|economy|economic|markets?|trade|stocks?|finance|investment|banks?|gdp|inflation|budget|revenue)\b/g,
    nepali('कारोबार|अर्थतन्त्र|अर्थमन्त्री|बजार|सेयर|शेयर|बैंक|लगानी|बीमा|व्यापार|आर्थिक|बजेट|निर्यात|आयात|राजस्व|विनिमय|लाभांश'),
  ],
  politics: [
    /\b(politics|political|elections?|votes?|parliament|minister|government|party|president|coalition)\b/g,
    nepali('राजनीति|सरकार|चुनाव|संसद|मन्त्री|प्रधानमन्त्री|राष्ट्रपति|निर्वाचन|संविधान|प्रतिनिधिसभा|सांसद|एमाले|कांग्रेस|माओवादी|रास्वपा'),
  ],
  world: [
    /\b(world|international|global|foreign|usa|china|russia|ukraine|nato|gaza|israel|iran)\b/g,
    nepali('विश्व(?!कप|विद्यालय)|अन्तर्राष्ट्रिय|भारत|चीन|अमेरिका|रुस|युक्रेन|पाकिस्तान|इजरायल|इरान|ट्रम्प'),
  ],
}

// Outlets that cover one beat; their unsorted stories stay on it.
const BEATS = ['business', 'tech', 'health']

function byKeywords(text) {
  let best = null
  let score = 0
  for (const [category, patterns] of Object.entries(KEYWORDS)) {
    const n = patterns.reduce((sum, re) => sum + (text.match(re)?.length ?? 0), 0)
    if (n > score) [best, score] = [category, n]
  }
  return { best, score }
}

function byUrl(link) {
  if (!link) return null
  // The last segment is the story's own slug, not a section.
  const segments = new URL(link).pathname.split('/').filter(Boolean).slice(0, -1)
  return segments.map((s) => URL_SECTIONS[s]).find(Boolean) ?? null
}

function byTags(tags) {
  const lower = new Set(tags.map((t) => t.trim().toLowerCase()))
  const match = Object.entries(SECTION_TAGS).find(([, names]) => names.some((n) => lower.has(n)))
  return match?.[0] ?? null
}

export function categorize({ title, description, tags, fallback, link }) {
  const stated = byUrl(link) ?? byTags(tags)
  if (stated) return stated
  const fromTitle = byKeywords(title.toLowerCase()).best
  if (fromTitle) return fromTitle
  // Topic tags (a party, a ministry) are a weaker hint than the headline.
  const fromTopics = byKeywords(tags.join(' | ').toLowerCase()).best
  if (fromTopics) return fromTopics
  if (BEATS.includes(fallback)) return fallback
  const fromDescription = byKeywords(description.toLowerCase())
  return fromDescription.score >= 2 ? fromDescription.best : 'general'
}
