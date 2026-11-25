# 08 Netlify Forms submission
Status: done
Blocked by: 04

- Netlify finds forms by reading the deployed HTML, and the wizard renders only one step at a time. So the prerendered page also holds a hidden static form: `<form name="service-request" data-netlify="true" netlify-honeypot="bot-field" enctype="multipart/form-data" hidden>` with every field name from ticket 03, `logo` as `type="file"`, and the `bot-field` honeypot. It never submits itself.
- The honeypot in the visible form is hidden from people and assistive tech (off-screen, `aria-hidden`, `tabindex="-1"`, `autocomplete="off"`). When the honeypot is filled in, Netlify drops the submission silently.
- On the last step's Send, build a `FormData` with:
  - `form-name=service-request`
  - `projectType`
  - only the active branch's fields (the other branch's names are left out)
  - the logo file, if there is one

  Send it with `fetch('/', { method: 'POST', body })`, without setting `Content-Type` (the browser sets the multipart boundary). The CSP already allows it (`connect-src 'self'`), and `form-action 'none'` stays.
- While sending, the Send button shows a loading state and can't be pressed twice.
- On success (a 2xx response), a thank-you screen replaces the wizard (placeholder copy in `en.json`), focus moves to its heading, and the sessionStorage key is cleared (ticket 06).
- On failure (a network error or a non-2xx response), an error shows above Send with a retry and the contact email, and every answer stays.
- Finish ADR-0012 (drafted in `docs/adr/0012-netlify-forms-for-the-service-request.md`) with what the build found.
- Test: an e2e check that the prerendered hidden form has every field and the honeypot. A component test with a mocked `fetch` for the request body of branch A (with a file) and branch B, the success screen and the failure message.

## Comments

2026-11-25: Send now sends the service request to Netlify Forms. It first checks every step of the branch (owner's choice): if an earlier step fails, it moves back to that step and shows its errors instead. Then it posts a `FormData` to `/` with `form-name=service-request`, the `bot-field` honeypot, `projectType`, only the chosen branch's other fields, and the logo when there is one (no Content-Type header). While sending, Send shows Nuxt UI's loading state and Back is disabled, so nothing can be pressed twice. On a 2xx response the thank-you screen replaces the steps, its heading takes focus and the saved answers are cleared. On a network error, a non-2xx response or after two minutes, the send error shows above Send ("Press Send to try again, or email …", with the contact email linked) and takes focus; every answer stays.
- The hidden `service-request` form Netlify detects is in the prerendered page, built from the steps' field names (`ServiceRequestSubmission`), so a new field can't be missed. It's a wrapper's innerHTML (`HiddenNetlifyForm.vue`), because Netlify's deploy rewrites a detected form and Vue doesn't hydrate innerHTML. It has `hidden` plus an inline `display: none` (the e2e axe run's happy-dom doesn't apply the `[hidden]` rule, and flagged its unlabelled inputs).
- The visible honeypot is a `sr-only`, `aria-hidden` input with `tabindex="-1"` and `autocomplete="off"`, outside the step forms.
- Owner's choices: the logo limit is now 7 MB (Netlify's 8 MB covers the whole submission and doesn't say which megabyte); updated in the validation, `en.json`, the spec and ADR-0012. Send re-checks the whole branch. Thank-you and send-error copy are placeholders in `en.json` (`serviceRequestForm.thankYou`, `sendError`). The "retry" is Send itself, as the error says.
- ADR-0012 finished with what the build found (detection form, POST to `/` on a static site, the branch-wide check, success and failure). Glossary: "Thank-you screen".
- No tests (CLAUDE.md rule); the existing e2e axe run on `/form/service` passes with the hidden form and the honeypot. Not tried against Netlify (ticket 09).
- Code review fixes: folder-map entries for the five new files and the changed `StepForm`/`ServiceRequestForm`; comments say "the form's steps", not "the wizard" (not a glossary term); `isCurrentStepValidElseShowErrors` (was `checkCurrentStep`, which hid that it moves focus).
- /break-ui (code-level): fixed: a stalled connection never errors, so Send would have spun forever; the POST now gives up after two minutes (generous, so a 7 MB logo still uploads on a slow phone connection). Left open: (1) a submission Netlify refuses for its size (long answers plus a large logo) fails on every retry; the email in the message is the way out; (2) going Back after a failed send and returning shows the old error again until the next Send; (3) the send error's email can't wrap (fine for the current address); (4) on success, focus lands on the "Thank you!" heading, so screen readers read the heading but not the message under it.
- Files: `app/service-request-form/ServiceRequestSubmission.ts` (new), `app/composables/useServiceRequestSubmission.ts` (new), `app/components/ServiceRequestForm/ThankYouScreen.vue`, `SendErrorMessage.vue`, `HiddenNetlifyForm.vue` (new); `app/service-request-form/ServiceRequestValidation.ts`; `app/composables/useServiceRequestForm.ts`; `app/components/ServiceRequestForm/StepForm.vue`, `ServiceRequestForm.vue`, `LogoAnswerField.vue`; `app/pages/form/service.vue`; `i18n/locales/en.json`; `docs/adr/0012-netlify-forms-for-the-service-request.md`; `CLAUDE.md`; `GLOSSARY.md`; `.scratch/service-request-form/spec.md`.
- Follow-ups: ticket 09 still says "a PDF close to 8 MB"; with the 7 MB limit, try one close to 7 MB instead (not edited here: other tickets stay as written). Ticket 09 also checks that form detection is on and that submissions arrive with the right fields.
