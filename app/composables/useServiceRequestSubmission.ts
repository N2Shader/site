import type { Ref } from 'vue'
import type { ServiceRequestAnswers } from '~/service-request-form/ServiceRequestAnswers'
import { clearSavedServiceRequest } from '~/service-request-form/ServiceRequestSessionStore'
import type { Branch } from '~/service-request-form/ServiceRequestSteps'
import { buildServiceRequestFormData, postServiceRequest } from '~/service-request-form/ServiceRequestSubmission'

// 'sent' replaces the form's steps with the thank-you screen; 'failed' shows the send error above Send, every answer
// kept.
export type SubmissionStatus = 'unsent' | 'sending' | 'sent' | 'failed'

// Sending the service request (ticket 08). The honeypot's value comes from the visible form's hidden bot-field
// input, so a bot that fills every input gets its submission dropped by Netlify.
export const useServiceRequestSubmission = (answers: ServiceRequestAnswers, branch: Readonly<Ref<Branch | null>>) => {
  const submissionStatus = ref<SubmissionStatus>('unsent')
  const honeypotValue = ref('')
  const isSending = computed(() => submissionStatus.value === 'sending')

  // Ignored while a send is under way, so Send can't go twice. After a success the saved answers are cleared, so a
  // reload starts again at Welcome; nothing changes the answers after that, so nothing saves them again.
  const sendServiceRequest = async () => {
    if (isSending.value || !branch.value) return
    submissionStatus.value = 'sending'
    const isSent = await postServiceRequest(buildServiceRequestFormData(answers, branch.value, honeypotValue.value))
    if (isSent) clearSavedServiceRequest()
    submissionStatus.value = isSent ? 'sent' : 'failed'
  }

  return { submissionStatus, honeypotValue, isSending, sendServiceRequest }
}
