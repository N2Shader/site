import { z } from 'zod'
import { createEmptyServiceRequestAnswers, readBranchFromAnswers } from './ServiceRequestAnswers'
import type { ServiceRequestAnswers } from './ServiceRequestAnswers'
import { listStepIdsByBranch } from './ServiceRequestStepNavigation'
import { BRANCHES, EDITABILITY_OPTIONS, FIELD_NAMES_BY_STEP_ID } from './ServiceRequestSteps'
import type { StepId } from './ServiceRequestSteps'

// The service request form's answers (both branches) and current step, kept in sessionStorage so a reload in the same
// tab comes back to the same step (ticket 06, ADR-0012). The logo isn't kept: a browser can't put a file back into a
// file input, so the Guidelines step shows it empty. Plain TS, no Vue; called only in the browser.

const SERVICE_REQUEST_STORAGE_KEY = 'n2shader-service-request-form'

export type SavedServiceRequestAnswers = Omit<ServiceRequestAnswers, 'logo'>

export type SavedServiceRequest = {
  answers: SavedServiceRequestAnswers
  currentStepId: StepId
}

const SAVED_ANSWER_FIELD_NAMES = (
  Object.keys(createEmptyServiceRequestAnswers()) as (keyof ServiceRequestAnswers)[]
).filter((fieldName) => fieldName !== 'logo')

const STEP_IDS = Object.keys(FIELD_NAMES_BY_STEP_ID) as StepId[]

// The shape of the current form, exactly: an answer saved by an older version of the form (a field added, removed or
// renamed, an option that no longer exists) fails it, and the form starts again at Welcome.
const savedAnswersSchema = z.strictObject({
  ...Object.fromEntries(SAVED_ANSWER_FIELD_NAMES.map((fieldName) => [fieldName, z.string()])),
  projectType: z.union([z.literal(''), z.enum(BRANCHES)]),
  editability: z.union([z.literal(''), z.enum(EDITABILITY_OPTIONS)]),
})

const isStepInSavedBranch = ({ answers, currentStepId }: SavedServiceRequest) =>
  listStepIdsByBranch(readBranchFromAnswers(answers)).includes(currentStepId)

const savedServiceRequestSchema = z
  .strictObject({ answers: savedAnswersSchema, currentStepId: z.enum(STEP_IDS) })
  .refine((savedServiceRequest) => isStepInSavedBranch(savedServiceRequest as SavedServiceRequest))

const pickSavedAnswers = (answers: ServiceRequestAnswers) =>
  Object.fromEntries(SAVED_ANSWER_FIELD_NAMES.map((fieldName) => [fieldName, answers[fieldName]]))

const parseSavedServiceRequest = (storedText: string): SavedServiceRequest | null => {
  try {
    const result = savedServiceRequestSchema.safeParse(JSON.parse(storedText))
    return result.success ? (result.data as SavedServiceRequest) : null
  } catch {
    return null
  }
}

// Also for ticket 08, which clears the saved answers after a successful send.
export const clearSavedServiceRequest = () => {
  try {
    sessionStorage.removeItem(SERVICE_REQUEST_STORAGE_KEY)
  } catch {
    // Storage blocked: nothing was kept.
  }
}

// The saved answers and step, or null when there are none, storage is blocked, or what's stored doesn't parse or
// doesn't fit the current form (then it's dropped).
export const readSavedServiceRequest = (): SavedServiceRequest | null => {
  try {
    const storedText = sessionStorage.getItem(SERVICE_REQUEST_STORAGE_KEY)
    if (storedText === null) return null
    const savedServiceRequest = parseSavedServiceRequest(storedText)
    if (!savedServiceRequest) clearSavedServiceRequest()
    return savedServiceRequest
  } catch {
    return null
  }
}

// With storage blocked (private mode, policy, quota) the form still works; a reload just starts again at Welcome.
export const saveServiceRequestToSession = (answers: ServiceRequestAnswers, currentStepId: StepId) => {
  const savedServiceRequest = { answers: pickSavedAnswers(answers), currentStepId }
  try {
    sessionStorage.setItem(SERVICE_REQUEST_STORAGE_KEY, JSON.stringify(savedServiceRequest))
  } catch {
    // Storage blocked: nothing to keep.
  }
}
