import type { ComputedRef, InjectionKey, Ref } from 'vue'
import { createEmptyServiceRequestAnswers, readBranchFromAnswers } from '~/service-request-form/ServiceRequestAnswers'
import type { ServiceRequestAnswers } from '~/service-request-form/ServiceRequestAnswers'
import {
  findNextStepId,
  findPreviousStepId,
  isLastStep,
  readStepPosition,
} from '~/service-request-form/ServiceRequestStepNavigation'
import { readSavedServiceRequest, saveServiceRequestToSession } from '~/service-request-form/ServiceRequestSessionStore'
import type { FieldName, StepId } from '~/service-request-form/ServiceRequestSteps'
import {
  findAnswerErrorsByStepId,
  findFirstInvalidStepIdByBranch,
  keepFieldNamesStillInvalid,
  listFieldNamesWithErrors,
} from '~/service-request-form/ServiceRequestValidation'
import type { AnswerErrors } from '~/service-request-form/ServiceRequestValidation'

const serviceRequestAnswersKey: InjectionKey<ServiceRequestAnswers> = Symbol('service-request-answers')
const shownAnswerErrorsKey: InjectionKey<ComputedRef<AnswerErrors>> = Symbol('shown-answer-errors')

// The errors the current step shows. Next (or Send) shows every error of the step; after that a field's error goes
// away as soon as the field is valid, and no new one appears until the next press (spec). Moving to another step
// clears them.
const useShownAnswerErrors = (answers: ServiceRequestAnswers, currentStepId: Ref<StepId>) => {
  const currentStepAnswerErrors = computed(() => findAnswerErrorsByStepId(currentStepId.value, answers))
  const fieldNamesWithShownErrors = ref<FieldName[]>([])

  const shownAnswerErrors = computed<AnswerErrors>(() =>
    Object.fromEntries(
      keepFieldNamesStillInvalid(fieldNamesWithShownErrors.value, currentStepAnswerErrors.value).map((fieldName) => [
        fieldName,
        currentStepAnswerErrors.value[fieldName],
      ]),
    ),
  )

  watch(currentStepAnswerErrors, (answerErrors) => {
    fieldNamesWithShownErrors.value = keepFieldNamesStillInvalid(fieldNamesWithShownErrors.value, answerErrors)
  })

  // Returns whether the step is valid.
  const showCurrentStepAnswerErrors = () => {
    fieldNamesWithShownErrors.value = listFieldNamesWithErrors(currentStepAnswerErrors.value)
    return fieldNamesWithShownErrors.value.length === 0
  }

  const clearShownAnswerErrors = () => {
    fieldNamesWithShownErrors.value = []
  }

  return { shownAnswerErrors, showCurrentStepAnswerErrors, clearShownAnswerErrors }
}

// The service request form's state: every answer of both branches, the current step and the errors it shows, with the
// answers and the step kept in sessionStorage. Called once, by the form component, which provides the answers and the
// shown errors to its step components.
export const useServiceRequestForm = () => {
  const answers = reactive(createEmptyServiceRequestAnswers()) as ServiceRequestAnswers
  provide(serviceRequestAnswersKey, answers)

  const currentStepId = ref<StepId>('welcome')
  const branch = computed(() => readBranchFromAnswers(answers))
  const stepPosition = computed(() => readStepPosition(currentStepId.value, branch.value))
  const isOnLastStep = computed(() => isLastStep(currentStepId.value, branch.value))
  const isOnWelcome = computed(() => currentStepId.value === 'welcome')

  const { shownAnswerErrors, showCurrentStepAnswerErrors, clearShownAnswerErrors } = useShownAnswerErrors(
    answers,
    currentStepId,
  )
  provide(shownAnswerErrorsKey, shownAnswerErrors)

  // Moves to the step if there is one, and returns whether the step changed.
  const goToStep = (stepId: StepId | null) => {
    if (stepId) {
      currentStepId.value = stepId
      clearShownAnswerErrors()
    }
    return stepId !== null
  }

  // Called once the step is valid, so Welcome always has a branch by then. On the last step it stays (Send sends).
  const goToNextStep = () => goToStep(findNextStepId(currentStepId.value, branch.value))
  const goToPreviousStep = () => goToStep(findPreviousStepId(currentStepId.value, branch.value))

  // Before sending: moves to the first step of the branch whose answers fail, and returns whether it did.
  const goToFirstInvalidStepOfBranch = () => {
    const invalidStepId = branch.value ? findFirstInvalidStepIdByBranch(branch.value, answers) : null
    return invalidStepId !== null && invalidStepId !== currentStepId.value && goToStep(invalidStepId)
  }

  // Every change of an answer or of the step is saved to sessionStorage (ticket 06). Watchers never fire during the
  // prerender, so storage is only touched in the browser.
  watch([answers, currentStepId], () => saveServiceRequestToSession(answers, currentStepId.value), { deep: true })

  // Puts back what a reload in this tab left behind. The prerendered page always shows Welcome, so the form calls this
  // once it's mounted, and swaps to the saved step without a transition. The logo isn't saved, so it stays empty.
  const restoreSavedServiceRequest = () => {
    const savedServiceRequest = readSavedServiceRequest()
    if (!savedServiceRequest) return
    Object.assign(answers, savedServiceRequest.answers)
    currentStepId.value = savedServiceRequest.currentStepId
  }

  return {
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
  }
}

// The answers, for a step component inside the service request form.
export const injectServiceRequestAnswers = () => {
  const answers = inject(serviceRequestAnswersKey)
  if (!answers) throw new Error('A service request form step must be rendered inside the service request form')
  return answers
}

// The error message a field shows (from en.json `serviceRequestForm.answerErrors`), or undefined when it shows none,
// so UFormField renders no error element and leaves `aria-invalid` false.
export const useShownAnswerErrorMessage = (fieldName: FieldName) => {
  const shownAnswerErrors = inject(shownAnswerErrorsKey)
  if (!shownAnswerErrors)
    throw new Error('A service request form field must be rendered inside the service request form')
  const { t } = useI18n()
  return computed(() => {
    const errorCode = shownAnswerErrors.value[fieldName]
    return errorCode ? t(`serviceRequestForm.answerErrors.${errorCode}`) : undefined
  })
}
