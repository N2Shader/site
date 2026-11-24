<script setup lang="ts">
import type { Component } from 'vue'
import type { StepId } from '~/service-request-form/ServiceRequestSteps'
import AnythingElseStep from './AnythingElseStep.vue'
import FeelingStep from './FeelingStep.vue'
import GuidelinesStep from './GuidelinesStep.vue'
import InstructionsStep from './InstructionsStep.vue'
import WelcomeStep from './WelcomeStep.vue'
import YourCompanyStep from './YourCompanyStep.vue'
import YourIdeaStep from './YourIdeaStep.vue'

// The service request form: the step indicator, the current step (one hand-written component per step, spec) and
// Next/Back. The state lives in useServiceRequestForm. After each move, focus goes to the new step's heading and the
// polite live region says "Step 2 of 6, Feeling". The live region is empty on load, so nothing is announced then.
// Next (and Send) first checks the step: if anything is invalid, the step shows its errors and focus goes to the first
// invalid field instead. Not yet: the transition (ticket 05), sessionStorage (ticket 06), sending (ticket 08).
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
  currentStepId,
  stepPosition,
  isOnLastStep,
  isOnWelcome,
  showCurrentStepAnswerErrors,
  goToNextStep,
  goToPreviousStep,
} = useServiceRequestForm()
const { t } = useI18n()
const stepForm = useTemplateRef('stepForm')
const stepAnnouncement = ref('')

const readStepTitle = (stepId: StepId) => t(`serviceRequestForm.stepTitles.${stepId}`)

const announceAndFocusCurrentStep = async () => {
  await nextTick()
  const { stepNumber, stepTotal } = stepPosition.value
  stepAnnouncement.value = t('serviceRequestForm.stepAnnouncement', {
    stepNumber,
    stepTotal,
    stepTitle: readStepTitle(currentStepId.value),
  })
  stepForm.value?.focusStepHeading()
}

const focusFirstInvalidField = async () => {
  await nextTick()
  stepForm.value?.focusFirstInvalidField()
}

const moveToNextStep = () => {
  if (!showCurrentStepAnswerErrors()) focusFirstInvalidField()
  else if (goToNextStep()) announceAndFocusCurrentStep()
}

const moveToPreviousStep = () => {
  if (goToPreviousStep()) announceAndFocusCurrentStep()
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <ServiceRequestFormStepIndicator :step-position="stepPosition" />
    <p class="text-sm text-muted">{{ t('serviceRequestForm.requiredFieldsNote') }}</p>
    <ServiceRequestFormStepForm
      ref="stepForm"
      :step-title="readStepTitle(currentStepId)"
      :is-back-shown="!isOnWelcome"
      :is-last-step="isOnLastStep"
      @next="moveToNextStep"
      @back="moveToPreviousStep"
    >
      <component :is="STEP_COMPONENTS_BY_STEP_ID[currentStepId]" />
    </ServiceRequestFormStepForm>
    <p class="sr-only" aria-live="polite">{{ stepAnnouncement }}</p>
  </div>
</template>
