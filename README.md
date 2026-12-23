# Unfiltered Nepal (अनफिल्टर्ड नेपाल)

A Nepali news aggregator: headline, short description, credit to the outlet and a link to the full story.

## How it works

`scripts/fetch-news.mjs` reads each outlet's RSS feed and writes `public/news.json`.
The site is static and reads only that file. GitHub Actions rebuilds it about every 30 minutes.

## Develop

```sh
npm ci
npm run fetch   # writes public/news.json (needs access to the outlets)
npm run dev
```

`npm run lint`, `npm test` and `npm run build` are the checks.

- Add or remove outlets in `src/config/sources.json`.
- Set the contact address for removal requests in `src/config/site.ts`.
- Interface text (Nepali and English) is in `src/i18n/index.ts`.

## Custom domain

1. At your DNS provider, point the domain to GitHub Pages
   ([GitHub's records](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)).
2. In the repository: Settings → Pages → Custom domain, then enable "Enforce HTTPS".
3. Run the "Deploy to GitHub Pages" workflow once so links and the sitemap use the new domain.

No code change is needed.

## Before launch

- Check each outlet's feed terms; images are loaded directly from their servers.
- Check whether Nepal's online news media registration rules apply to an aggregator.
