---
status: accepted
---

# Reduced motion shows a still frame; no pause control (accepted WCAG risk)

Visitors with `prefers-reduced-motion` get a still frame: clean paper, no ink, no ink icons and no frame loop (ADR-0008). Everyone else gets the moving background scene with no pause/play button, because the owner wants nothing extra on the content layer. WCAG 2.2.2 Pause, Stop, Hide (Level A) asks for a way to stop moving content that runs longer than five seconds alongside other content, so this is a known conformance risk.

## Revisited for the ink scene

Most of the risk is now gone. Ink only moves in response to the visitor's own pointer. The intro stroke (removed 2026-12-11) lasted under five seconds. The sheet then dries, fades and the loop sleeps. The remaining motion is ink bleeding and fading after the visitor paints, which is motion caused by an interaction (2.3.3, AAA), and reduced-motion visitors don't get it. A pause control is still the fix if an audit disagrees.

## The ink icons (2026-12-10)

An ink icon (GLOSSARY.md) now draws itself every few seconds, for as long as the page is open (ADR-0008). That is motion that starts on its own, runs longer than five seconds and sits beside the content, so the 2.2.2 risk the section above had mostly removed is back. The owner accepted it (2026-12-10): still no pause button. Reduced-motion visitors get no icons, since they get no moving scene at all. A pause control, or a cap on how many icons a visit draws, is the fix if an audit disagrees.

## The content reveal

The content layer's entrance (GLOSSARY.md) plays once on load and lasts under two seconds, so 2.2.2 doesn't apply. Reduced-motion visitors skip it: the content shows at once.

Since 2026-12-09 it plays once per visit: later loads in the same tab show the content at once (ADR-0006), and a press on the content jumps it to its end, like a focus does.

## The service request form's light rays

The form page's backdrop (on trial since 2026-11-27) is not covered by this decision. Its rays drift for as long as the page is open, beside the form, which targets AA. So it has a pause button (owner, 2026-12-09, after the audit flagged 2.2.2): `LightRaysPauseButton.vue` at the top left holds the rays still, as reduced motion does. It's hidden under reduced motion, where the rays already hold still, and under forced colours, where they're hidden. The choice lasts for the visit only.
