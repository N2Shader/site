<script setup lang="ts">
// Replaces the form's steps once the service request is sent (ticket 08). The page drops its own heading then, so
// "Thank you!" is the h1, centred with the message and the home button. The heading takes focus, so screen readers
// hear the outcome, and the message is its description (`aria-describedby`), so they read it too (audit, 2026-12-09). Copy in en.json (`serviceRequestForm.thankYou`).
// The home button is a full page load (`external`), not a client-side move: this page's Tailwind and Nuxt UI CSS would
// stay loaded and restyle the landing page (ADR-0011).
const { t } = useI18n()
const thankYouHeading = useTemplateRef<HTMLHeadingElement>('thankYouHeading')
const thankYouMessageId = useId()

const focusThankYouHeading = () => thankYouHeading.value?.focus()

defineExpose({ focusThankYouHeading })
</script>

<template>
  <section class="flex flex-col items-center gap-3 text-center">
    <h1 ref="thankYouHeading" tabindex="-1" :aria-describedby="thankYouMessageId" class="text-2xl font-semibold text-highlighted">
      {{ t('serviceRequestForm.thankYou.heading') }}
    </h1>
    <p :id="thankYouMessageId">{{ t('serviceRequestForm.thankYou.message') }}</p>
    <UButton to="/" external :label="t('serviceRequestForm.thankYou.homeButton')" class="mt-3" />
  </section>
</template>
