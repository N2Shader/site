---
status: accepted
---

# Nuxt UI on the service request form page only

The service request form at `/form/service` is styled with Nuxt UI v4 and its default theme (owner, 2026-11-24). This is an exception to ADR-0007's "plain scoped CSS, no framework", which still holds for the landing page and help entries.

The owner first considered formGrid, a hosted form builder, but chose a form of our own for more control and fewer surprises. The form rarely changes, so its steps are hand-written Vue components, not a JSON schema. Nuxt UI brings accessible fields, a radio group, a file upload, a progress bar and colour mode, which a wizard needs and one screen of plain CSS didn't.

Nuxt UI needs Tailwind CSS v4, whose reset (preflight) restyles every element on any page that loads it. So the Tailwind + Nuxt UI stylesheet is imported by the form page only, never from `nuxt.config.ts` `css`, and only the form page is wrapped in `<UApp>`. The landing page and help entries must render and score exactly as before.

The form follows the device's light or dark setting until the visitor clicks a sun/moon switch in its top-right corner. The choice is remembered in localStorage (owner, 2026-11-24).

## Consequences

What ticket 01's build showed (Nuxt UI 4.13, Tailwind 4.3, 2026-11-24):

- The stylesheet is `app/assets/css/service-request-form.css`, imported by `app/pages/form/service.vue`. Nuxt inlines it into that page's HTML only. The landing page and help entries carry no Tailwind CSS and no Nuxt UI component rules.
- Some Nuxt UI pieces still reach every page. None of them changes how the landing page or the help entries look:
  - `@nuxtjs/color-mode`'s inline head script, which adds a `light` or `dark` class to `<html>` in the browser (the server HTML has neither). Only Nuxt UI's CSS has `.dark`/`.light` rules, and the other pages don't load it.
  - Nuxt UI's colours plugin puts `<style id="nuxt-ui-colors">` in every head: about 6.5 KB of `--ui-color-*` custom properties in `@layer theme`, with no visible effect off the form page. Accepted by the owner (2026-11-24) rather than stripping the plugin and writing the variables ourselves.
  - The `isolate` class on `<div id="__nuxt">`. The `.isolate` rule only exists in Tailwind's CSS, so it does nothing on the other pages. On the form page it gives Nuxt UI's overlays their own stacking context.
- With `@nuxt/content` installed, Nuxt UI registers its own global `Prose*` components, which would replace mdc's in the help entries' `ContentRenderer` (Tailwind classes, `ULink`, anchor icons). `nuxt.config.ts` sets `ui.prose: false`, so the help entries keep mdc's plain prose (ADR-0010). The spec review caught this; the two help entries have no body yet, so the server HTML hadn't shown it.
- `base.css`'s element rules (`*`, `html`, `body`, `a`, `button`, `::selection`, `:focus-visible`) sit in `@layer site-base` (owner's choice, 2026-11-24, over scoping them to the other pages with a class). The layer order on the form page comes out as `theme` (the colours style) < `site-base` (the linked entry stylesheet) < Tailwind's `properties`, `base`, `components`, `utilities` (the page's inline style), so Nuxt UI wins there. This relies on the global `css` stylesheet coming before the page's CSS in the head, which is how Nuxt orders them. On the landing page and help entries nothing else is layered and no component rule uses `:where()` or `:global`, so the scoped rules beat the element rules just as before. The class and attribute rules (one-screen lock, difference blend, `.paper-chip`, content reveal) stay unlayered.
- The form page uses the site's Sentient (owner, 2026-11-24): the CSS file sets Tailwind's `--font-sans` to `var(--font-body)`. Every `@font-face` in the build points to `/fonts/` or `local()`, with no remote font (ADR-0007).
- Icons: `@iconify-json/lucide` is installed. `nuxt.config.ts` `icon` renders them from that set during the prerender (`serverBundle`), bundles every icon in use for the browser (`clientBundle.scan`, plus Nuxt UI's own), and never fetches one (`provider.client: 'none'`, `fallbackToApi: false`). The CSP's `connect-src 'self'` blocks the Iconify API, and a static site has no `/api/_nuxt_icon` handler.
- The form page's inline Tailwind + Nuxt UI CSS is about 245 KB, because Nuxt UI writes its whole component library into Tailwind's sources. Nuxt UI's `experimental.componentDetection` would trim it to the components in use. Left for later, since the feature comes first.
- The dark-mode switch (`app/components/DarkModeSwitch.vue`, ticket 02) is a `UButton` on `useColorMode()`, not `UColorModeButton`, whose accessible name comes from Nuxt UI's locale instead of `en.json`. Its sun and moon icons follow the `dark` class from color-mode's head script, so they're right from the first paint. Its name reads "Switch to dark mode" in the prerendered HTML and corrects itself on mount. Nuxt UI's default focus ring (the inverted colour at 25%, about 1.7:1 light and 2.2:1 dark) failed 3:1, so the switch uses the full-opacity inverted colour (owner, 2026-11-24). It's `absolute` at the top right, not fixed, so it scrolls away instead of floating over fields on a long step, and `<main>` leaves room for it above the card (owner, 2026-11-24, ticket 03). The form page's `<html>` takes `--ui-bg`, so overscroll matches the mode. The browser's `theme-color` meta is still the paper colour in both modes.
- The form page aims for WCAG 2.2 AA, not the site's AAA where feasible (owner, 2026-11-24, in the spec).
- The consent banner keeps its own paper-coloured chip on the form page, in both colour modes (ADR-0006). Its scoped rules are unlayered, so they still beat Tailwind's reset. Any button property the banner left to the browser default now gets Tailwind's reset value instead (ticket 07 checks it).
- Nuxt UI's light-mode error colour (red-500) is 3.82:1 on the white card, under AA for the error messages and the required-field asterisks, so the form page's light mode uses red-600 (4.76:1) for `--ui-error` (owner, 2026-11-24, ticket 04). Dark mode keeps red-400 (6.19:1).
- Ticket 07 checked the consent banner on the form page: Tailwind's reset changes nothing it shows, because its scoped rules are unlayered and set every button property the reset touches, and both sheets use `border-box`. On a 320×568 phone the open banner covers Next on short steps and Send at the end of long ones until the visitor answers it; the owner accepted that overlap (2026-11-25) and moved the banner flush into the viewport's bottom-right corner on every page.
