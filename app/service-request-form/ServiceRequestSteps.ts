// The service request form's steps, branches and field names (spec: .scratch/service-request-form/spec.md). Plain
// data, no Vue. Welcome is always the first step, and its answer (`projectType`) picks the branch.

// The branch is the `projectType` value sent to Netlify, so it's a stable slug, never the visible option text
// (owner, 2026-11-24).
export const BRANCHES = ['creative-website', 'custom-project'] as const
export type Branch = (typeof BRANCHES)[number]

export type StepId =
  | 'welcome'
  | 'feeling'
  | 'yourCompany'
  | 'guidelines'
  | 'instructions'
  | 'anythingElse'
  | 'yourIdea'

// The field names are also the Netlify field names (ticket 08).
export type FieldName =
  | 'projectType'
  | 'feeling'
  | 'difference'
  | 'companyName'
  | 'companyActivity'
  | 'existingSite'
  | 'brandGuidelines'
  | 'logo'
  | 'sections'
  | 'integrations'
  | 'editability'
  | 'anythingElse'
  | 'idea'

export const STEP_IDS_BY_BRANCH: Record<Branch, readonly StepId[]> = {
  'creative-website': ['welcome', 'feeling', 'yourCompany', 'guidelines', 'instructions', 'anythingElse'],
  'custom-project': ['welcome', 'yourIdea'],
}

export const FIELD_NAMES_BY_STEP_ID: Record<StepId, readonly FieldName[]> = {
  welcome: ['projectType'],
  feeling: ['feeling', 'difference'],
  yourCompany: ['companyName', 'companyActivity', 'existingSite'],
  guidelines: ['brandGuidelines', 'logo'],
  instructions: ['sections', 'integrations', 'editability'],
  anythingElse: ['anythingElse'],
  yourIdea: ['idea'],
}

// The answers to "Does the site need to be editable by you later?", as the slugs sent to Netlify.
export const EDITABILITY_OPTIONS = ['update-often', 'update-occasionally', 'handled-for-me', 'not-sure-yet'] as const
