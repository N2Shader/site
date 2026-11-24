<script setup lang="ts">
import type { FieldName } from '~/service-request-form/ServiceRequestSteps'

// One radio answer of the service request form: a URadioGroup in a fieldset whose legend is the question. The
// option values are the slugs sent to Netlify; their labels come from en.json (`fields.<name>.options.<slug>`).
// `required` adds the legend's asterisk and `aria-required` on the radio group. Nuxt UI puts the fieldset inside
// reka's role="radiogroup" element, so the legend names the fieldset only; `aria-labelledby` names the radio group
// with it too. The hint is the field's description, read with the group. With no UFormField label, it shows above
// the question, not under it (a follow-up for when the owner writes the hints).
//
// A shown error goes under the options. UFormField ties it to the fieldset only (`aria-invalid`, `aria-describedby`),
// so, as with the legend, the radio group gets it too: the error is in our own element, with an id the group can
// point at. The slot is only passed while there's an error, or UFormField would render an empty error element.
const props = defineProps<{
  fieldName: Extract<FieldName, 'projectType' | 'editability'>
  optionValues: readonly string[]
  isRequired?: boolean
}>()

const answers = injectServiceRequestAnswers()
const { readFieldCopy, readOptionalFieldCopy } = useServiceRequestFormCopy()
const shownErrorMessage = useShownAnswerErrorMessage(props.fieldName)
const legendId = useId()
const errorId = useId()

const radioItems = computed(() =>
  props.optionValues.map((optionValue) => ({
    value: optionValue,
    label: readFieldCopy(props.fieldName, `options.${optionValue}`),
  })),
)
</script>

<template>
  <UFormField :name="fieldName" :description="readOptionalFieldCopy(fieldName, 'hint')" :error="shownErrorMessage">
    <URadioGroup
      v-model="answers[fieldName]"
      :name="fieldName"
      :items="radioItems"
      :required="isRequired"
      :aria-labelledby="legendId"
      :aria-invalid="shownErrorMessage ? 'true' : undefined"
      :aria-describedby="shownErrorMessage ? errorId : undefined"
    >
      <template #legend>
        <span :id="legendId">{{ readFieldCopy(fieldName, 'legend') }}</span>
      </template>
    </URadioGroup>
    <template v-if="shownErrorMessage" #error>
      <span :id="errorId">{{ shownErrorMessage }}</span>
    </template>
  </UFormField>
</template>
