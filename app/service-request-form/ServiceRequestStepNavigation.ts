import { FIELD_NAMES_BY_STEP_ID, STEP_IDS_BY_BRANCH } from './ServiceRequestSteps'
import type { Branch, FieldName, StepId } from './ServiceRequestSteps'

// Moving through the service request form's steps. Plain functions, no Vue. `branch` is null until Welcome has an
// answer, and then only Welcome is known.

// The steps of the chosen branch, or just Welcome before a branch is chosen.
export const listStepIdsByBranch = (branch: Branch | null): readonly StepId[] =>
  branch ? STEP_IDS_BY_BRANCH[branch] : ['welcome']

const findStepIndex = (stepId: StepId, branch: Branch | null) => listStepIdsByBranch(branch).indexOf(stepId)

// The step after this one, or null on the last step (and on Welcome before a branch is chosen).
export const findNextStepId = (stepId: StepId, branch: Branch | null): StepId | null =>
  listStepIdsByBranch(branch)[findStepIndex(stepId, branch) + 1] ?? null

// The step before this one, or null on Welcome.
export const findPreviousStepId = (stepId: StepId, branch: Branch | null): StepId | null => {
  const stepIndex = findStepIndex(stepId, branch)
  return stepIndex > 0 ? listStepIdsByBranch(branch)[stepIndex - 1]! : null
}

export type StepPosition = {
  stepNumber: number
  // Null on Welcome until a branch is chosen: the step indicator then reads "Step 1" with no total.
  stepTotal: number | null
}

export const readStepPosition = (stepId: StepId, branch: Branch | null): StepPosition => ({
  stepNumber: findStepIndex(stepId, branch) + 1,
  stepTotal: branch ? STEP_IDS_BY_BRANCH[branch].length : null,
})

// Only a chosen branch has a last step, so Welcome without an answer never shows "Send".
export const isLastStep = (stepId: StepId, branch: Branch | null): boolean =>
  branch !== null && findNextStepId(stepId, branch) === null

// The fields that belong to the chosen branch, Welcome's `projectType` included: the only answers that are sent
// (ticket 08). The other branch's answers stay in memory.
export const listFieldNamesByBranch = (branch: Branch): FieldName[] =>
  STEP_IDS_BY_BRANCH[branch].flatMap((stepId) => FIELD_NAMES_BY_STEP_ID[stepId])
