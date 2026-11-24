# 04 Validation on Next
Status: done
Blocked by: 03

- One zod schema per step (zod 4 is already a direct dependency), with the spec's rules:
  - Required means at least one non-space character.
  - The feeling field needs at least 5 characters, trimmed.
  - `projectType` and `editability` must be one of their options.
  - The logo is optional. If given, it must be one PNG, JPG, WebP, SVG or PDF of at most 8 MB.
- Errors appear only when Next or Send is pressed, never while typing. Nuxt UI's `UForm` validates on input, change and blur by default, so turn that off (e.g. `:validate-on="[]"`) or validate by hand and set each `UFormField`'s `error`.
- After a failed Next, focus moves to the first invalid field. From then on, a field's error disappears as soon as the field becomes valid, and no new error appears until the next press.
- Error messages in `en.json`, tied to their field with `aria-describedby` / `aria-invalid`. `UFormField` should do this; check that it does.
- Test: schema unit tests per step (including 4 vs 5 characters, spaces only, a 9 MB file, a `.gif`). A component test that typing shows no error, Next shows it, and fixing the field clears it.
- Run `/break-ui` on a step with long labels and errors.

## Comments

2026-11-24: Next and Send now check the step and show its errors under the fields, never while typing. Focus goes to the first invalid field. After a failed Next, a field's error goes away as soon as it's valid, and no new error appears until the next press. A framework-free module (`app/service-request-form/ServiceRequestValidation.ts`) holds one zod schema per step and gives error codes; their messages are in `en.json` `serviceRequestForm.answerErrors`.
- Owner's choices: no tests (CLAUDE.md rule); a dragged file whose type `accept` doesn't list is kept as the answer (Nuxt UI dropped it silently), so Next shows the type error; the drafted error copy; a still-invalid field's message updates as you type ("abc" turns "Please answer this question." into "Please write at least 5 characters."); light mode's error colour is red-600 (Nuxt UI's red-500 was 3.82:1, under AA; red-600 is 4.76:1, ADR-0011). Dark mode keeps red-400 (6.19:1).
- Checked UFormField's ARIA: the `error` prop sets `aria-invalid` and adds the error to `aria-describedby` on UInput and UTextarea. For URadioGroup it only reaches the inner fieldset, so the radio group root gets them too, and the error sits in our own element with an id. For UFileUpload it only reaches the hidden file input, so the dropzone gets the same `aria-describedby`. Focus after a failed Next goes to the input or textarea, to the first radio, or to the dropzone.
- My choices: required means at least one non-space character after `trim()`; the feeling field counts code points (5 emoji count as 5); a file with no MIME type is accepted by its extension; the size limit is 8 × 1024 × 1024 bytes.
- Code review fixes: folder-map lines in CLAUDE.md; error codes typed through `failWithErrorCode`, so a misspelt code is a type error; a misleading `accept` comment.
- /break-ui (code-level, no browser per the owner's rules): fixed the light-mode error contrast (above). Left open: (1) on a phone, focusing an invalid text field opens the keyboard, which may cover the error message under the field; (2) a zero-width space (U+200B) survives `trim()`, so an answer of only that passes "required"; (3) a radio answer's error is linked from both the radio group and its fieldset, so some screen readers may read it twice; (4) the "5" and "8 MB" in the copy are written out by hand, apart from `FEELING_MIN_LENGTH` and `LOGO_MAX_BYTES`.
- Files: `app/service-request-form/ServiceRequestValidation.ts` (new); `app/composables/useServiceRequestForm.ts`; `app/components/ServiceRequestForm/` `TextAnswerField.vue`, `ChoiceAnswerField.vue`, `LogoAnswerField.vue`, `StepForm.vue`, `ServiceRequestForm.vue`; `app/assets/css/service-request-form.css`; `i18n/locales/en.json`; `CLAUDE.md`; `docs/adr/0011-nuxt-ui-on-the-form-page.md`.
- Follow-ups: ticket 08 should check whether Netlify's 8 MB limit covers the whole request (logo plus text) and whether it means 8,000,000 bytes; `pnpm test` still hits the Nuxt Content SQLite race between parallel e2e builds (`database is locked`), and `--no-file-parallelism` gives a clean run.
