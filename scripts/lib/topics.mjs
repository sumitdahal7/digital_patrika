// Places and institutions that a photo can safely illustrate. No people: an
// automatic match must never put someone's face on a story.
//   match: every pattern must be found in the headline
//   query: what to search for
//   must:  what a result's title or description has to mention to be relevant
export const TOPICS = [
  { id: 'singha-durbar', match: [/सिंहदरबार|मन्त्रिपरिषद्|singha ?durbar|cabinet meeting/i], query: 'Singha Durbar', must: /singha ?durbar/i },
  { id: 'parliament', match: [/संसद|प्रतिनिधिसभा|सांसद|parliament/i], query: 'Parliament of Nepal', must: /(parliament|sansad).*(building|bhawan|bhavan|house)|(building|house).*parliament/i },
  { id: 'rastra-bank', match: [/राष्ट्र बैंक|rastra bank/i], query: 'Nepal Rastra Bank', must: /rastra bank/i },
  { id: 'stock', match: [/नेप्से|शेयर बजार|सेयर बजार|\bnepse\b/i], query: 'Nepal Stock Exchange', must: /stock exchange|nepse/i },
  { id: 'airport', match: [/त्रिभुवन.*विमानस्थल|विमानस्थल|tribhuvan.*airport|\bairport\b/i], query: 'Tribhuvan International Airport', must: /tribhuvan.*airport/i },
  { id: 'tu', match: [/त्रिभुवन विश्वविद्यालय|त्रिवि|tribhuvan university/i], query: 'Tribhuvan University', must: /tribhuvan university|kirtipur/i },
  { id: 'pulchowk', match: [/पुल्चोक क्याम्पस|pulchowk campus/i], query: 'Pulchowk Campus', must: /pulchowk/i },
  { id: 'cricket', match: [/क्रिकेट|cricket|आईसीसी/i, /नेपाल|nepal|सन्दीप/i], query: 'Kirtipur cricket ground', must: /cricket/i },
  { id: 'everest', match: [/सगरमाथा|खुम्बु|everest|khumbu/i], query: 'Sagarmatha National Park', must: /sagarmatha|khumbu|everest/i },
  { id: 'pokhara', match: [/पोखरा|pokhara/i], query: 'Phewa Lake', must: /pokhara|phewa/i },
  { id: 'metro', match: [/काठमाड(ौं|ौँ) महानगर|कामपा|kathmandu metropolitan/i], query: 'Kathmandu city', must: /kathmandu/i },
  { id: 'snow', match: [/हिमपात|snowfall/i], query: 'snow Nepal', must: /snow.*nepal|nepal.*snow/i },
  { id: 'railway', match: [/रेल विभाग|रेलवे|railway/i], query: 'Nepal Railways', must: /railway|train/i },
  { id: 'hydro', match: [/जलविद्युत|hydropower|hydroelectric/i], query: 'hydroelectric dam Nepal', must: /hydro|dam/i },
  { id: 'sugarcane', match: [/उखु|sugarcane/i], query: 'sugarcane field Nepal', must: /sugar ?cane/i },
  { id: 'paddy', match: [/धान(?![\u093E-\u094D])|\bpaddy\b/i], query: 'rice field Nepal', must: /rice|paddy/i },
  { id: 'apple', match: [/स्याउ|\bapples?\b/i], query: 'apple orchard Nepal', must: /apple/i },
  { id: 'orange', match: [/सुन्तला|\borange farm/i], query: 'orange orchard Nepal', must: /orange|citrus/i },
  { id: 'tea', match: [/इलाम.*चिया|चिया|\btea\b/i], query: 'Ilam tea garden', must: /tea/i },
  { id: 'vegetables', match: [/तरकारी|vegetables?/i], query: 'vegetable market Kathmandu', must: /vegetable/i },
  { id: 'rupee', match: [/विनिमय दर|विनिमयदर|exchange rate/i], query: 'Nepalese rupee', must: /rupee|banknote/i },
]

// Stories where an illustrative photo could suggest someone's guilt, injury or
// death. They keep the plain artwork.
const SENSITIVE =
  /हत्या|बलात्कार|करणी|आत्महत्या|मृत्यु|निधन|ज्यान|शव|पक्राउ|अभियोग|आरोप|अदालत|मुद्दा|दुर्घटना|नाबालिग|बालिका|बालक|घाइते|भ्रष्टाचार|बयान|प्रहरी|सोधपुछ|हिरासत|पीडित|\b(police|custody|interrogat(ed|ion)|murder|rap(e|ing|ist)|suicide|kill(ed|ing)?|dies|dead|death|arrest(ed)?|accus(e|ed|es)|court|charges?|bail|victim|minor|child(ren)?|abuse|injured|fraud|corruption)\b/i

// A Nepali term counts only where a word starts: धान (paddy) is also inside प्रधान.
// Endings are joined to Nepali words, so the end of a word is not checked.
const startsWord = (title, re) =>
  [...title.matchAll(new RegExp(re, 'gi'))].some((m) => !/[\u0900-\u097F]/.test(title[m.index - 1] ?? ''))

export function topicFor({ title, description }) {
  if (SENSITIVE.test(`${title} ${description}`)) return null
  // Headline only: a passing mention in the text is not what the story is about.
  return TOPICS.find((t) => t.match.every((re) => startsWord(title, re))) ?? null
}
