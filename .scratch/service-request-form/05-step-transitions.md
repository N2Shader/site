# 05 Direction-aware step transitions
Status: done
Blocked by: 03

- About 250ms between steps. On Next, the old step slides out to the left with a fade and the new one comes in from the right. Back does the opposite. Use Vue's `<Transition>` with its name picked from the direction, and animate only transform and opacity.
- Reduced motion (`prefers-reduced-motion: reduce`): a plain crossfade, no movement.
- The card changes height between steps. Decide with the owner whether that jump is fine or the height animates too. Keep the card centred without a layout jump mid-transition.
- Focus and the live-region announcement (ticket 03) happen once the new step is in place, not during the leave.
- Fast clicking (Next twice, or Next then Back mid-transition) must not lose a step or show two steps at once.
- Use the `/motion` skill for the curve and duration.
- Test: a component test that the transition name follows the direction. In the browser, check reduced motion and fast clicks.

## Comments

2026-11-25: Steps now change with a direction-aware move. On Next the old step leaves to the left with a fade (100ms), then the new one comes in from the right (150ms); Back goes the other way. The card's height follows the new step over the same 150ms (owner's choice), so the centred card moves smoothly instead of jumping. Reduced motion: opacity only, and the height changes at once. Focus and the live-region announcement wait until the new step is in place, and nothing happens on first load.
- How: Vue `<Transition mode="out-in">` keyed by the step, with its name (`step-forward` / `step-backward`) picked from the direction; transform and opacity only on the steps, `cubic-bezier(0.23, 1, 0.32, 1)` (the /animate skill's strong ease-out) for both phases, a 1.5rem move. The step viewport's height is locked before the leave, set to the entering step's height (followed with a ResizeObserver), then released to auto. `overflow: clip` only while a step changes.
- Fast clicks: Next and Back are ignored until the new step is in place (at most about 250ms), and the leaving step is `inert`, so Enter twice on Next or Back mid-change can't skip a step's check or leave two steps on screen. Only one step is ever in the DOM (out-in), so the reduced-motion "crossfade" is a fade out, then a fade in.
- No tests (CLAUDE.md rule). Not checked in a browser (owner's rules): reduced motion, fast clicks and how the 100 + 150ms feels.
- Code review fixes: one guard for Next and Back in `useStepTransition`; unrounded heights (`getBoundingClientRect`), so releasing to auto can't snap by a fraction of a pixel; comments no longer call the move a "slide" (the glossary keeps that word away from steps).
- /break-ui (code-level): fixed: going back to a step with a long answer clipped its lower fields, then jumped, because UTextarea sizes itself in a timeout after mounting, after the step was measured; the viewport now follows the entering step's size until it's in place. Left open: (1) the step indicator shows the new number while the old step is still leaving (100ms); (2) focus sits on the page body for about 250ms between steps, so a Tab pressed during the enter lands in the new step just before focus jumps to its heading; (3) a press during a change is ignored without feedback.
- Files: `app/composables/useStepTransition.ts` (new); `app/components/ServiceRequestForm/ServiceRequestForm.vue`; `CLAUDE.md`.
- Follow-ups: feel-check the timings in a browser (DevTools animation panel at slower speed, and with reduced motion on).
