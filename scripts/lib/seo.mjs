// What search engines read before any JavaScript runs.
const LIMIT = 30
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ENTITIES[c])

/** Plain headline list for one page. The app replaces it as soon as it starts. */
export function headlineList(heading, articles, sources, sections) {
  const names = new Map(sources.map((s) => [s.id, s.name]))
  const items = articles.slice(0, LIMIT).map(
    (a) => `<li style="margin:0 0 1rem">
<h2 style="font-weight:700"><a href="${escapeHtml(a.link)}" rel="noopener">${escapeHtml(a.title)}</a></h2>
<p>${escapeHtml(a.description ?? '')}</p>
<p><small>स्रोत: ${escapeHtml(names.get(a.sourceId) ?? a.sourceId)}</small></p>
</li>`
  )
  const nav = sections.map(([href, label]) => `<a href="${href}" style="margin-right:1rem">${escapeHtml(label)}</a>`)

  return `<div style="max-width:42rem;margin:0 auto;padding:1rem">
<h1 style="font-weight:800;font-size:1.5rem">${escapeHtml(heading)}</h1>
<nav style="margin:.5rem 0 1.5rem">${nav.join('\n')}</nav>
<ul>${items.join('\n')}</ul>
</div>`
}

/** WebSite and Organization data for the home page. */
export function siteJsonLd(site) {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${site}/#organization`,
        name: 'Unfiltered Nepal',
        alternateName: 'अनफिल्टर्ड नेपाल',
        url: `${site}/`,
        logo: `${site}/icon-512.png`,
      },
      {
        '@type': 'WebSite',
        '@id': `${site}/#website`,
        name: 'Unfiltered Nepal',
        url: `${site}/`,
        publisher: { '@id': `${site}/#organization` },
      },
    ],
  }
  // "<" is escaped so no value can close the script element.
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
}
