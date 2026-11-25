---
status: accepted
---

# Netlify Forms for the service request

Service requests are sent to Netlify Forms (owner, 2026-11-24). The site is static (ADR-0001), so there's no backend of our own to receive them, and Netlify already hosts the site.

There's one Netlify form, `service-request`. It holds every field from both branches plus a `projectType` field (creative website or custom project), so there's one submissions list and one notification setting. Only the chosen branch's fields are sent, so the other branch's columns stay empty. We rejected one form per branch: tidier columns, but two lists and two notification settings.

Netlify finds forms by reading the deployed HTML. The wizard renders one step at a time, so the prerendered page also holds a hidden static copy of the form with every field name. The wizard sends a `FormData` (multipart, for the logo file) to `/` with `fetch`. The CSP keeps `form-action 'none'`, since nothing submits natively, and `connect-src 'self'` already allows the request.

Spam: Netlify's honeypot field (`netlify-honeypot`) on top of the Akismet filter Netlify runs on every submission. We rejected reCAPTCHA, because it loads Google's script, needs CSP changes and makes visitors solve a challenge.

## Consequences

- Form detection must be turned on in the Netlify UI, or submissions are not collected (ticket 09).
- Netlify accepts at most 8 MB per submission, the text answers included, and doesn't say which megabyte. So the logo is one PNG, JPG, WebP, SVG or PDF of up to 7 MB (7 × 1024 × 1024 bytes), leaving room for the text (owner, 2026-11-25, ticket 08).
- Answers are kept in sessionStorage until they're sent, so a reload doesn't lose them. That's storage for a service the visitor asked for, so it doesn't need consent (UK GDPR / PECR). It's cleared after a successful send. Ticket 06 keeps them under one key, `n2shader-service-request-form`: the text and radio answers of both branches and the current step, never the logo file (a browser can't put a file back into a file input). sessionStorage lasts only as long as the tab, and nothing in it leaves the browser.
- The hidden static form is built from the steps' field names (`ServiceRequestSubmission`), so a new field added to `ServiceRequestSteps` reaches it without a second edit. It's the innerHTML of a wrapper (`HiddenNetlifyForm.vue`), because Netlify's deploy rewrites a detected form (drops `data-netlify`, adds a `form-name` input) and Vue doesn't hydrate innerHTML, so the rewrite can't cause a hydration mismatch (ticket 08).
- Send posts the `FormData` to `/`, giving up after two minutes so a stalled connection shows the send error. The site is static (`NITRO_PRESET=static`), so no server function stands in front of Netlify's form handling, which Netlify's guide warns about for server-rendered frameworks. The request carries `form-name`, the `bot-field` honeypot (from a hidden input in the form, out of the tab order and hidden from assistive tech), `projectType`, the chosen branch's other fields, and the logo when there is one.
- Send checks every step of the branch before sending, not just the last (owner, 2026-11-25): restored answers are only checked for shape, so after a site update an earlier step could fail, and Send then moves back to it and shows its errors.
- A 2xx response clears the sessionStorage key and shows the thank-you screen; anything else, or a network error, shows the send error above Send (retry, or the contact email) and keeps every answer. Not yet tried against Netlify itself: ticket 09 checks that a submission arrives with the right fields, with and without a logo.
