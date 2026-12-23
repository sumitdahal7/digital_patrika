import test from 'node:test'
import assert from 'node:assert/strict'
import { parseFeed, categorize, excerpt } from '../scripts/lib/feed.mjs'
import { mergeArticles } from '../scripts/lib/merge.mjs'

const source = { id: 's', url: 'https://example.com/feed', category: 'general' }
const now = new Date('2026-01-10T00:00:00Z')
const rss = (items) => `<rss><channel>${items}</channel></rss>`

test('cleans entities, markup and the WordPress footer', () => {
  const [a] = parseFeed(
    rss(`<item><title>Nepal&#8217;s &amp;amp; more</title><link>https://example.com/a</link>
      <description><![CDATA[<p><img src="http://example.com/i.jpg">Hello&nbsp;world [&hellip;]</p>
      <p>The post <a href="#">X</a> appeared first on <a href="#">Y</a>.</p>]]></description>
      <pubDate>Fri, 09 Jan 2026 10:00:00 +0545</pubDate></item>`),
    source, now
  )
  assert.equal(a.title, 'Nepal’s & more')
  assert.equal(a.description, 'Hello world…')
  assert.equal(a.imageUrl, 'https://example.com/i.jpg')
  assert.equal(a.publishedAt, '2026-01-09T04:15:00.000Z')
})

test('drops unsafe links and survives bad or future dates', () => {
  const items = parseFeed(
    rss(`<item><title>bad</title><link>javascript:alert(1)</link></item>
      <item><title>a</title><link>https://example.com/a</link><pubDate>२०८२ पुस</pubDate></item>
      <item><title>b</title><link>https://example.com/b</link><pubDate>2030-01-01</pubDate></item>`),
    source, now
  )
  assert.deepEqual(items.map((i) => i.publishedAt), [now.toISOString(), now.toISOString()])
})

test('reads Atom feeds', () => {
  const [a] = parseFeed(
    `<feed><entry><title>T</title><link rel="alternate" href="https://example.com/t"/>
     <published>2026-01-01T00:00:00Z</published><category term="Sports"/></entry></feed>`,
    source, now
  )
  assert.equal(a.link, 'https://example.com/t')
  assert.equal(a.publishedAt, '2026-01-01T00:00:00.000Z')
  assert.equal(a.category, 'sports')
})

test('Nepali keywords match word starts only', () => {
  const run = (title) => categorize({ title, description: '', tags: [], fallback: 'general' })
  assert.equal(run('मौसम बदलियो'), 'general')
  assert.equal(run('सरकारले निर्णय गर्‍यो'), 'politics')
  assert.equal(run('त्रिभुवन विश्वविद्यालय'), 'general')
})

test('excerpt cuts on a word boundary', () => {
  assert.equal(excerpt('alpha beta gamma', 12), 'alpha beta…')
})

test('merge keeps earlier stories, first-seen dates, and drops old ones', () => {
  const item = (link, publishedAt, title = link) => ({ link, publishedAt, title, sourceId: 's' })
  const merged = mergeArticles(
    [item('a', '2026-01-09T12:00:00.000Z', 'new title')],
    [
      item('a', '2026-01-09T00:00:00.000Z'),
      item('b', '2026-01-08T00:00:00.000Z'),
      item('old', '2025-12-01T00:00:00.000Z'),
    ],
    new Set(['s']), now
  )
  assert.deepEqual(merged.map((m) => m.link), ['a', 'b'])
  assert.equal(merged[0].title, 'new title')
  assert.equal(merged[0].publishedAt, '2026-01-09T00:00:00.000Z')
})

test('reads a plain <image> tag as the thumbnail', () => {
  const [a] = parseFeed(
    rss(`<item><title>T</title><link>https://example.com/a</link>
      <image>https://example.com/pic.jpg</image></item>`),
    source, now
  )
  assert.equal(a.imageUrl, 'https://example.com/pic.jpg')
})
