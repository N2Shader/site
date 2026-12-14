// ADR-0010: a Spanish help entry lives at /help/<slug>/es (owner, 2026-12-11). The sitemap module pairs locales by
// stripping an /es prefix, so it can't pair /help/<slug> with /help/<slug>/es and would list the Spanish one as
// English. This gives each help entry URL its alternatives before the module works them out; the module keeps
// alternatives an entry already has. The hreflang codes are the locales' `language` in nuxt.config.ts.
const HELP_ENTRY_PATH = /^(?:https?:\/\/[^/]+)?\/help\/([^/?#]+?)(?:\/es)?\/?$/

const listHelpEntryAlternatives = (helpEntrySlug: string) => [
  { hreflang: 'x-default', href: `/help/${helpEntrySlug}` },
  { hreflang: 'en-GB', href: `/help/${helpEntrySlug}` },
  { hreflang: 'es-ES', href: `/help/${helpEntrySlug}/es` },
]

const readHelpEntrySlugFromLoc = (loc: string | undefined) => HELP_ENTRY_PATH.exec(loc ?? '')?.[1]

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('sitemap:input', (sitemapInput) => {
    sitemapInput.urls = sitemapInput.urls.map((sitemapUrl) => {
      const sitemapEntry = typeof sitemapUrl === 'string' ? { loc: sitemapUrl } : sitemapUrl
      const helpEntrySlug = readHelpEntrySlugFromLoc(sitemapEntry.loc)
      return helpEntrySlug ? { ...sitemapEntry, alternatives: listHelpEntryAlternatives(helpEntrySlug) } : sitemapUrl
    })
  })
})
