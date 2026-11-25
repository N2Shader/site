<script setup lang="ts">
// Replaces the form's steps once the service request is sent (ticket 08). Its heading takes focus, so screen readers
// hear the outcome. Placeholder copy in en.json (`serviceRequestForm.thankYou`) until the owner writes it.
const { t } = useI18n()
const thankYouHeading = useTemplateRef<HTMLHeadingElement>('thankYouHeading')

const focusThankYouHeading = () => thankYouHeading.value?.focus()

defineExpose({ focusThankYouHeading })
</script>

<template>
  <section class="flex flex-col gap-3">
    <h2 ref="thankYouHeading" tabindex="-1" class="text-xl font-semibold text-highlighted">
      {{ t('serviceRequestForm.thankYou.heading') }}
    </h2>
    <p>{{ t('serviceRequestForm.thankYou.message') }}</p>
  </section>
</template>
