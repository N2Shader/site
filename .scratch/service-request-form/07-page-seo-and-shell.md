# 07 Page SEO, no-JS note and consent banner
Status: todo
Blocked by: 01

- The page is indexable. Draft a title and meta description in `en.json` and flag them for the owner to replace. Add Open Graph and X card tags with `share-image-en.png`. The canonical comes from @nuxtjs/i18n (English only, so hreflang `en` + `x-default`). Reuse or extend `useLandingPageMeta` rather than copying it.
- JSON-LD: a `WebPage` for the form page through nuxt-schema-org. Check what the module adds by default on a page that doesn't call `useOrganizationSchema`.
- `sitemap.xml` lists `/form/service`. Add it to the llms.txt Pages section in `nuxt.config.ts` (absolute URL).
- Without JavaScript, a `<noscript>` note says the form needs JavaScript and gives the contact email from `contactDetails.email`.
- The consent banner stays as on the other pages (owner, 2026-11-24). Check it doesn't cover the Send button on a 320px-wide phone, and that Nuxt UI's CSS doesn't restyle it.
- `netlify.toml`: add a `Cache-Control: public, max-age=0, must-revalidate` rule for `/form/service` and `/form/service/`. Check Netlify doesn't redirect to a trailing-slash URL the canonical doesn't use (see ticket 09 in `landing-page`).
- Test: e2e head checks (title, description, canonical, og:image, robots allows indexing); sitemap and llms.txt contain the URL; the `<noscript>` note has the email.
