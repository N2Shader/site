import type { Ref } from 'vue'

/**
 * The landing page's paper disc radius (index.vue): the distance from the screen's top-left corner, the disc's centre,
 * to the farthest visible content, plus one stack gap, so the disc wraps the content tightly (owner, 2026-12-08).
 * Measured in the browser: each description line's end, each paper chip's box (the logo's plate and the contact
 * chips). Re-measured when the content block resizes and once the web fonts are in. Until then there's no radius and
 * index.vue doesn't draw the disc; without JavaScript the scene never runs, so there's no ink to cover anyway.
 */

const PAPER_CHIP_SELECTOR = '.paper-chip'

const readDistanceToFarthestCorner = (rect: DOMRect) => Math.hypot(rect.right, rect.bottom)

// One rect per line of text, for text outside the paper chips (their boxes are measured whole).
const readTextLineRects = (content: HTMLElement) => {
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  const lineRects: DOMRect[] = []
  for (let textNode = walker.nextNode(); textNode; textNode = walker.nextNode()) {
    if (!textNode.textContent?.trim() || textNode.parentElement?.closest(PAPER_CHIP_SELECTOR)) continue
    range.selectNodeContents(textNode)
    lineRects.push(...range.getClientRects())
  }
  return lineRects
}

const readPaperChipRects = (content: HTMLElement) =>
  [...content.querySelectorAll(PAPER_CHIP_SELECTOR)].map((paperChip) => paperChip.getBoundingClientRect())

const readStackGap = (content: HTMLElement) => Number.parseFloat(getComputedStyle(content).rowGap) || 0

export const readPaperDiscRadius = (content: HTMLElement) => {
  const contentRects = [...readTextLineRects(content), ...readPaperChipRects(content)]
  const farthestDistance = Math.max(0, ...contentRects.map(readDistanceToFarthestCorner))
  return Math.ceil(farthestDistance + readStackGap(content))
}

export const usePaperDiscRadius = (content: Readonly<Ref<HTMLElement | null>>) => {
  const paperDiscRadius = ref<number>()
  let contentResizeObserver: ResizeObserver | undefined
  let isUnmounted = false

  const updatePaperDiscRadius = () => {
    if (!isUnmounted && content.value) paperDiscRadius.value = readPaperDiscRadius(content.value)
  }

  onMounted(() => {
    if (!content.value) return
    updatePaperDiscRadius()
    contentResizeObserver = new ResizeObserver(updatePaperDiscRadius)
    contentResizeObserver.observe(content.value)
    void document.fonts?.ready.then(updatePaperDiscRadius)
  })

  onBeforeUnmount(() => {
    isUnmounted = true
    contentResizeObserver?.disconnect()
  })

  // Bound on the disc's element: the radius as a CSS variable, and a marker that it's been measured.
  const paperDiscAttributes = computed(() =>
    paperDiscRadius.value === undefined
      ? {}
      : { 'style': { '--paper-disc-radius': `${paperDiscRadius.value}px` }, 'data-paper-disc-measured': '' },
  )

  return { paperDiscAttributes }
}
