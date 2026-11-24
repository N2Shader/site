<script setup lang="ts">
import '~/assets/css/service-request-form.css'

// The service request form (ADR-0011, ADR-0012): the one page styled with Nuxt UI, so only this page imports its CSS
// and wraps itself in <UApp>. English only, like the help entries (ADR-0010). Nothing links to it yet, so
// nuxt.config.ts lists it for the prerender. No background scene and no one-screen lock: those need `oneScreen` meta.
// Ticket 01 is the empty shell; the wizard's steps come in later tickets.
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
    <main class="grid min-h-svh place-items-center p-4">
      <UCard class="w-full max-w-xl">
        <h1 class="text-2xl font-semibold text-highlighted">{{ t('serviceRequestForm.heading') }}</h1>
      </UCard>
    </main>
  </UApp>
</template>
