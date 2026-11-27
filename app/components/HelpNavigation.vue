<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'

// The help entries' side navigation, like the Nuxt docs' (ADR-0010): the sticky left column on wide screens and the
// header's menu on phones. Every entry sits under one "Help" group, the folder Nuxt Content builds from the /help path.
// Its <nav> is named, because the page can hold two of them (the column and the open menu).
defineProps<{ helpNavigation: ContentNavigationItem[] }>()

const { t } = useI18n()
</script>

<template>
  <UContentNavigation :navigation="helpNavigation" :aria-label="t('helpEntry.navigationLabel')" highlight />
</template>
