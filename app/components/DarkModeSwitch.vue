<script setup lang="ts">
// The sun/moon button in the service request form's top-right corner (ticket 02, ADR-0011). A Nuxt UI component, so
// it only works inside the form page's <UApp>. Not Nuxt UI's UColorModeButton: its accessible name comes from Nuxt
// UI's locale, not en.json.
//
// The form follows the device's light or dark setting (color-mode's default `preference: 'system'`) until the first
// click; each click then switches light ↔ dark and @nuxtjs/color-mode keeps the choice in localStorage
// (`nuxt-color-mode`, a display preference, so no consent: ADR-0006).
//
// `absolute`, not fixed: it sits at the top of the page and scrolls away with it, so it never floats over a field on
// a long step (owner, 2026-11-24, ticket 03's /break-ui); the page's <main> leaves room for it above the card.
//
// The prerendered HTML can't know the device's mode, so the name reads "Switch to dark mode" until the page mounts.
// The icons don't wait: they follow the `dark` class that color-mode's head script sets before the first paint.
//
// In the template, `size-11` gives a 44×44px target, and `outline-inverted` replaces Nuxt UI's 25% focus ring (about
// 1.7:1 light, 2.2:1 dark) with the full-opacity inverted colour, over 3:1 in both modes (owner, 2026-11-24).
const colorMode = useColorMode()
const appConfig = useAppConfig()
const { t } = useI18n()

const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const isDarkMode = computed(() => isMounted.value && colorMode.value === 'dark')
const darkModeSwitchLabel = computed(() =>
  t(isDarkMode.value ? 'darkModeSwitch.switchToLight' : 'darkModeSwitch.switchToDark'),
)

const swapLightAndDarkMode = () => {
  colorMode.preference = isDarkMode.value ? 'light' : 'dark'
}
</script>

<template>
  <UButton
    class="absolute end-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] size-11 justify-center outline-inverted focus-visible:outline-offset-2"
    color="neutral"
    variant="ghost"
    size="xl"
    square
    :aria-label="darkModeSwitchLabel"
    @click="swapLightAndDarkMode"
  >
    <template #leading="{ ui }">
      <UIcon
        :name="appConfig.ui.icons.dark"
        :class="ui.leadingIcon({ class: 'hidden dark:inline-block' })"
        aria-hidden="true"
      />
      <UIcon :name="appConfig.ui.icons.light" :class="ui.leadingIcon({ class: 'dark:hidden' })" aria-hidden="true" />
    </template>
  </UButton>
</template>
