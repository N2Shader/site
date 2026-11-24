# 02 Dark-mode switch
Status: done
Blocked by: 01

- A sun/moon button fixed in the top-right corner of the form page (only there). Use Nuxt UI's `UColorModeButton` if it does what's below, otherwise a `UButton` on `useColorMode()`.
- Starts from the device's setting (`preference: 'system'`). Two states: one click switches light ↔ dark. @nuxtjs/color-mode saves the choice in localStorage. It's a preference the visitor asked for, so no consent is needed (mention it in ADR-0006's consequences).
- Accessible name that says what the click does ("Switch to dark mode" / "Switch to light mode", copy in `en.json`), 44×44px target, visible focus. The icon is `aria-hidden`.
- No flash of the wrong mode on load: the prerendered page must pick the mode before the first paint (color-mode's head script).
- The consent banner stays the paper-coloured chip in both modes (owner, 2026-11-24).
- Test: the button exists only on `/form/service`, with its accessible name. In the browser, a click toggles the `dark` class and the choice survives a reload.

## Comments

2026-11-24: Built the dark-mode switch: a ghost `UButton` (44×44, fixed top right, first in the tab order inside `<main>`) on `useColorMode()`. It follows the device until clicked, then swaps light ↔ dark; @nuxtjs/color-mode keeps the choice in localStorage and its head script sets the class before the first paint. The name comes from `en.json` ("Switch to dark mode" / "Switch to light mode"), and the sun/moon icons are `aria-hidden` and follow the `dark` class.
- Owner's choices: a solid full-opacity focus ring instead of Nuxt UI's 25% one (1.7:1 / 2.2:1); the spec's accessibility target lowered from AAA to AA for the form page; `<html>` takes `--ui-bg` on the form page so overscroll matches the mode; no automated test for this ticket. The built HTML was inspected instead: one switch on `/form/service` and none on `/` or help, icons hidden, classes generated, head script in `<head>`.
- Files: `app/components/DarkModeSwitch.vue` (new), `app/pages/form/service.vue`, `app/assets/css/service-request-form.css`, `i18n/locales/en.json`, `docs/adr/0006-v1-scope-and-done.md`, `docs/adr/0011-nuxt-ui-on-the-form-page.md`, `.scratch/service-request-form/spec.md`, `GLOSSARY.md` ("Dark-mode switch"), `CLAUDE.md`.
- Follow-ups: (1) the `theme-color` meta stays the paper colour in both modes. (2) The switch is fixed and transparent, so once the steps grow it could sit over content or a focused field (2.4.11, AA). Check in tickets 03/05. (3) Ticket 07: the consent banner inherits `color-scheme: dark` from `body` in dark mode; no visible effect seen, but confirm. (4) color-mode writes `nuxt-color-mode = system` to localStorage on every page after hydration, not only after a click (recorded in ADR-0006).
