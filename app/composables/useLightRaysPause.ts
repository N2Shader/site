/**
 * Whether the visitor has paused the light rays behind the service request form (WCAG 2.2.2, owner 2026-12-09):
 * shared by the page's pause button (LightRaysPauseButton.vue) and the backdrop (LightRaysBackground.vue). Kept for
 * the visit only; a reload plays them again.
 */
export const useLightRaysPause = () => {
  const isLightRaysPaused = useState('light-rays-paused', () => false)
  const toggleLightRaysPause = () => {
    isLightRaysPaused.value = !isLightRaysPaused.value
  }
  return { isLightRaysPaused, toggleLightRaysPause }
}
