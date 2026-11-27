---
status: accepted
---

# Help entries in Nuxt Content, one collection and one folder per locale

Help entries are how-to articles for the owner's clients, served at `/help/<slug>`. They're Markdown files read by `@nuxt/content` v3 and prerendered like the landing page (ADR-0001). For now there are only two, so there's no `/help` index and no link to them from the landing page (owner's choice, 2026-11-21).

**Amended 2026-11-26:** the help entries now look like the Nuxt docs (owner): a simple header (the logo and name link home, the dark-mode switch on the right), a side navigation listing every entry, and the entry in Nuxt UI's prose. They're built from Nuxt UI's own docs components (`UHeader`, `UPage`, `UPageAside`, `UContentNavigation`, `UPageHeader`, `UPageBody`), so the help page joins the form page under ADR-0011. The navigation comes from `queryCollectionNavigation` on the locale's collection; on phones it moves into the header's menu. There's no table of contents on the right yet, since the entries have no body.

For locales we chose one collection per locale (`help_en`, `help_es` in `content.config.ts`), with the files in `content/help/<locale>/<slug>.md`, and the same slug in both languages. One route, `app/pages/help/[slug].vue`, reads the current locale's collection, and @nuxtjs/i18n adds the `/es` prefix (ADR-0002). So the Spanish version of `/help/<slug>` is `/es/help/<slug>`, and the canonical and hreflang links pair them up without a per-entry mapping. This folder layout is also Decap CMS's `multiple_folders` i18n structure, so a Decap collection can later write into it as is.

We rejected translated slugs (`/es/ayuda/como-...`). They'd help Spanish search a little, but each entry would then need a key linking its two files and per-page i18n route params to keep hreflang right.

This is a stopgap. Once there are enough entries to need an index and search, we'll probably move to [Docus](https://github.com/nuxt-content/docus) (owner, 2026-11-21). Docus is a docs theme built on Nuxt Content, and it brings its own collections, routes and layout. `content.config.ts` and `app/pages/help/[slug].vue` are kept small so they're cheap to drop then. The Markdown entries carry over. Before moving them, check the folder layout Docus expects for locales, and that it can still run under `/help` beside the landing page.

## Consequences

- Until the first Spanish entry exists, the page allows English only (`definePageMeta({ i18n: { locales: ['en'] } })`), so no `/es/help/...` route, hreflang link or sitemap URL points to a missing page. Once a Spanish entry exists, drop that line and add `es: '/es/help'` to `HELP_ENTRY_ROUTE_PREFIXES` in `nuxt.config.ts`. If only some entries get translated, each untranslated entry's hreflang will point to a 404 until it's handled.
- Nothing links to the entries, so `nuxt.config.ts` lists every file in `content/help/<locale>/` as a prerender route. A new file is published without any config change.
- The one-screen lock (ADR-0004) and the background scene belong to the landing page only, through its `oneScreen` page meta. The help entries scroll, have no scene and no difference blend (ADR-0009).
- Docus is built on the same Nuxt UI docs components, so the layout carries over if we move to it.
- The content database is built with Node's built-in sqlite (`experimental.sqliteConnector: 'native'`, Node 24), so there's no native `better-sqlite3` build.
- `@nuxt/content` depends on zod 3, so `zod@^4` is a direct dependency. That keeps the zod 4 peer of `@nuxtjs/robots` and `@nuxtjs/sitemap` on version 4.
