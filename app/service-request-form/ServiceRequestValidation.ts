import { z } from 'zod'
import type { ServiceRequestAnswers } from './ServiceRequestAnswers'
import { BRANCHES, EDITABILITY_OPTIONS, FIELD_NAMES_BY_STEP_ID, STEP_IDS_BY_BRANCH } from './ServiceRequestSteps'
import type { Branch, FieldName, StepId } from './ServiceRequestSteps'

// The service request form's rules, one zod schema per step (spec: "Required" means at least one non-space
// character; no maximum lengths). Plain TS, no Vue. A failed rule gives an error code, not copy: the field shows the
// code's message from en.json (`serviceRequestForm.answerErrors`).

export type AnswerErrorCode = 'required' | 'tooShort' | 'noOptionChosen' | 'fileTooLarge' | 'fileTypeNotAccepted'

// The first failed rule of each invalid field, in the step's field order, so the first key is the field to focus.
export type AnswerErrors = Partial<Record<FieldName, AnswerErrorCode>>

const FEELING_MIN_LENGTH = 5

// One PNG, JPG, WebP, SVG or PDF of at most 7 MB. Netlify's 8 MB limit is for the whole submission, text included,
// and its docs don't say which megabyte, so 7 MiB leaves room under either (owner, 2026-11-25, ticket 08, ADR-0012).
export const LOGO_FILE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'application/pdf']
const LOGO_FILE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.pdf']
const LOGO_MAX_BYTES = 7 * 1024 * 1024

const hasNonSpaceCharacter = (text: string) => text.trim().length > 0

// Code points, not UTF-16 units, so "😀😀😀" counts as 3 characters, not 6.
const countTrimmedCharacters = (text: string) => Array.from(text.trim()).length

// Some systems give a file no MIME type (`accept` then lets it through the file dialog); its extension decides.
const isLogoFileTypeAccepted = (logo: File) =>
  LOGO_FILE_TYPES.includes(logo.type) ||
  (logo.type === '' && LOGO_FILE_EXTENSIONS.some((extension) => logo.name.toLowerCase().endsWith(extension)))

// Typed, so a misspelt code is a type error rather than a message key that doesn't exist.
const failWithErrorCode = (errorCode: AnswerErrorCode) => ({ error: errorCode })

const optionalTextSchema = z.string()

const requiredTextSchema = z.string().refine(hasNonSpaceCharacter, failWithErrorCode('required'))

const feelingSchema = requiredTextSchema.refine(
  (text) => countTrimmedCharacters(text) >= FEELING_MIN_LENGTH,
  failWithErrorCode('tooShort'),
)

const logoSchema = z
  .custom<File | null>()
  .refine((logo) => !logo || isLogoFileTypeAccepted(logo), failWithErrorCode('fileTypeNotAccepted'))
  .refine((logo) => !logo || logo.size <= LOGO_MAX_BYTES, failWithErrorCode('fileTooLarge'))

const STEP_SCHEMAS_BY_STEP_ID: Record<StepId, z.ZodObject> = {
  welcome: z.object({ projectType: z.enum(BRANCHES, failWithErrorCode('noOptionChosen')) }),
  feeling: z.object({ feeling: feelingSchema, difference: requiredTextSchema }),
  yourCompany: z.object({
    companyName: requiredTextSchema,
    companyActivity: requiredTextSchema,
    existingSite: optionalTextSchema,
  }),
  guidelines: z.object({ brandGuidelines: optionalTextSchema, logo: logoSchema }),
  instructions: z.object({
    sections: requiredTextSchema,
    integrations: optionalTextSchema,
    editability: z.enum(EDITABILITY_OPTIONS, failWithErrorCode('noOptionChosen')),
  }),
  anythingElse: z.object({ anythingElse: optionalTextSchema }),
  yourIdea: z.object({ idea: requiredTextSchema }),
}

// The current errors of one step's answers ({} when the step is valid). Only the step's own fields are checked.
export const findAnswerErrorsByStepId = (stepId: StepId, answers: ServiceRequestAnswers): AnswerErrors => {
  const result = STEP_SCHEMAS_BY_STEP_ID[stepId].safeParse(answers)
  if (result.success) return {}
  const readFirstErrorCode = (fieldName: FieldName) =>
    result.error.issues.find((issue) => issue.path[0] === fieldName)?.message as AnswerErrorCode | undefined
  return Object.fromEntries(
    FIELD_NAMES_BY_STEP_ID[stepId]
      .map((fieldName) => [fieldName, readFirstErrorCode(fieldName)] as const)
      .filter(([, errorCode]) => errorCode !== undefined),
  )
}

export const listFieldNamesWithErrors = (answerErrors: AnswerErrors) => Object.keys(answerErrors) as FieldName[]

// Between two presses of Next, a shown error only goes away: a field that has become valid drops out of the shown
// list, and stays out even if it turns invalid again, until the next press.
export const keepFieldNamesStillInvalid = (fieldNames: readonly FieldName[], answerErrors: AnswerErrors) =>
  fieldNames.filter((fieldName) => fieldName in answerErrors)

// The first step of the branch whose answers fail, or null. Send checks the whole branch (owner, 2026-11-25, ticket
// 08): Next checks each step on the way, but answers restored after a reload (ticket 06) are only checked for shape,
// so after a site update tightens a rule an earlier step could fail.
export const findFirstInvalidStepIdByBranch = (branch: Branch, answers: ServiceRequestAnswers): StepId | null =>
  STEP_IDS_BY_BRANCH[branch].find(
    (stepId) => listFieldNamesWithErrors(findAnswerErrorsByStepId(stepId, answers)).length > 0,
  ) ?? null
