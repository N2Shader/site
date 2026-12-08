/*
 * Nuxt UI theme overrides for the service request form and the help entries (ADR-0011). The brand colours themselves
 * are CSS variables in app/assets/css/nuxt-ui-pages.css.
 *
 * Solid primary buttons (Next, Send, Go to home) take the brand White label in both colour modes (owner, 2026-12-08):
 * Nuxt UI's `text-inverted` would be Indigo in dark mode. White on Orange is 3.5:1, below AA for normal-size text, an
 * accepted risk (owner). Nuxt UI appends this compound variant to its own, and tailwind-merge keeps this text colour.
 */
export default defineAppConfig({
  ui: {
    button: {
      compoundVariants: [{ color: 'primary', variant: 'solid', class: 'text-[#faf0ec]' }],
    },
  },
})
