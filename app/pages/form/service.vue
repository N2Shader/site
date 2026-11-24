<script setup lang="ts">
import '~/assets/css/service-request-form.css'

// The service request form (ADR-0011, ADR-0012): the one page styled with Nuxt UI, so only this page imports its CSS
// and wraps itself in <UApp>. English only, like the help entries (ADR-0010). Nothing links to it yet, so
// nuxt.config.ts lists it for the prerender. No background scene and no one-screen lock: those need `oneScreen` meta.
// The shell (ticket 01), the dark-mode switch (ticket 02) and the steps with Next/Back (ticket 03).
definePageMeta({
  i18n: { locales: ['en'] },
})

const { t } = useI18n()
const siteConfig = useSiteConfig()

// A stopgap title from the heading, so the page has one; ticket 07 writes the real title and meta description.
useHead({
  title: () => `${t('serviceRequestForm.heading')} · ${siteConfig.name}`,
})
</script>

<template>
  <UApp>
    <main class="grid min-h-svh place-items-center px-4 pt-[calc(max(1rem,env(safe-area-inset-top))+3.75rem)] pb-4">
      <!--
        First in the tab order, at the top right: the reading order follows the visual one. The top padding (its
        offset, its 2.75rem height and a 1rem gap) keeps the card below it on a phone, where a long step starts at
        the top.
      -->
      <DarkModeSwitch />
      <UCard class="w-full max-w-xl">
        <div class="flex flex-col gap-6">
          <h1 class="text-2xl font-semibold text-highlighted">{{ t('serviceRequestForm.heading') }}</h1>
          <ServiceRequestForm />
        </div>
      </UCard>
    </main>
  </UApp>
</template>
