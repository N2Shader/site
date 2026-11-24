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
- One upload of at most 8 MB per submission, so the logo is one PNG, JPG, WebP, SVG or PDF of up to 8 MB.
- Answers are kept in sessionStorage until they're sent, so a reload doesn't lose them. That's storage for a service the visitor asked for, so it doesn't need consent (UK GDPR / PECR). It's cleared after a successful send.
- A new field must be added both to its step component and to the hidden static form, or Netlify drops it.
