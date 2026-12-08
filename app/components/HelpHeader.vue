<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'

// The help entries' header, a simple take on the Nuxt docs' (ADR-0010): the logo and name link home, the dark-mode
// switch sits on the right. Below `lg` the side navigation moves into the header's menu, behind Nuxt UI's toggle.
// The symbol logo's size comes from `--logo-size` (tokens.css), set here on the logo itself.
defineProps<{ helpNavigation: ContentNavigationItem[] }>()

const siteConfig = useSiteConfig()
const localePath = useLocalePath()
</script>

<template>
  <UHeader :title="siteConfig.name" :to="localePath('/')" :ui="{ title: 'items-center' }">
    <template #title>
      <CompanySymbolLogo class="[--logo-size:1.75rem]" />
      <span>{{ siteConfig.name }}</span>
    </template>

    <template #right>
      <DarkModeSwitch />
    </template>

    <template #body>
      <HelpNavigation :help-navigation="helpNavigation" />
    </template>
  </UHeader>
</template>
