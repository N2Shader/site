import type { ServiceRequestAnswers } from './ServiceRequestAnswers'
import { listFieldNamesByBranch } from './ServiceRequestStepNavigation'
import { FIELD_NAMES_BY_STEP_ID } from './ServiceRequestSteps'
import type { Branch } from './ServiceRequestSteps'

// Sending the service request to Netlify Forms (ADR-0012, ticket 08). Plain TS, no Vue. One Netlify form,
// `service-request`, with every field of both branches; a submission carries only the chosen branch's fields.

const SERVICE_REQUEST_FORM_NAME = 'service-request'

// Netlify's honeypot: a submission with this field filled in is dropped as spam, without a word.
export const HONEYPOT_FIELD_NAME = 'bot-field'

const ALL_FIELD_NAMES = [...new Set(Object.values(FIELD_NAMES_BY_STEP_ID).flat())]

const buildDetectionInputHtml = (fieldName: string) =>
  fieldName === 'logo' ? '<input type="file" name="logo">' : `<input name="${fieldName}">`

// The hidden copy of the form that Netlify reads in the deployed HTML to register `service-request` and its fields,
// since the form renders one step at a time. Built from the steps' field names, so a new field can't be missed.
// It never submits: the form's Send posts with fetch. `hidden` plus an inline `display: none`, so it's hidden even
// where the browser's own [hidden] rule isn't applied (happy-dom in the e2e axe run); Netlify's detection reads the
// markup. The CSP's style-src allows inline styles.
export const buildNetlifyDetectionFormHtml = () =>
  `<form name="${SERVICE_REQUEST_FORM_NAME}" data-netlify="true" netlify-honeypot="${HONEYPOT_FIELD_NAME}" ` +
  `enctype="multipart/form-data" hidden style="display: none">` +
  `${ALL_FIELD_NAMES.map(buildDetectionInputHtml).join('')}<input name="${HONEYPOT_FIELD_NAME}"></form>`

// `projectType` and the chosen branch's other fields; the other branch's answers stay out. The logo goes in only when
// there is one.
export const buildServiceRequestFormData = (answers: ServiceRequestAnswers, branch: Branch, honeypotValue: string) => {
  const formData = new FormData()
  formData.append('form-name', SERVICE_REQUEST_FORM_NAME)
  formData.append(HONEYPOT_FIELD_NAME, honeypotValue)
  for (const fieldName of listFieldNamesByBranch(branch)) {
    if (fieldName !== 'logo') formData.append(fieldName, answers[fieldName])
    else if (answers.logo) formData.append('logo', answers.logo)
  }
  return formData
}

// A stalled connection never fails on its own, so Send would spin forever; after this long it counts as a failure
// (ticket 08's /break-ui). Generous, so a 7 MB logo still uploads on a slow mobile connection.
const SEND_TIMEOUT_MS = 120_000

// True on a 2xx response; false on a network error, a timeout or any other status. No Content-Type header: the
// browser writes the multipart boundary itself. The CSP's `connect-src 'self'` allows the request.
export const postServiceRequest = async (formData: FormData) => {
  try {
    const response = await fetch('/', {
      method: 'POST',
      body: formData,
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    })
    return response.ok
  } catch {
    return false
  }
}
