# 05 Direction-aware step transitions
Status: todo
Blocked by: 03

- About 250ms between steps. On Next, the old step slides out to the left with a fade and the new one comes in from the right. Back does the opposite. Use Vue's `<Transition>` with its name picked from the direction, and animate only transform and opacity.
- Reduced motion (`prefers-reduced-motion: reduce`): a plain crossfade, no movement.
- The card changes height between steps. Decide with the owner whether that jump is fine or the height animates too. Keep the card centred without a layout jump mid-transition.
- Focus and the live-region announcement (ticket 03) happen once the new step is in place, not during the leave.
- Fast clicking (Next twice, or Next then Back mid-transition) must not lose a step or show two steps at once.
- Use the `/motion` skill for the curve and duration.
- Test: a component test that the transition name follows the direction. In the browser, check reduced motion and fast clicks.
