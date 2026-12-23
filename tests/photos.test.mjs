import test from 'node:test'
import assert from 'node:assert/strict'
import { topicFor, TOPICS } from '../scripts/lib/topics.mjs'
import { addPhotos, pickCommons, pickBrave } from '../scripts/lib/photos.mjs'

const story = (title, description = '') => ({ title, description })
const bank = TOPICS.find((t) => t.id === 'rastra-bank')

const page = (index, title, extra = {}) => ({
  index,
  title,
  imageinfo: [{
    thumburl: `https://upload.wikimedia.org/${index}.jpg`,
    descriptionurl: `https://commons.wikimedia.org/wiki/${index}`,
    mime: 'image/jpeg', width: 1600, height: 900,
    extmetadata: { LicenseShortName: { value: 'CC BY-SA 4.0' }, Artist: { value: '<a href="#">A. Writer</a>' } },
    ...extra,
  }],
})
const commons = { query: { pages: { a: page(1, 'File:Nepal Rastra Bank.jpg') } } }
const brave = {
  results: [
    { title: 'Nepal Rastra Bank', url: 'https://www.ratopati.com/x', thumbnail: { src: 'https://imgs.search.brave.com/a' } },
    { title: 'Nepal Rastra Bank building', url: 'https://example.org/y', thumbnail: { src: 'https://imgs.search.brave.com/b' } },
    { title: 'Unrelated', url: 'https://example.org/z', thumbnail: { src: 'https://imgs.search.brave.com/c' } },
  ],
}

test('topics come from the headline; sensitive stories get none', () => {
  assert.equal(topicFor(story('राष्ट्र बैंकले ऋणपत्र जारी गर्‍यो'))?.id, 'rastra-bank')
  assert.equal(topicFor(story('विमानस्थलमा एक जना पक्राउ')), null)
  assert.equal(topicFor(story('Airport worker', 'He was arrested on Monday')), null)
  assert.equal(topicFor(story('भारतमा क्रिकेट प्रतियोगिता')), null)
})

test('a Nepali term inside another word does not match', () => {
  assert.equal(topicFor(story('प्रधानमन्त्री कार्यालयको निर्णय')), null)
  assert.equal(topicFor(story('धानको उत्पादन बढ्यो'))?.id, 'paddy')
  assert.equal(topicFor(story('धान रोप्ने तयारीमा प्रहरी')), null)
})

test('pictures of named people are never used', () => {
  const reply = { query: { pages: { a: page(1, 'File:A_Name,_Member_of_Nepal_Rastra_Bank.jpg') } } }
  assert.deepEqual(pickCommons(reply, bank), [])
})

test('Commons results must be relevant, free, landscape photos', () => {
  const picked = pickCommons({ query: { pages: {
    ok: page(2, 'File:Nepal Rastra Bank.jpg'),
    other: page(1, 'File:Some temple.jpg'),
    old: page(5, 'File:Nepal Rastra Bank 1950s.jpg'),
    logo: page(3, 'File:Nepal Rastra Bank logo.jpg'),
    tall: page(4, 'File:Nepal Rastra Bank door.jpg', { width: 900, height: 1600 }),
  } } }, bank)
  assert.deepEqual(picked.map((p) => [p.credit, p.licence]), [['A. Writer', 'CC BY-SA 4.0']])
})

test('Brave results skip followed outlets and unrelated titles', () => {
  assert.deepEqual(pickBrave(brave, bank, ['ratopati.com']).map((p) => p.credit), ['example.org'])
})

async function run({ commonsReply, previous = [], articles = [story('राष्ट्र बैंक')] }) {
  const calls = []
  await addPhotos(articles, {
    getJson: async (url) => {
      const provider = url.includes('brave') ? 'brave' : 'commons'
      calls.push(provider)
      if (provider === 'brave') return brave
      if (commonsReply instanceof Error) throw commonsReply
      return commonsReply
    },
    braveKey: 'test', previous, pause: 0, blockedHosts: ['ratopati.com'],
  })
  return { calls, articles }
}

test('Brave is asked only when Commons has nothing relevant', async () => {
  const found = await run({ commonsReply: commons })
  assert.deepEqual(found.calls, ['commons'])
  const none = await run({ commonsReply: {} })
  assert.deepEqual(none.calls, ['commons', 'brave'])
  assert.equal(none.articles[0].photo.provider, 'brave')
  const failed = await run({ commonsReply: new Error('429') })
  assert.deepEqual(failed.calls, ['commons'])
  assert.equal(failed.articles[0].photo, undefined)
})

test('earlier Commons photos are reused and earlier Brave photos are not', async () => {
  const photo = (provider) => ({ src: 's', page: 'p', credit: 'c', provider, topic: 'rastra-bank' })
  const reused = await run({ commonsReply: {}, previous: [{ photo: photo('commons') }] })
  assert.deepEqual(reused.calls, [])
  const again = await run({ commonsReply: {}, previous: [{ photo: photo('brave') }] })
  assert.deepEqual(again.calls, ['commons', 'brave'])
})
