import { defineCollection, defineContentConfig, z } from '@nuxt/content'

// Help entries, one collection per locale (ADR-0010). A file at content/help/<locale>/<slug>.md becomes the path
// /help/<slug> in its locale's collection, and i18n adds the /es prefix to the route (ADR-0002). This folder layout is
// Decap CMS's `multiple_folders` i18n structure, so a Decap collection can write straight into it later.
// Future: once there are enough entries for an index and search, we'll probably move to Docus
// (https://github.com/nuxt-content/docus), which brings its own collections, routes and layout. These collections
// and app/pages/help/[slug].vue would then go; check the Docus folder layout for locales before moving the files.
const defineHelpCollection = (localeCode: 'en' | 'es') =>
  defineCollection({
    type: 'page',
    source: {
      include: `help/${localeCode}/**/*.md`,
      prefix: '/help',
    },
    // Hidden unless the front matter says `public: true` (owner, 2026-12-11): a hidden entry gets no route, no place
    // in the side navigation and a 404. Set it in both locales' files together, so hreflang never points to a 404.
    schema: z.object({
      public: z.boolean().default(false),
    }),
  })

export default defineContentConfig({
  collections: {
    help_en: defineHelpCollection('en'),
    help_es: defineHelpCollection('es'),
  },
})
