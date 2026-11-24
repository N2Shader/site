# 04 Validation on Next
Status: todo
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
