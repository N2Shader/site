<script setup lang="ts">
import '~/assets/css/nuxt-ui-pages.css'
import type { Collections } from '@nuxt/content'
import { en as NuxtUiEnglish, es as NuxtUiSpanish } from '@nuxt/ui/locale'

// One help entry, read from its locale's Nuxt Content collection (ADR-0010), laid out like the Nuxt docs with Nuxt UI's
// docs components (ADR-0011): a simple header, the side navigation listing every entry and the entry in Nuxt UI's
// prose. So it imports the Nuxt UI CSS and wraps itself in <UApp>, like the form page. There's no /help index and no
// link to the entries from the landing page: nuxt.config.ts lists them for the prerender. Both locales: every entry has
// a Spanish file with the same slug (owner, 2026-12-11), so the hreflang links between /help/<slug> and
// /help/<slug>/es (the /es moved to the end in nuxt.config.ts) always point to a real page. A new English entry needs its Spanish file (a title-only stub at least).
// Only entries with `public: true` in their front matter are found, here and in the navigation (content.config.ts).
const route = useRoute()
const { locale } = useI18n()
const siteConfig = useSiteConfig()

const helpEntrySlug = String(route.params.slug)
const helpCollectionName = `help_${locale.value}` as keyof Collections
// Nuxt UI's own labels (the header's "Open menu", say) in the page's language, not always English.
const nuxtUiLocale = locale.value === 'es' ? NuxtUiSpanish : NuxtUiEnglish

const { data: helpEntry } = await useAsyncData(`help-entry-${locale.value}-${helpEntrySlug}`, () =>
  queryCollection(helpCollectionName).path(`/help/${helpEntrySlug}`).where('public', '=', true).first(),
)

if (!helpEntry.value) {
  throw createError({ statusCode: 404, statusMessage: 'Help entry not found', fatal: true })
}

const { data: helpNavigation } = await useAsyncData(`help-navigation-${locale.value}`, () =>
  queryCollectionNavigation(helpCollectionName).where('public', '=', true),
)

// The same search and share tags as the other pages, so a shared help entry gets the card (audit, 2026-12-09).
useSearchAndShareMeta({
  readTitle: () => `${helpEntry.value?.title} · ${siteConfig.name}`,
  // Content fills `description` from the first paragraph; an entry with no body yet gets no meta description.
  readDescription: () => helpEntry.value?.description || undefined,
})
</script>

<template>
  <UApp :locale="nuxtUiLocale">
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
