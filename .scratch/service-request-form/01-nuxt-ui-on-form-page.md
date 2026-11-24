# 01 Nuxt UI on the form page only
Status: done
Blocked by: none

Tracer: an empty, centred Nuxt UI page at `/form/service` that leaves the landing page and help entries exactly as they are.

- Install `@nuxt/ui` (v4) and `tailwindcss` (v4), and add the module. Put `@import "tailwindcss"; @import "@nuxt/ui";` in a CSS file that only the form page imports (not in `nuxt.config.ts` `css`), and wrap only the form page in `<UApp>`.
- `app/pages/form/service.vue`, English only (`definePageMeta({ i18n: { locales: ['en'] } })`), added to `nitro.prerender.routes` because nothing links to it. No background scene, no `one-screen-page` class. A `<main>` with a centred Nuxt UI card holding a placeholder heading from `en.json`.
- Keep Nuxt UI's colour mode on (ticket 02 needs it), but check what `@nuxtjs/color-mode` adds to every page (its head script, the `light`/`dark` class on `<html>`) and confirm the landing page doesn't react to it.
- Icons: bundle the icon set locally (e.g. `@iconify-json/lucide` with `icon.clientBundle` / `serverBundle`) so nothing is fetched from `api.iconify.design`. The CSP's `connect-src 'self'` blocks it.
- Fonts: Nuxt UI's theme must not make `@nuxt/fonts` pull a remote font (ADR-0007: self-hosted only, no visitor IPs sent to Google). Check the generated CSS for a remote `@font-face`, and check which font Nuxt UI's `--font-sans` resolves to.
- Known clash: `base.css` loads on every page and has unlayered global rules (`html`, `body`, `button`, `a`, `:focus-visible`). Unlayered CSS beats Tailwind's `@layer` rules, so they'd override Nuxt UI on the form page. Pick a fix with the owner (for example, put base.css's element rules in a low `@layer`, or limit them to the landing and help pages) and check the landing page looks the same afterwards.
- Finish ADR-0011 (drafted in `docs/adr/0011-nuxt-ui-on-the-form-page.md`) with what the build found. Update the CLAUDE.md stack line and folder map.
- Test: the e2e HTML for `/` and a help entry has no Tailwind or Nuxt UI CSS; `/form/service` prerenders with `lang="en-GB"` and the placeholder heading.

## Comments

2026-11-24: Built the empty Nuxt UI shell at `/form/service` (centred `UCard` with the placeholder heading in `<main>`, English only, prerendered). The landing page and help entries carry no Tailwind or Nuxt UI rules.
- Owner's choices: base.css element rules in `@layer site-base`; Nuxt UI's `nuxt-ui-colors` variables style accepted on every page; the form uses Sentient (`--font-sans: var(--font-body)`); test seams "form page renders" + "axe on the form page". The no-UI-CSS check on `/` and help was done by inspecting the built HTML, not as a test.
- Build findings (in ADR-0011): colour-mode script and `isolate` class reach every page but do nothing there; `ui.prose: false` keeps Nuxt UI's Prose components out of the help entries (caught by the spec review); icons from `@iconify-json/lucide`, never fetched; every `@font-face` is local; layer order theme < site-base < Tailwind's.
- Files: `package.json`, `pnpm-lock.yaml`, `nuxt.config.ts`, `app/pages/form/service.vue`, `app/assets/css/service-request-form.css`, `app/assets/css/base.css`, `i18n/locales/en.json`, `test/e2e/ServiceRequestFormPage.test.ts`, `test/e2e/AxeViolations.ts` (shared axe runner), `test/e2e/LandingPageAccessibility.test.ts`, `docs/adr/0011-nuxt-ui-on-the-form-page.md`, `docs/adr/0007-stack-and-libraries.md`, `CLAUDE.md`.
- Follow-ups: (1) `pnpm test` exits 1 on a pre-existing Nuxt Content SQLite race between parallel e2e builds (`database is locked`); all tests pass, and it reproduces on HEAD without this ticket. (2) The form page's inline Tailwind + Nuxt UI CSS is about 245 KB; Nuxt UI's `experimental.componentDetection` could trim it. (3) Ticket 02: `html` keeps the paper background from `site-base`, so overscroll shows paper in dark mode, and `theme-color` is the paper colour. (4) Ticket 07: check the consent banner's buttons under Tailwind's reset. (5) The stopgap `<title>` ("Tell me about your project · N2Shader") waits for ticket 07's copy.
