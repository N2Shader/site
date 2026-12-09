<script setup lang="ts">
import type { FieldName } from '~/service-request-form/ServiceRequestSteps'

// One text answer of the service request form: a single-line UInput (Enter submits the step's form, so it counts as
// Next) or a UTextarea that grows with its text up to 12 lines, then scrolls inside, so a long pasted answer never
// pushes Back and Next far down (ticket 03's /break-ui). The hint shows as the field's description, under the label,
// and is read with the field (aria-describedby). The asterisk from `required` is only visual, so the control also gets
// `aria-required`; there's no native `required`, because errors show only on Next. A shown error goes under the
// control, and UFormField sets `aria-invalid` and adds the error to the control's `aria-describedby`.
// `autocomplete` names what an answer about the visitor holds, so browsers can fill it in (WCAG 1.3.5).
type TextFieldName = Exclude<FieldName, 'projectType' | 'editability' | 'logo'>

const props = defineProps<{
  fieldName: TextFieldName
  isMultiline?: boolean
  isRequired?: boolean
  autocomplete?: string
}>()

const answers = injectServiceRequestAnswers()
const { readFieldCopy, readOptionalFieldCopy } = useServiceRequestFormCopy()
const shownErrorMessage = useShownAnswerErrorMessage(props.fieldName)
</script>

<template>
  <UFormField
    :name="fieldName"
    :label="readFieldCopy(fieldName, 'label')"
    :description="readOptionalFieldCopy(fieldName, 'hint')"
    :required="isRequired"
    :error="shownErrorMessage"
  >
    <UTextarea
      v-if="isMultiline"
      v-model="answers[fieldName]"
      :name="fieldName"
      :placeholder="readOptionalFieldCopy(fieldName, 'placeholder')"
      :aria-required="isRequired ? 'true' : undefined"
      :autocomplete="autocomplete"
      autoresize
      :maxrows="12"
      class="w-full"
    />
    <UInput
      v-else
      v-model="answers[fieldName]"
      :name="fieldName"
      :placeholder="readOptionalFieldCopy(fieldName, 'placeholder')"
      :aria-required="isRequired ? 'true' : undefined"
      :autocomplete="autocomplete"
      class="w-full"
    />
  </UFormField>
</template>
