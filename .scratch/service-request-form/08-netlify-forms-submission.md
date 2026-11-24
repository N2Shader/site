# 08 Netlify Forms submission
Status: todo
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
