<script setup lang="ts">
// One step of the service request form as a <form>: its submit is Next, so Enter in a single-line input moves on.
// `novalidate`, because the errors come from our own check on Next, never from the browser. The heading takes focus
// after each move (`tabindex="-1"` makes it focusable from script only); after a failed Next, the first invalid field
// does. Back shows on every step after Welcome; the last step's submit says "Send".
defineProps<{
  stepTitle: string
  isBackShown: boolean
  isLastStep: boolean
}>()

const emit = defineEmits<{ next: []; back: [] }>()

const { t } = useI18n()
const stepForm = useTemplateRef<HTMLFormElement>('stepForm')
const stepHeading = useTemplateRef<HTMLHeadingElement>('stepHeading')

const focusStepHeading = () => stepHeading.value?.focus()

// An invalid answer's control has `aria-invalid="true"`. A text field's control takes focus itself; for a radio answer
// it's the radio group (and its fieldset), so its first radio takes it (a radio answer is only invalid while none is
// chosen); for the logo it's the hidden file input, so the dropzone next to it takes it.
const findFocusTargetOfInvalidElement = (invalidElement: HTMLElement) => {
  if (invalidElement instanceof HTMLInputElement && invalidElement.type === 'file')
    return invalidElement.parentElement?.querySelector<HTMLElement>('[role="button"]')
  return invalidElement.querySelector<HTMLElement>('[role="radio"]') ?? invalidElement
}

const focusFirstInvalidField = () => {
  const firstInvalidElement = stepForm.value?.querySelector<HTMLElement>('[aria-invalid="true"]')
  if (firstInvalidElement) findFocusTargetOfInvalidElement(firstInvalidElement)?.focus()
}

defineExpose({ focusStepHeading, focusFirstInvalidField })
</script>

<template>
  <form ref="stepForm" novalidate class="flex flex-col gap-6" @submit.prevent="emit('next')">
    <h2 ref="stepHeading" tabindex="-1" class="text-xl font-semibold text-highlighted">{{ stepTitle }}</h2>
    <slot />
    <div class="flex gap-3">
      <UButton
        v-if="isBackShown"
        type="button"
        color="neutral"
        variant="outline"
        :label="t('serviceRequestForm.buttons.back')"
        @click="emit('back')"
      />
      <UButton
        type="submit"
        class="ms-auto"
        :label="isLastStep ? t('serviceRequestForm.buttons.send') : t('serviceRequestForm.buttons.next')"
      />
    </div>
  </form>
</template>
