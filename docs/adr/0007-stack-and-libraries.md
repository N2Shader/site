# Stack and libraries for v1

Nuxt 4 + TypeScript + pnpm (the owner's usual stack). Libraries are limited to what the v1 landing page needs:

| Need | Pick | Why |
|------|------|-----|
| Locales | `@nuxtjs/i18n` | Correct lang/hreflang/canonical tags (ADR-0002) |
| Fonts | `@nuxt/fonts` | Self-hosted from n2shader.co.uk: no visitor IPs sent to Google (GDPR), preload, metric fallbacks against layout shift. Since 2026-12-01 the files come from the `@fontsource/tomorrow` and `@fontsource/dm-sans` packages through its `npm` provider (design.md) |
| Sitemap / robots / JSON-LD | `@nuxtjs/sitemap`, `@nuxtjs/robots`, `nuxt-schema-org` (they share `nuxt-site-config`) | Only the pieces v1 uses; i18n-aware; typed schema.org helpers. We rejected the `@nuxtjs/seo` bundle because it adds og-image, link-checker and skew-protection that one page doesn't need |
| llms.txt | `nuxt-llms` | Chosen over a static file at the owner's request. It's pre-1.0, so watch for breaking changes |
| Share image | Static 1200×630 PNG per locale in `public/` | Designed once the background scene exists. We rejected `nuxt-og-image` as too heavy for one page |
| Styling | Plain scoped CSS + one tokens file | One screen doesn't justify a CSS framework |
| Background scene | `three` (`three/webgpu` `WebGPURenderer` + TSL) + `gsap`, no TresJS | TresJS was tried and removed. A single decorative scene is mounted imperatively in the browser (ADR-0001). TSL render-target passes run on WebGPU and on its WebGL2 fallback; GSAP drives the ink icons (the intro stroke until 2026-12-11, ADR-0008) and, with its free DrawSVG plugin, the content reveal (SplitText until 2026-12-08, when the typed company name gave way to the logo) |
| Service request form and help entry styling | `@nuxt/ui` v4 + `tailwindcss` v4 + `@iconify-json/lucide`, on `/form/service` and `/help/<slug>` only | Added 2026-11-24 (ADR-0011): accessible fields, radio group, file upload, progress and colour mode for the wizard. Extended to the help entries 2026-11-26 for a Nuxt-docs layout. The landing page keeps plain scoped CSS |
| Help entries | `@nuxt/content` v3, one collection per locale | Added 2026-11-21 for the how-to articles at `/help` (ADR-0010). Markdown files that Decap CMS can edit later; prerendered like the landing page |
| Analytics | Google Analytics through the owner's Google Tag Manager container, loaded by `app/analytics/GoogleTagManager.ts` only after consent | Added by the owner 2026-11-17 (ADR-0006). A hand-written loader instead of `@nuxt/scripts`: one script and one consent switch don't justify a module |
| Dev tuning panel | `tweakpane` (+ `@tweakpane/core` for its types), devDependencies only | Live sliders for the ink painting's `SceneSettings` (ticket 17). Loaded only under `nuxt dev` with `#debug` in the URL. `import.meta.dev` is false in production, so neither the panel nor Tweakpane is ever bundled and Lighthouse is unaffected (ADR-0006) |
