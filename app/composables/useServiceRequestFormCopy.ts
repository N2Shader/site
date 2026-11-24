import type { FieldName } from '~/service-request-form/ServiceRequestSteps'

// The service request form's copy from en.json (`serviceRequestForm`). The hint and placeholder keys start empty for
// the owner to fill in later, and an empty key renders nothing: it reads as undefined, so Nuxt UI leaves out the hint
// element and the placeholder attribute. (A message that comes back as its own key counts as empty too.)
export const useServiceRequestFormCopy = () => {
  const { t } = useI18n()

  const readOptionalCopyByKey = (key: string) => {
    const copy = t(key)
    return copy && copy !== key ? copy : undefined
  }

  const readFieldCopy = (fieldName: FieldName, copyName: string) =>
    t(`serviceRequestForm.fields.${fieldName}.${copyName}`)

  const readOptionalFieldCopy = (fieldName: FieldName, copyName: 'hint' | 'placeholder') =>
    readOptionalCopyByKey(`serviceRequestForm.fields.${fieldName}.${copyName}`)

  return { readFieldCopy, readOptionalFieldCopy }
}
