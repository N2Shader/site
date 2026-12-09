<script setup lang="ts">
// Pauses and plays the light rays behind the service request form (WCAG 2.2.2, owner 2026-12-09): moving content
// that runs for more than 5 seconds next to the form needs a way to stop it. Built like DarkModeSwitch.vue: a 44×44px
// ghost UButton with the same full-opacity focus ring, placed by the page. Hidden under reduced motion, where the rays
// already hold still, and under forced colours, where they're hidden (LightRaysBackground.vue). Copy in en.json
// `lightRaysPauseButton`.
const { t } = useI18n()
const { isLightRaysPaused, toggleLightRaysPause } = useLightRaysPause()

const pauseButtonLabel = computed(() =>
  t(isLightRaysPaused.value ? 'lightRaysPauseButton.play' : 'lightRaysPauseButton.pause'),
)
const pauseButtonIcon = computed(() => (isLightRaysPaused.value ? 'i-lucide-play' : 'i-lucide-pause'))
</script>

<template>
  <UButton
    class="size-11 justify-center outline-inverted focus-visible:outline-offset-2 motion-reduce:hidden forced-colors:hidden"
    color="neutral"
    variant="ghost"
    size="xl"
    square
    :icon="pauseButtonIcon"
    :aria-label="pauseButtonLabel"
    @click="toggleLightRaysPause"
  />
</template>
