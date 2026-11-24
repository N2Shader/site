# 02 Dark-mode switch
Status: todo
Blocked by: 01

- A sun/moon button fixed in the top-right corner of the form page (only there). Use Nuxt UI's `UColorModeButton` if it does what's below, otherwise a `UButton` on `useColorMode()`.
- Starts from the device's setting (`preference: 'system'`). Two states: one click switches light ↔ dark. @nuxtjs/color-mode saves the choice in localStorage. It's a preference the visitor asked for, so no consent is needed (mention it in ADR-0006's consequences).
- Accessible name that says what the click does ("Switch to dark mode" / "Switch to light mode", copy in `en.json`), 44×44px target, visible focus. The icon is `aria-hidden`.
- No flash of the wrong mode on load: the prerendered page must pick the mode before the first paint (color-mode's head script).
- The consent banner stays the paper-coloured chip in both modes (owner, 2026-11-24).
- Test: the button exists only on `/form/service`, with its accessible name. In the browser, a click toggles the `dark` class and the choice survives a reload.
