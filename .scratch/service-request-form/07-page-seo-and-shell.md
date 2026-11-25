# 07 Page SEO, no-JS note and consent banner
Status: done
Blocked by: 01

- The page is indexable. Draft a title and meta description in `en.json` and flag them for the owner to replace. Add Open Graph and X card tags with `share-image-en.png`. The canonical comes from @nuxtjs/i18n (English only, so hreflang `en` + `x-default`). Reuse or extend `useLandingPageMeta` rather than copying it.
- JSON-LD: a `WebPage` for the form page through nuxt-schema-org. Check what the module adds by default on a page that doesn't call `useOrganizationSchema`.
- `sitemap.xml` lists `/form/service`. Add it to the llms.txt Pages section in `nuxt.config.ts` (absolute URL).
- Without JavaScript, a `<noscript>` note says the form needs JavaScript and gives the contact email from `contactDetails.email`.
- The consent banner stays as on the other pages (owner, 2026-11-24). Check it doesn't cover the Send button on a 320px-wide phone, and that Nuxt UI's CSS doesn't restyle it.
- `netlify.toml`: add a `Cache-Control: public, max-age=0, must-revalidate` rule for `/form/service` and `/form/service/`. Check Netlify doesn't redirect to a trailing-slash URL the canonical doesn't use (see ticket 09 in `landing-page`).
- Test: e2e head checks (title, description, canonical, og:image, robots allows indexing); sitemap and llms.txt contain the URL; the `<noscript>` note has the email.

## Comments

2026-11-25: The form page is indexable with its own search and share tags. Title "Start your project · N2Shader" and the meta description are drafts in `en.json` (`serviceRequestForm.pageMeta`) for the owner to replace. Open Graph and X tags use `share-image-en.png`; the canonical (`https://n2shader.com/form/service`) and hreflang (`x-default`, `en`, `en-GB`) come from @nuxtjs/i18n. nuxt-schema-org's defaults already give the page a WebPage (name, description, url, part of the WebSite); the page adds its missing `inLanguage` (no `about`, the Organization is only on the landing page). It's listed in `sitemap.xml` and in the llms.txt Pages section. Without JavaScript a `<noscript>` note says the form needs it and links the contact email.
- Checked with one `pnpm generate` (owner's OK): the form page's head, JSON-LD, the note, sitemap and llms.txt are as above, and the landing pages' heads (`/`, `/es`) are unchanged after `useLandingPageMeta` became the shared `useSearchAndShareMeta`.
- Consent banner: Tailwind's reset doesn't restyle it (its scoped rules are unlayered and set every property the reset touches). On a 320×568 phone the open banner covers Next on short steps and Send at the end of long ones until it's answered: the owner accepted that overlap and moved the banner flush into the viewport's bottom-right corner on every page (safe area and inside spacing kept). Recorded in ADR-0011.
- Trailing slash: per Netlify's support guide, with Pretty URLs on (the default) `/form/service` 301s to `/form/service/` because the build writes `form/service/index.html`, while the canonical has no slash; `/es` and the help entries are the same. Owner: leave it for ticket 09 to check on the deploy. `netlify.toml` revalidates both `/form/service` and `/form/service/`.
- No tests (CLAUDE.md rule).
- Code review fixes: folder-map lines for `NoScriptNote` and `useSearchAndShareMeta`; the glossary's "Share image" now covers the form page.
- /break-ui (code-level): nothing fixed. Left open: (1) the note's email can't wrap; fine for `n2shader@gmail.com`, but a much longer address would overflow the card on a 320px phone; (2) the banner keeps its rounded corners against the screen edges now that it's flush (cosmetic); (3) English-only pages (the form, the help entries) still carry `og:locale:alternate` `es_ES` from `useLocaleHead`, advertising a Spanish version that doesn't exist (pre-existing); (4) without JavaScript the prerendered Welcome step still shows Next, which would reload the page with a query string (the note covers it).
- Files: `app/composables/useSearchAndShareMeta.ts` (new, replaces `useLandingPageMeta.ts`); `app/components/ServiceRequestForm/NoScriptNote.vue` (new); `app/pages/index.vue`; `app/pages/form/service.vue`; `app/components/AnalyticsConsentBanner.vue`; `nuxt.config.ts`; `netlify.toml`; `i18n/locales/en.json`; `CLAUDE.md`; `GLOSSARY.md`; `docs/adr/0011-nuxt-ui-on-the-form-page.md`.
- Follow-ups: ticket 09 checks the trailing-slash responses (and fixes with `prerender.autoSubfolderIndex: false` if `/form/service` 301s); the owner replaces the draft title and description.
