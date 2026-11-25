# Spec: service request form

Decided in a grilling session with the owner, 2026-11-24.

## Goal
A prospective client tells N2Shader what they want built, one short step at a time, and the answers reach the owner as a Netlify Forms submission.

## Users
- Prospective clients the owner sends the link to, on desktop and mobile, including keyboard and screen-reader users.
- Search engines (the page is indexable).

## Page
- `/form/service`, English only (`definePageMeta({ i18n: { locales: ['en'] } })`, like the help entries, ADR-0010). Nothing links to it yet, so it's listed as a prerender route in `nuxt.config.ts`.
- The page is just the form: no navbar, no footer, no background scene, no one-screen lock. The wizard card sits in the centre of the screen.
- Styled with Nuxt UI's default theme, loaded on this page only (ADR-0011). The landing page and help entries don't change.
- Light and dark mode: follows the device until the visitor clicks the sun/moon switch in the top-right corner. Two states, remembered in localStorage.
- The analytics consent banner stays, unchanged (still the paper-coloured chip in dark mode), bottom right (ADR-0006).
- All copy lives in `i18n/locales/en.json`. Every field has an empty `hint` and `placeholder` key that the owner fills in later; an empty key renders nothing.
- Without JavaScript: a note that the form needs JavaScript, with the contact email from the locale messages.

## Steps
Welcome comes first and picks the branch.

**Welcome**: "Is this a creative website or another custom project?" (radio, required): A) a creative website, B) another custom project.

Branch A, creative website (6 steps in total, Welcome included):
1. Welcome
2. **Feeling**: What feeling do you want to transmit? (input, required, at least 5 characters). What makes you different? (textarea, required)
3. **Your company**: What is the name of your company? (input, required). What does your company do? (input, required). Is there an existing site? What should stay or go? (textarea, optional)
4. **Guidelines**: Do you have brand guidelines, fonts, or a style guide? (textarea, optional). Do you have a logo? Attach it here please (file, optional: one PNG, JPG, WebP, SVG or PDF, up to 7 MB; 8 MB at first, lowered because Netlify's 8 MB covers the whole submission, owner 2026-11-25)
5. **Instructions**: Roughly how many sections do you need, and which ones? (textarea, required). Do you need any integrations? (textarea, optional). Does the site need to be editable by you later? How often will the content change? (radio, required: "Yes, I'll update it often" / "Yes, but only occasionally" / "No, I'd prefer updates to be handled for me" / "Not sure yet")
6. **Anything else**: Anything else I should know? (textarea, optional)

Branch B, custom project (2 steps):
1. Welcome
2. **Your idea**: Explain your idea to me (textarea, required)

"Required" means at least one non-space character. No maximum lengths.

## Behaviour
- **Step indicator**: "Step N of M" as visible text plus a progress bar. On Welcome it reads "Step 1" until an option is chosen, then the total appears straight away ("Step 1 of 6" for A, "Step 1 of 2" for B).
- **Next / Back**: Next on every step; the last step's button says "Send". Back on every step after Welcome. Choosing on Welcome only selects; Next moves on. Enter in a single-line input counts as Next.
- **Validation**: errors appear only when Next (or Send) is pressed, never while typing. On a failed Next, focus moves to the first invalid field. After that, a field's error disappears as soon as the field becomes valid; no new error appears until the next press.
- **Branch switch**: going back to Welcome and picking the other branch keeps both branches' answers in memory, but only the chosen branch's fields are sent.
- **Persistence**: answers and the current step are kept in sessionStorage, so a reload in the same tab comes back to the same step. The logo file isn't kept. Cleared after a successful send.
- **Transitions**: about 250ms, direction-aware. Next slides the old step out to the left and the new one in from the right, Back does the opposite, both with a fade. Reduced motion gets a plain crossfade. After each change, focus moves to the new step's heading and screen readers hear the step ("Step 2 of 6, Feeling").
- **Send**: one Netlify form, `service-request`, with every field from both branches plus `projectType` (ADR-0012). Netlify's honeypot field plus its built-in Akismet filter; no reCAPTCHA. Sent with `fetch` and `FormData` (the CSP keeps `form-action 'none'`).
- **After send**: success replaces the wizard with a thank-you screen (copy to come). Failure shows an error above Send with a retry and the contact email, and keeps every answer.

## Discoverability
Indexable. Draft title and meta description in `en.json` for the owner to replace, `share-image-en.png` as the share image, canonical from @nuxtjs/i18n, a `WebPage` JSON-LD, listed in `sitemap.xml` and in the llms.txt Pages section.

## Accessibility
WCAG 2.2 AA on the form page (owner, 2026-11-24: AAA is too hard to hold across Nuxt UI's defaults; AAA extras like the 44×44px switch stay where a ticket already asks for them): labels for every field, a legend for each radio group, required fields marked visibly and with `aria-required`, error messages tied to their field, visible focus, the step heading focused after each transition, a polite live region for the step change, reduced motion respected. Nuxt UI's default colours are checked for contrast in both modes, and any failure is reported to the owner rather than silently restyled.

## Done
Both branches can be completed and sent on the Netlify deploy, with and without a logo; submissions show in the Netlify dashboard with the right fields; the landing page and help entries look and score as before; axe zero violations on `/form/service` in both colour modes.

## Out of scope
A link from the landing page, Spanish copy, a review screen, saving progress across browser sessions, multiple logo files, reCAPTCHA, hints and placeholders copy (the owner writes it later), a JSON-schema-driven form builder (the form rarely changes, so the steps are written as plain components).

## Tickets
01 Nuxt UI on the form page only → 02 Dark-mode switch → 03 Wizard flow → 04 Validation on Next → 05 Step transitions → 06 Session persistence → 07 Page SEO, no-JS note, banner → 08 Netlify Forms submission → 09 Try it on Netlify.
