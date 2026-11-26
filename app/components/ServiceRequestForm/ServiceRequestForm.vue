<script setup lang="ts">
import type { Component } from 'vue'
import type { StepId } from '~/service-request-form/ServiceRequestSteps'
import { HONEYPOT_FIELD_NAME } from '~/service-request-form/ServiceRequestSubmission'
import AnythingElseStep from './AnythingElseStep.vue'
import FeelingStep from './FeelingStep.vue'
import GuidelinesStep from './GuidelinesStep.vue'
import InstructionsStep from './InstructionsStep.vue'
import WelcomeStep from './WelcomeStep.vue'
import YourCompanyStep from './YourCompanyStep.vue'
import YourIdeaStep from './YourIdeaStep.vue'

// The service request form: the step indicator, the current step (one hand-written component per step, spec) and
// Next/Back. The state lives in useServiceRequestForm. Next (and Send) first checks the step: if anything is invalid,
// the step shows its errors and focus goes to the first invalid field. Otherwise the step changes with a sideways
// move (useStepTransition), and once the new step is in place, focus goes to its heading and the polite live region
// says "Step 2 of 6, Feeling". The live region is empty on load, so nothing is announced then, nor when a reload swaps
// to the saved step. Send checks the whole branch, then sends (useServiceRequestSubmission): on success the thank-you
// screen replaces the steps and its heading takes focus; on failure the send error above Send takes it.

// `sent` tells the page to drop its "Tell me about your project" heading, in the same tick the thank-you screen
// renders, so its "Thank you!" is the page's only heading.
const emit = defineEmits<{ sent: [] }>()

const STEP_COMPONENTS_BY_STEP_ID: Record<StepId, Component> = {
  welcome: WelcomeStep,
  feeling: FeelingStep,
  yourCompany: YourCompanyStep,
  guidelines: GuidelinesStep,
  instructions: InstructionsStep,
  anythingElse: AnythingElseStep,
  yourIdea: YourIdeaStep,
}

const {
  answers,
  branch,
  currentStepId,
  stepPosition,
  isOnLastStep,
  isOnWelcome,
  showCurrentStepAnswerErrors,
  goToNextStep,
  goToPreviousStep,
  goToFirstInvalidStepOfBranch,
  restoreSavedServiceRequest,
} = useServiceRequestForm()
const { submissionStatus, honeypotValue, isSending, sendServiceRequest } = useServiceRequestSubmission(answers, branch)
const { t } = useI18n()
const stepForm = useTemplateRef('stepForm')
const stepViewport = useTemplateRef<HTMLDivElement>('stepViewport')
const thankYouScreen = useTemplateRef('thankYouScreen')
const stepAnnouncement = ref('')

// Set when Send moves back to an earlier step whose answers fail: once that step is in place, it shows its errors and
// focus goes to its first invalid field instead of its heading.
let isShowingErrorsOnArrival = false

const readStepTitle = (stepId: StepId) => t(`serviceRequestForm.stepTitles.${stepId}`)

// After a failed check the errors render first, so wait a tick before looking for `aria-invalid`.
const focusFirstInvalidField = async () => {
  await nextTick()
  stepForm.value?.focusFirstInvalidField()
}

// Runs once a new step is in place: the live region says where the visitor is, then focus goes to the step's heading,
// or to its first invalid field when Send moved back to show its errors.
const announceAndFocusCurrentStep = () => {
  const { stepNumber, stepTotal } = stepPosition.value
  stepAnnouncement.value = t('serviceRequestForm.stepAnnouncement', {
    stepNumber,
    stepTotal,
    stepTitle: readStepTitle(currentStepId.value),
  })
  if (!isShowingErrorsOnArrival) {
    stepForm.value?.focusStepHeading()
    return
  }
  isShowingErrorsOnArrival = false
  showCurrentStepAnswerErrors()
  focusFirstInvalidField()
}

const sendAndFocusOutcome = async () => {
  await sendServiceRequest()
  if (submissionStatus.value === 'sent') emit('sent')
  await nextTick()
  if (submissionStatus.value === 'sent') thankYouScreen.value?.focusThankYouHeading()
  else stepForm.value?.focusSendErrorMessage()
}

const { isStepChanging, startStepChange, changeStepWithoutTransition, stepTransitionProps } = useStepTransition(
  stepViewport,
  announceAndFocusCurrentStep,
)

// Returns whether the step is valid; when it isn't, shows its errors and focuses the first invalid field.
const isCurrentStepValidElseShowErrors = () => {
  if (showCurrentStepAnswerErrors()) return true
  focusFirstInvalidField()
  return false
}

// Send checks every step of the branch (owner, 2026-11-25): an earlier step that fails is shown instead, moving back.
// Returns whether the step changed.
const sendOrGoToInvalidStep = () => {
  isShowingErrorsOnArrival = goToFirstInvalidStepOfBranch()
  if (!isShowingErrorsOnArrival) sendAndFocusOutcome()
  return isShowingErrorsOnArrival
}

// On the last step the button is Send; its only possible move is back, to an earlier step that fails.
const moveToNextStep = () => {
  if (isSending.value) return
  if (isOnLastStep.value) {
    startStepChange('backward', () => isCurrentStepValidElseShowErrors() && sendOrGoToInvalidStep())
  } else {
    startStepChange('forward', () => isCurrentStepValidElseShowErrors() && goToNextStep())
  }
}

const moveToPreviousStep = () => {
  if (!isSending.value) startStepChange('backward', goToPreviousStep)
}

// After a reload in the same tab, the saved answers and step come back at once (ticket 06).
onMounted(() => changeStepWithoutTransition(restoreSavedServiceRequest))
</script>

<template>
  <ServiceRequestFormThankYouScreen v-if="submissionStatus === 'sent'" ref="thankYouScreen" />
  <div v-else class="flex flex-col gap-6">
    <ServiceRequestFormStepIndicator :step-position="stepPosition" />
    <p class="text-sm text-muted">{{ t('serviceRequestForm.requiredFieldsNote') }}</p>
    <div ref="stepViewport" class="step-viewport" :class="{ 'is-step-changing': isStepChanging }">
      <Transition mode="out-in" v-bind="stepTransitionProps">
        <ServiceRequestFormStepForm
          :key="currentStepId"
          ref="stepForm"
          :step-title="readStepTitle(currentStepId)"
          :is-back-shown="!isOnWelcome"
          :is-last-step="isOnLastStep"
          :is-sending="isSending"
          :is-send-failed="isOnLastStep && submissionStatus === 'failed'"
          @next="moveToNextStep"
          @back="moveToPreviousStep"
        >
          <component :is="STEP_COMPONENTS_BY_STEP_ID[currentStepId]" />
        </ServiceRequestFormStepForm>
      </Transition>
    </div>
    <p class="sr-only" aria-live="polite">{{ stepAnnouncement }}</p>
    <!-- Netlify's honeypot: hidden from people and assistive tech, out of the tab order, never autofilled. -->
    <div class="sr-only" aria-hidden="true">
      <label>
        {{ t('serviceRequestForm.honeypotLabel') }}
        <input v-model="honeypotValue" :name="HONEYPOT_FIELD_NAME" tabindex="-1" autocomplete="off">
      </label>
    </div>
  </div>
</template>

<style scoped>
/*
 * The step transition (ticket 05, useStepTransition): about 250ms in all, the old step leaving in 100ms, then the new
 * one entering in 150ms while the viewport's height follows it. Next moves the old step out to the left and brings the
 * new one in from the right; Back the other way. Only transform and opacity animate on the steps; the height is the
 * one layout animation, short and only during a step change. A strong ease-out for both, since both enter or exit.
 * The 1.5rem move is a nudge, not a full-width carousel, so the fade does most of the work.
 */
.step-viewport {
  --step-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  transition: height 150ms var(--step-ease-out);
}

/*
 * Clips the sideways move and the growing step at the viewport's edge, only while a step changes, so focus rings never
 * clip.
 */
.step-viewport.is-step-changing {
  overflow: clip;
}

.step-forward-leave-active,
.step-backward-leave-active {
  transition:
    transform 100ms var(--step-ease-out),
    opacity 100ms var(--step-ease-out);
}

.step-forward-enter-active,
.step-backward-enter-active {
  transition:
    transform 150ms var(--step-ease-out),
    opacity 150ms var(--step-ease-out);
}

.step-forward-leave-to,
.step-backward-enter-from {
  opacity: 0;
  transform: translateX(-1.5rem);
}

.step-forward-enter-from,
.step-backward-leave-to {
  opacity: 0;
  transform: translateX(1.5rem);
}

/* Reduced motion: a plain crossfade, and the card takes the new height at once. */
@media (prefers-reduced-motion: reduce) {
  .step-viewport {
    transition: none;
  }

  .step-forward-leave-to,
  .step-forward-enter-from,
  .step-backward-leave-to,
  .step-backward-enter-from {
    transform: none;
  }
}
</style>
