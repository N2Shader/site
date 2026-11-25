import type { Ref } from 'vue'

export type StepDirection = 'forward' | 'backward'

// The direction-aware move between the service request form's steps (ticket 05). The form renders the current step
// in a <Transition mode="out-in"> named from the direction: the old step leaves, then the new one enters. Its classes
// are in ServiceRequestForm.vue. The step viewport around it keeps the old step's height through the leave, then grows
// or shrinks to the new step's height while it enters (owner, 2026-11-25), so the card's edge and the buttons never
// jump and the centred card moves smoothly.
//
// While a step changes, Next and Back are ignored and the leaving step is inert: a second press (Enter on the focused
// Next button of the leaving step, or Back mid-transition) can't skip a step's check or leave two steps on screen.
// `onStepInPlace` runs once the new step has entered (focus and the live-region announcement, ticket 03).

// Unrounded heights, so releasing the height to `auto` afterwards can't snap the card by a fraction of a pixel.
const readElementHeight = (element: Element | null | undefined) => element?.getBoundingClientRect().height ?? 0

export const useStepTransition = (stepViewport: Readonly<Ref<HTMLElement | null>>, onStepInPlace: () => void) => {
  const stepTransitionName = ref<`step-${StepDirection}`>('step-forward')
  const isStepChanging = ref(false)

  // `changeStep` moves to the step and returns whether it did (it doesn't past either end, or when the step is
  // invalid). It isn't even called while a step changes, so a press mid-change can't check or move anything.
  const startStepChange = (direction: StepDirection, changeStep: () => boolean) => {
    if (isStepChanging.value) return
    stepTransitionName.value = `step-${direction}`
    isStepChanging.value = changeStep()
  }

  const setViewportHeight = (height: string) => {
    if (stepViewport.value) stepViewport.value.style.height = height
  }

  const lockViewportHeight = () => setViewportHeight(`${readElementHeight(stepViewport.value)}px`)

  // The new step is in the DOM at its own height (its sideways translate doesn't change it); the viewport's height
  // transition runs from the locked height to it.
  const resizeViewportToStep = (stepElement: Element) =>
    setViewportHeight(`${readElementHeight(stepElement)}px`)

  // The entering step can still grow: a textarea holding a long answer sizes itself a moment after it mounts
  // (UTextarea's autoresize runs in a timeout). Following the step's size until it's in place keeps its lower fields
  // from being clipped and then jumping in when the height is released (ticket 05's /break-ui). The height transition
  // retargets from wherever it is.
  let enteringStepObserver: ResizeObserver | null = null

  const followEnteringStepHeight = (stepElement: Element) => {
    resizeViewportToStep(stepElement)
    enteringStepObserver = new ResizeObserver(() => resizeViewportToStep(stepElement))
    enteringStepObserver.observe(stepElement)
  }

  const stopFollowingEnteringStep = () => {
    enteringStepObserver?.disconnect()
    enteringStepObserver = null
  }

  onScopeDispose(stopFollowingEnteringStep)

  const makeLeavingStepInert = (stepElement: Element) => {
    ;(stepElement as HTMLElement).inert = true
  }

  // A step change that skips all of it: no move, no height change, no focus or announcement. Used for the swap to the
  // restored step on load (ticket 06). With `css: false` and no hooks, Vue ends the leave and the enter at once, and
  // out-in renders the new step in the same flush, so by the next tick the transition is back on.
  const isStepTransitionSkipped = ref(false)

  const changeStepWithoutTransition = async (restoreStep: () => void) => {
    isStepTransitionSkipped.value = true
    restoreStep()
    await nextTick()
    isStepTransitionSkipped.value = false
  }

  const finishStepChange = () => {
    stopFollowingEnteringStep()
    setViewportHeight('')
    isStepChanging.value = false
    onStepInPlace()
  }

  const stepTransitionHooks = {
    onBeforeLeave: lockViewportHeight,
    onLeave: makeLeavingStepInert,
    onEnter: followEnteringStepHeight,
    onAfterEnter: finishStepChange,
    onEnterCancelled: finishStepChange,
  }

  // Everything the <Transition> takes but its mode.
  const stepTransitionProps = computed(() =>
    isStepTransitionSkipped.value ? { css: false } : { name: stepTransitionName.value, ...stepTransitionHooks },
  )

  return { isStepChanging, startStepChange, changeStepWithoutTransition, stepTransitionProps }
}
