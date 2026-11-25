import { BRANCHES } from './ServiceRequestSteps'
import type { Branch, FieldName } from './ServiceRequestSteps'

// Every answer of both branches in one object, so going back to Welcome and picking the other branch keeps what was
// typed in the first one. A text or radio answer is a string ('' when unanswered); the logo is one File or null.
export type ServiceRequestAnswers = Record<Exclude<FieldName, 'logo'>, string> & { logo: File | null }

export const createEmptyServiceRequestAnswers = (): ServiceRequestAnswers => ({
  projectType: '',
  feeling: '',
  difference: '',
  companyName: '',
  companyActivity: '',
  existingSite: '',
  brandGuidelines: '',
  logo: null,
  sections: '',
  integrations: '',
  editability: '',
  anythingElse: '',
  idea: '',
})

// The branch Welcome's answer picks, or null while it's unanswered.
export const readBranchFromAnswers = (answers: Pick<ServiceRequestAnswers, 'projectType'>): Branch | null =>
  BRANCHES.find((branch) => branch === answers.projectType) ?? null
