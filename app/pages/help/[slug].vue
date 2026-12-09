<script setup lang="ts">
import '~/assets/css/nuxt-ui-pages.css'
import type { Collections } from '@nuxt/content'

// One help entry, read from its locale's Nuxt Content collection (ADR-0010), laid out like the Nuxt docs with Nuxt UI's
// docs components (ADR-0011): a simple header, the side navigation listing every entry and the entry in Nuxt UI's
// prose. So it imports the Nuxt UI CSS and wraps itself in <UApp>, like the form page. There's no /help index and no
// link to the entries from the landing page: nuxt.config.ts lists them for the prerender. English only until the first
// Spanish entry exists; then drop `locales` here, so /es/help/<slug> is generated and the hreflang links point to it.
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

const { data: helpNavigation } = await useAsyncData(`help-navigation-${locale.value}`, () =>
  queryCollectionNavigation(helpCollectionName),
)

// The same search and share tags as the other pages, so a shared help entry gets the card (audit, 2026-12-09).
useSearchAndShareMeta({
  readTitle: () => `${helpEntry.value?.title} · ${siteConfig.name}`,
  // Content fills `description` from the first paragraph; an entry with no body yet gets no meta description.
  readDescription: () => helpEntry.value?.description || undefined,
})
</script>

<template>
  <UApp>
    <HelpHeader :help-navigation="helpNavigation ?? []" />
    <UMain>
      <UContainer>
        <UPage>
          <template #left>
            <UPageAside>
              <HelpNavigation :help-navigation="helpNavigation ?? []" />
            </UPageAside>
          </template>

          <article v-if="helpEntry">
            <UPageHeader :title="helpEntry.title" />
            <UPageBody>
              <ContentRenderer :value="helpEntry" />
            </UPageBody>
          </article>
        </UPage>
      </UContainer>
    </UMain>
  </UApp>
</template>
