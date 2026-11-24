# 06 Session persistence
Status: todo
Blocked by: 03

- Keep the answers (both branches) and the current step in sessionStorage (one key, e.g. `service-request-form`), so a reload in the same tab returns to the same step with the same answers. The logo file isn't kept, because browsers can't restore a file input; the Guidelines step just shows it empty.
- Read sessionStorage only in the browser (in onMounted, not at module top level; see mistakes.md 2026-11-16). The prerendered HTML always shows Welcome, so expect one swap to the saved step on load, without a transition.
- If the stored data doesn't parse or doesn't match the current fields (because the form changed since), drop it and start at Welcome.
- Clear the key after a successful send (ticket 08).
- Under UK GDPR/PECR, storage the visitor needs for a service they asked for doesn't need consent. Note it in ADR-0012.
- Test: unit tests for save, restore, a broken value and an outdated shape. A component test that a restored state opens on the saved step.
