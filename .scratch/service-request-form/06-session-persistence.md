# 06 Session persistence
Status: done
Blocked by: 03

- Keep the answers (both branches) and the current step in sessionStorage (one key, e.g. `service-request-form`), so a reload in the same tab returns to the same step with the same answers. The logo file isn't kept, because browsers can't restore a file input; the Guidelines step just shows it empty.
- Read sessionStorage only in the browser (in onMounted, not at module top level; see mistakes.md 2026-11-16). The prerendered HTML always shows Welcome, so expect one swap to the saved step on load, without a transition.
- If the stored data doesn't parse or doesn't match the current fields (because the form changed since), drop it and start at Welcome.
- Clear the key after a successful send (ticket 08).
- Under UK GDPR/PECR, storage the visitor needs for a service they asked for doesn't need consent. Note it in ADR-0012.
- Test: unit tests for save, restore, a broken value and an outdated shape. A component test that a restored state opens on the saved step.

## Comments

2026-11-25: A reload in the same tab now comes back to the same step with the same answers (both branches). Every change of an answer or of the step is saved to sessionStorage under `n2shader-service-request-form` (the site's `n2shader-` key prefix). On mount the form puts the saved answers back and swaps to the saved step at once: no move, no focus and no announcement. The logo isn't kept, so Guidelines shows an empty dropzone.
- Dropped and back to Welcome: a value that doesn't parse, and any shape that doesn't fit the current form exactly (a field added, removed or renamed, an option slug that no longer exists, or a saved step outside the saved branch). Blocked storage (private mode, policy, quota) never breaks the form; a reload just starts at Welcome.
- How: a framework-free store (`ServiceRequestSessionStore`: read, save, clear, with a strict zod schema of the saved shape); a deep watch in `useServiceRequestForm` saves; the restore runs in `onMounted` through `useStepTransition`'s `changeStepWithoutTransition` (the Transition gets `css: false` and no hooks for that one swap). ADR-0012 names the key and what's kept.
- No tests (CLAUDE.md rule). Not checked in a browser (owner's rules): the expected flash of Welcome before the swap on load.
- Code review fixes: `saveServiceRequestToSession` (the old name read like "send"); `readBranchFromAnswers` takes only `projectType`; a note that ticket 08 uses `clearSavedServiceRequest`; folder-map wording.
- /break-ui (code-level; no new UI, only restored data): nothing fixed. Left open: (1) a save past the storage quota (several MB pasted) fails silently and leaves the previous save, so a reload brings back slightly older answers; (2) the whole answers object is written on every keystroke, which could lag typing with megabytes of text (no limit by spec); (3) someone who attached a logo and reloads isn't told it's gone, the dropzone is just empty.
- Files: `app/service-request-form/ServiceRequestSessionStore.ts` (new); `app/service-request-form/ServiceRequestAnswers.ts`; `app/composables/useServiceRequestForm.ts`; `app/composables/useStepTransition.ts`; `app/components/ServiceRequestForm/ServiceRequestForm.vue`; `docs/adr/0012-netlify-forms-for-the-service-request.md`; `CLAUDE.md`.
- Follow-ups for ticket 08: call `clearSavedServiceRequest()` after a successful send (and make sure the save watch doesn't write the answers back straight after); check every step of the branch on Send, not just the last, because the restore only checks the saved shape, not the answers. After a deploy that tightens a rule, a visitor could come back past a step whose answer now fails.
