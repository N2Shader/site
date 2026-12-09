<script setup lang="ts">
import { startLightRaysRenderer, type LightRaysRenderer } from '~/light-rays/LightRaysRenderer'
import { buildLightRaysSettings, LIGHT_RAYS_DEFAULT_PROPS, type LightRaysProps } from '~/light-rays/LightRaysSettings'

// The service request form's decorative backdrop (owner, 2026-11-27, on trial): Vue Bits' Light Rays
// (https://vue-bits.dev/c/backgrounds/light-rays, licence in app/light-rays/LICENSE.md), fixed behind the page. White
// rays in dark mode; in light mode Vue Bits' light mode, grey ink-like rays on the white background. It holds no
// content and is aria-hidden. WebGL2 only runs in the browser, so the page mounts it inside <ClientOnly>; without
// WebGL2 the canvas stays empty and the page looks as before. Under reduced motion, or while the visitor has paused
// them (LightRaysPauseButton.vue, useLightRaysPause), the rays hold still, and under forced colours they're hidden. `tuning` overrides any of Vue Bits' props.
const props = defineProps<{ tuning?: LightRaysProps }>()

const colorMode = useColorMode()
const { isLightRaysPaused } = useLightRaysPause()
const lightRaysSettings = computed(() =>
  buildLightRaysSettings({ ...LIGHT_RAYS_DEFAULT_PROPS, lightMode: colorMode.value !== 'dark', ...props.tuning }),
)

const containerRef = useTemplateRef<HTMLDivElement>('container')
const canvasRef = useTemplateRef<HTMLCanvasElement>('canvas')
let lightRaysRenderer: LightRaysRenderer | null = null
let hasStartedBefore = false

// The intro plays on the first start only, not when a lost WebGL context comes back.
const startLightRays = () => {
  const container = containerRef.value
  const canvas = canvasRef.value
  if (!container || !canvas) return
  lightRaysRenderer = startLightRaysRenderer({
    container,
    canvas,
    readSettings: () => lightRaysSettings.value,
    playsIntro: !hasStartedBefore,
    readIsPaused: () => isLightRaysPaused.value,
    onContextRestored: restartLightRays,
  })
  hasStartedBefore = true
}

const stopLightRays = () => {
  lightRaysRenderer?.stop()
  lightRaysRenderer = null
}

const restartLightRays = () => {
  stopLightRays()
  startLightRays()
}

watch([lightRaysSettings, isLightRaysPaused], () => lightRaysRenderer?.wake())
onMounted(startLightRays)
onBeforeUnmount(stopLightRays)
</script>

<template>
  <div ref="container" class="light-rays-background" aria-hidden="true">
    <canvas ref="canvas" class="light-rays-background__canvas" />
  </div>
</template>

<style scoped>
/*
 * Fixed to the viewport, so the rays stay put while a long step scrolls. `z-index: -1` paints it over <html>'s
 * background and under the page: nothing between <html> and here has a background or starts a stacking context.
 */
.light-rays-background {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

.light-rays-background__canvas {
  position: absolute;
  inset: 0;
  display: block;
  inline-size: 100%;
  block-size: 100%;
}

@media (forced-colors: active) {
  .light-rays-background {
    display: none;
  }
}
</style>
