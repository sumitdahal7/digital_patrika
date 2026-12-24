import test from 'node:test'
import assert from 'node:assert/strict'
import { headlineList, siteJsonLd } from '../scripts/lib/seo.mjs'

test('headlines are escaped and credited', () => {
  const html = headlineList(
    'Home',
    [{ title: '<script>x</script>', description: 'a & b', link: 'https://e.org/?a="1"', sourceId: 's' }],
    [{ id: 's', name: 'Outlet' }],
    []
  )
  assert.ok(!html.includes('<script>'))
  assert.ok(html.includes('a &amp; b'))
  assert.ok(html.includes('href="https://e.org/?a=&quot;1&quot;"'))
  assert.ok(html.includes('स्रोत: Outlet'))
})

test('structured data names the site and the organisation', () => {
  const json = siteJsonLd('https://example.org').replace(/<\/?script[^>]*>/g, '')
  assert.deepEqual(JSON.parse(json)['@graph'].map((n) => n['@type']), ['Organization', 'WebSite'])
})
