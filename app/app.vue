<script setup lang="ts">
// <html lang>, canonical, hreflang (en, es, x-default) and og:locale come from @nuxtjs/i18n (ADR-0002).
// The locale switch comes first in the tab order, so a visitor who can't read this locale finds the other one first.
// It's hidden for now (owner's choice, 2026-11-20); /es still exists and the hreflang links still point to it.
// The analytics consent banner comes last: it renders only in the browser, after the stored choice is read (ADR-0006).
// The background scene and the one-screen lock belong to the landing page only (`oneScreen` page meta); the help
// entries scroll and have no scene (ADR-0010).
const route = useRoute()
const isOneScreenPage = computed(() => route.meta.oneScreen === true)
const localeHead = useLocaleHead({ dir: false, seo: true })
useHead({
  htmlAttrs: {
    lang: () => localeHead.value.htmlAttrs.lang,
    class: () => (isOneScreenPage.value ? 'one-screen-page' : undefined),
  },
  link: () => localeHead.value.link,
  meta: () => localeHead.value.meta,
})
</script>

<template>
  <BackgroundScene v-if="isOneScreenPage" />
  <!-- Hidden for now (owner's choice, 2026-11-20); uncomment to bring the locale switch back. -->
  <!-- <LocaleSwitch /> -->
  <NuxtPage />
  <AnalyticsConsentBanner />
</template>
