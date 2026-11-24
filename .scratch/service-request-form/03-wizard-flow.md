# 03 Wizard flow and step indicator
Status: todo
Blocked by: 01

All steps and fields from the spec, with branching, Next/Back and the step indicator. No validation yet (ticket 04), no transition (ticket 05), no sending (ticket 08).

- Framework-free flow module (plain TS, unit-tested) that covers:
  - the step list per branch (A: Welcome, Feeling, Your company, Guidelines, Instructions, Anything else; B: Welcome, Your idea)
  - next and previous step
  - step number and total (the total is `null` on Welcome until a branch is chosen)
  - whether this is the last step
  - which field names belong to the active branch
- Answers live in one reactive object that holds both branches' fields, so switching branch on Welcome keeps the other branch's answers. Only the active branch's answers are sent (ticket 08).
- One hand-written component per step (the form rarely changes, so no JSON schema). Nuxt UI fields: `UInput`, `UTextarea` (every "textbox" is a textarea), `URadioGroup` with a legend, and `UFileUpload` or a file `UInput` for the logo (one file, `accept` PNG, JPG, WebP, SVG, PDF).
- Field names (also the Netlify field names, ticket 08): `projectType`, `feeling`, `difference`, `companyName`, `companyActivity`, `existingSite`, `brandGuidelines`, `logo`, `sections`, `integrations`, `editability`, `anythingElse`, `idea`.
- Each step is a `<form>` whose submit is Next, so Enter in a single-line input moves on. Next on every step, "Send" on the last, Back on every step after Welcome. Choosing on Welcome only selects.
- Step indicator above the step: visible "Step N of M" text and a `UProgress` bar. Welcome shows "Step 1" until a choice is made, then "Step 1 of 6" or "Step 1 of 2" straight away.
- After moving to another step, focus goes to the new step's heading (`tabindex="-1"`), and a polite live region says "Step 2 of 6, Feeling".
- Required fields are marked visibly (Nuxt UI's `required` on `UFormField`) and with `aria-required`. A short note explains the mark.
- Copy in `en.json` under one key (e.g. `serviceRequestForm`): step titles, labels, radio options, buttons, indicator text. Every field gets empty `hint` and `placeholder` keys, and an empty key renders nothing (no empty hint element).
- Name things in the code after the glossary's service request form terms.
- Test: flow module unit tests (both branches, back from step 2 to Welcome, a branch switch keeps answers, totals). A component test that each step renders its labelled fields and the indicator text.
