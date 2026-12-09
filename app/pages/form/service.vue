<script setup lang="ts">
import '~/assets/css/nuxt-ui-pages.css'

// The service request form (ADR-0011, ADR-0012): styled with Nuxt UI like the help entries, so it imports that CSS
// and wraps itself in <UApp>. English only, like the help entries (ADR-0010). Nothing links to it yet, so
// nuxt.config.ts lists it for the prerender. No background scene and no one-screen lock: those need `oneScreen` meta.
// Its backdrop is the light rays instead (LightRaysBackground, on trial, owner 2026-11-27), browser-only.
// Indexable (ticket 07): the title, meta description and share card from en.json (drafts for the owner to replace), the
// canonical and hreflang (`en` + `x-default`) from @nuxtjs/i18n in app.vue, listed in sitemap.xml and llms.txt.
definePageMeta({
  i18n: { locales: ['en'] },
})

const { t, localeProperties } = useI18n()
const siteConfig = useSiteConfig()

useSearchAndShareMeta({
  readTitle: () => `${t('serviceRequestForm.pageMeta.title')} · ${siteConfig.name}`,
  readDescription: () => t('serviceRequestForm.pageMeta.description'),
})

// nuxt-schema-org's i18n defaults already give every page a WebPage (url, name and description from the head, part of
// the WebSite); like the landing page, it's missing `inLanguage`, which the WebPage resolver doesn't inherit. There's
// no `about`: the Organization node is only on the landing page.
useSchemaOrg([defineWebPage({ inLanguage: () => localeProperties.value.language })])

// After a successful send the thank-you screen stands alone: the form's heading goes, and "Thank you!" becomes the h1.
const isServiceRequestSent = ref(false)
</script>

<template>
  <UApp>
    <ClientOnly>
      <LightRaysBackground />
    </ClientOnly>
    <main class="grid min-h-svh place-items-center px-4 py-[calc(max(1rem,env(safe-area-inset-top))+3.75rem)]">
      <!--
        First in the tab order: the light rays' pause button at the top left, then the dark-mode switch at the top
        right, so the reading order follows the visual one. The top padding (their offset, their 2.75rem height and a
        1rem gap) keeps the card below them on a phone, where a long step starts at the top. The bottom padding
        matches it, so the card sits at the viewport's exact vertical centre.
      -->
      <LightRaysPauseButton
        class="absolute start-[max(1rem,env(safe-area-inset-left))] top-[max(1rem,env(safe-area-inset-top))]"
      />
      <DarkModeSwitch
        class="absolute end-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))]"
      />
      <UCard class="w-full max-w-xl">
        <div class="flex flex-col gap-6">
          <h1 v-if="!isServiceRequestSent" class="text-2xl font-semibold text-highlighted">
            {{ t('serviceRequestForm.heading') }}
          </h1>
          <ServiceRequestFormNoScriptNote />
          <ServiceRequestForm @sent="isServiceRequestSent = true" />
        </div>
      </UCard>
      <ServiceRequestFormHiddenNetlifyForm />
    </main>
  </UApp>
</template>
