<script setup lang="ts">
import type { StepPosition } from '~/service-request-form/ServiceRequestStepNavigation'

// The step indicator above each step: "Step N of M" as text, and a progress bar that only repeats it, so the bar is
// hidden from screen readers. On Welcome before a branch is chosen it reads "Step 1" with no bar (owner,
// 2026-11-24); the bar appears with the total as soon as a branch is picked.
const props = defineProps<{ stepPosition: StepPosition }>()

const { t } = useI18n()

const stepIndicatorText = computed(() => {
  const { stepNumber, stepTotal } = props.stepPosition
  return stepTotal
    ? t('serviceRequestForm.stepIndicator.stepNumberOfTotal', { stepNumber, stepTotal })
    : t('serviceRequestForm.stepIndicator.stepNumber', { stepNumber })
})
</script>

<template>
  <div class="flex flex-col gap-2">
    <p class="text-sm text-muted">{{ stepIndicatorText }}</p>
    <UProgress
      v-if="stepPosition.stepTotal"
      :model-value="stepPosition.stepNumber"
      :max="stepPosition.stepTotal"
      size="sm"
      aria-hidden="true"
    />
  </div>
</template>
