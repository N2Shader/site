import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { defineNuxtModule } from 'nuxt/kit'
import EnglishMessages from './i18n/locales/en.json'

const SITE_URL = 'https://n2shader.co.uk'

// ADR-0010: nothing links to the help entries yet, so the prerender crawler can't find them. Every public Markdown
// file in content/help/<locale>/ becomes a route, the Spanish ones with /es at the end (owner, 2026-12-11).
const HELP_ENTRY_ROUTE_BUILDERS = {
  en: (helpEntrySlug: string) => `/help/${helpEntrySlug}`,
  es: (helpEntrySlug: string) => `/help/${helpEntrySlug}/es`,
} as const

// @nuxtjs/i18n puts the locale first (/es/help/<slug>); the owner wants it last on the help entries (2026-12-11). This
// runs after the i18n module has localized the pages and moves the Spanish help route's /es to the end. The i18n
// module adds its `pages:resolved` hook from `modules:done`, so this one does too, later in the module order. The route
// keeps its i18n name (`help-slug___es`), which is what the module reads the locale from, so the Spanish messages,
// canonical and hreflang links all follow the new path.
const moveHelpEntryLocaleToEnd = (pages: { path: string }[]) => {
  for (const page of pages) {
    const helpEntryPath = /^\/es(\/help\/.+)$/.exec(page.path)?.[1]
    if (helpEntryPath) page.path = `${helpEntryPath}/es`
  }
}

const HelpEntryLocaleSuffixModule = defineNuxtModule({
  setup: (_options, nuxt) => {
    nuxt.hook('modules:done', () => {
      nuxt.hook('pages:resolved', moveHelpEntryLocaleToEnd)
    })
  },
})

// An entry is public only with `public: true` in its front matter (content.config.ts, off by default); a hidden entry
// gets no route, so the prerender never asks for a page that answers 404.
const isPublicHelpEntryFile = (helpEntryFileUrl: URL) => {
  const frontMatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(helpEntryFileUrl, 'utf8'))?.[1] ?? ''
  return /^public:\s*true\s*$/m.test(frontMatter)
}

const listHelpEntryRoutes = () =>
  Object.entries(HELP_ENTRY_ROUTE_BUILDERS).flatMap(([localeCode, buildHelpEntryRoute]) => {
    const helpEntryFolder = new URL(`./content/help/${localeCode}/`, import.meta.url)
    if (!existsSync(helpEntryFolder)) return []
    return readdirSync(helpEntryFolder)
      .filter((fileName) => fileName.endsWith('.md'))
      .filter((fileName) => isPublicHelpEntryFile(new URL(fileName, helpEntryFolder)))
      .map((fileName) => buildHelpEntryRoute(fileName.slice(0, -'.md'.length)))
  })

export default defineNuxtConfig({
  compatibilityDate: '2026-11-12',
  modules: [
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxtjs/i18n',
    '@nuxt/content',
    '@nuxtjs/sitemap',
    '@nuxtjs/robots',
    'nuxt-schema-org',
    'nuxt-llms',
    // ADR-0011: styles the service request form only; its Tailwind + Nuxt UI CSS is imported by that page alone.
    '@nuxt/ui',
    // After @nuxtjs/i18n, so its page hook runs once the i18n routes exist.
    HelpEntryLocaleSuffixModule,
  ],
  css: ['~/assets/css/tokens.css', '~/assets/css/base.css'],
  // The brand fonts (design.md), self-hosted from the installed Fontsource packages (@fontsource/tomorrow,
  // @fontsource/dm-sans): the `npm` provider reads their files from node_modules, and @nuxt/fonts serves them from
  // /_fonts/ with metric-matched fallbacks (ADR-0007). Pinned to `npm` so no other provider (Google, say) answers first.
  fonts: {
    families: [
      { name: 'Tomorrow', provider: 'npm', weights: ['400 700'], styles: ['normal'] },
      { name: 'DM Sans', provider: 'npm', weights: ['400 700'], styles: ['normal', 'italic'] },
    ],
  },
  app: {
    head: {
      // viewport-fit=cover lets the layout use the safe-area insets on notched phones.
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      // The paper colour (--paper in tokens.css), so the browser chrome blends with the page.
      meta: [{ name: 'theme-color', content: '#faf0ec' }],
      // The favicon is the brand's White symbol on a Black tile, readable on light and dark tabs; iOS home screens take
      // the opaque 180×180 PNG of the same tile (owner, 2026-12-08).
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
      ],
    },
  },
  // ADR-0011: with @nuxt/content installed, Nuxt UI registers its Prose components globally, so the help entries'
  // ContentRenderer writes their Markdown in Nuxt UI's docs prose. The help page is the only ContentRenderer, and it
  // loads the Nuxt UI CSS those components need.
  // ADR-0011: Nuxt UI's icons come from the installed @iconify-json/lucide set, rendered into the prerendered HTML and
  // bundled for the browser. Nothing is fetched at runtime: the CSP's connect-src 'self' blocks the Iconify API, and
  // a static site has no /api/_nuxt_icon handler for the browser to call.
  icon: {
    serverBundle: { collections: ['lucide'] },
    clientBundle: { scan: true },
    provider: { server: 'server', client: 'none' },
    fallbackToApi: false,
  },
  // The help entries (ADR-0010). Node's built-in sqlite (Node 24 locally and on Netlify) builds the content database,
  // so no native better-sqlite3 build is needed.
  content: {
    experimental: { sqliteConnector: 'native' },
  },
  // Shared by sitemap, robots and schema-org (ADR-0003).
  site: {
    url: SITE_URL,
    name: 'N2Shader',
  },
  // ADR-0002: English at /, Spanish at /es, no browser-language redirect.
  i18n: {
    baseUrl: SITE_URL,
    defaultLocale: 'en',
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false,
    // Messages in i18n/locales/ hold the copy and the contact details, the one source for markup and JSON-LD (ADR-0003).
    // Regional codes, so og:locale gets the en_GB / es_ES form Open Graph expects; hreflang lists both forms.
    locales: [
      { code: 'en', language: 'en-GB', name: 'English', file: 'en.json' },
      { code: 'es', language: 'es-ES', name: 'Español', file: 'es.json' },
    ],
  },
  // ADR-0003: one sitemap.xml for both locales. With i18n prefixes the module would otherwise
  // write a sitemap index plus one sitemap per locale; the hreflang alternates come either way.
  sitemap: {
    sitemaps: false,
  },
  // ADR-0003: the module's default `User-agent: *` group allows every crawler. This group also names the
  // search crawlers, AI answer crawlers and AI-use tokens, so a later catch-all rule can't shut them out.
  // @nuxtjs/sitemap adds the Sitemap line.
  robots: {
    groups: [
      {
        userAgent: [
          'Googlebot',
          'Bingbot',
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'ClaudeBot',
          'Claude-SearchBot',
          'PerplexityBot',
          'Google-Extended',
          'Applebot-Extended',
        ],
        allow: ['/'],
      },
    ],
  },
  // The English description from the locale messages, so llms.txt says what the page says (ADR-0003).
  llms: {
    domain: SITE_URL,
    title: 'N2Shader',
    description: EnglishMessages.landingPage.description,
    sections: [
      {
        title: 'Pages',
        links: [
          // Absolute, because nuxt-llms prints hrefs as given and llms.txt is read as raw text.
          { title: 'N2Shader (English)', href: `${SITE_URL}/` },
          { title: 'N2Shader (Español)', href: `${SITE_URL}/es` },
          { title: 'Service request form', href: `${SITE_URL}/form/service` },
        ],
      },
      // Nuxt Content links each entry to its raw Markdown at /raw/help/<slug>.md. Both locales share that address and
      // it serves the English file, so only the public English entries are listed (owner, 2026-12-11); the Spanish
      // ones are found through the sitemap and hreflang. Naming a collection here also stops Nuxt Content adding a
      // section for every collection, the hidden entries included. `public` is stored as 0/1 in SQLite.
      {
        title: 'Help entries',
        contentCollection: 'help_en',
        contentFilters: [
          { field: 'extension', operator: '=', value: 'md' },
          { field: 'public', operator: '=', value: '1' },
        ],
      },
    ],
  },
  // ADR-0001: everything is prerendered by `nuxt generate`.
  nitro: {
    prerender: {
      // Nothing links to the service request form yet either (ADR-0011).
      routes: ['/', '/es', '/form/service', ...listHelpEntryRoutes()],
      crawlLinks: true,
    },
  },
})
