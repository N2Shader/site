# 03 Wizard flow and step indicator
Status: done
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

## Comments

2026-11-24: Built every step and field of both branches with Next/Back/Send and the step indicator. A framework-free step navigation module (`app/service-request-form/`) works out the next/previous step, step number and total, the last step and the branch's field names. One reactive answers object, provided to the steps, keeps both branches' answers. After each move, focus goes to the step heading and a polite live region says "Step 2 of 6, Feeling".
- Owner's choices: no tests (and a CLAUDE.md rule: no new tests unless the owner asks); the logo uses the UFileUpload dropzone; `projectType` and `editability` values are slugs (`creative-website`/`custom-project`, `update-often`…); no progress bar on Welcome until a branch is picked.
- My choices: hints show as the UFormField description (under the label; above the question for the radio fields), and only text fields have a `placeholder` key (a radio group or dropzone has nowhere to show one). The radio group gets `aria-labelledby` pointing at its legend, because Nuxt UI puts the fieldset inside reka's role="radiogroup" element. The "Fields marked * are required." note shows on every step.
- /break-ui (code-level; no browser per the owner's rules): fixed (1) the dark-mode switch is now `absolute`, so it scrolls away, and `<main>` reserves room above the card (ticket 02 said "fixed"); (2) textareas grow to 12 lines, then scroll; (3) long logo file names are cut in the middle with the full name in a `title`. Left open: (4) no maximum lengths by spec, so check Netlify's submission size in ticket 08; (5) unverified whether the Sentient Latin subset covers Latin Extended-A (ś, ł), which would otherwise fall back to Georgia mid-word (site-wide).
- Code review fixes: renamed `ServiceRequestFlow` to `ServiceRequestStepNavigation` (the glossary avoids "flow"), folder-map entries in CLAUDE.md, merged duplicated helpers, dropped unused return values.
- Files: `app/service-request-form/ServiceRequestSteps.ts`, `ServiceRequestStepNavigation.ts`, `ServiceRequestAnswers.ts`; `app/composables/useServiceRequestForm.ts`, `useServiceRequestFormCopy.ts`; `app/components/ServiceRequestForm/` (ServiceRequestForm, StepForm, StepIndicator, TextAnswerField, ChoiceAnswerField, LogoAnswerField, WelcomeStep, FeelingStep, YourCompanyStep, GuidelinesStep, InstructionsStep, AnythingElseStep, YourIdeaStep); `app/components/DarkModeSwitch.vue`; `app/pages/form/service.vue`; `i18n/locales/en.json`; `CLAUDE.md`; `docs/adr/0011-nuxt-ui-on-the-form-page.md`.
- Follow-ups: the radio hint's position once the owner writes hints; the 4th and 5th /break-ui items above; the stopgap page `<title>` (ticket 07).
