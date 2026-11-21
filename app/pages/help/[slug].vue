<script setup lang="ts">
import type { Collections } from '@nuxt/content'

// One help entry, read from its locale's Nuxt Content collection (ADR-0010). There's no /help index, no sidebar and no
// link to the entries yet: nuxt.config.ts lists them for the prerender. English only until the first Spanish entry
// exists; then drop `locales` here, so /es/help/<slug> is generated and the hreflang links point to it.
// A stopgap: we'll probably replace this page with Docus (https://github.com/nuxt-content/docus) later (ADR-0010).
definePageMeta({
  i18n: { locales: ['en'] },
})

const route = useRoute()
const { locale } = useI18n()
const siteConfig = useSiteConfig()

const helpEntrySlug = String(route.params.slug)
const helpCollectionName = `help_${locale.value}` as keyof Collections

const { data: helpEntry } = await useAsyncData(`help-entry-${locale.value}-${helpEntrySlug}`, () =>
  queryCollection(helpCollectionName).path(`/help/${helpEntrySlug}`).first(),
)

if (!helpEntry.value) {
  throw createError({ statusCode: 404, statusMessage: 'Help entry not found', fatal: true })
}

useSeoMeta({
  title: () => `${helpEntry.value?.title} · ${siteConfig.name}`,
  // Content fills `description` from the first paragraph; an entry with no body yet gets no meta description.
  description: () => helpEntry.value?.description || undefined,
})
</script>

<template>
  <main class="help-entry">
    <article v-if="helpEntry">
      <h1 class="help-entry__title">{{ helpEntry.title }}</h1>
      <ContentRenderer :value="helpEntry" />
    </article>
  </main>
</template>

<style scoped>
/* A plain reading column; the help entries scroll, unlike the one-screen landing page (ADR-0004, ADR-0010). */
.help-entry {
  max-inline-size: 70ch;
  margin-inline: auto;
  padding: var(--space-edge);
  line-height: 1.5;
}

.help-entry__title {
  margin-block: 0 var(--space-stack);
  line-height: 1.1;
}
</style>
