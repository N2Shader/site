import type { BrushPoint } from './BrushPointer'
import type { InkIconPlacement } from './InkIconLines'
import { SceneSettings } from './SceneSettings'

/** The landing page's paper disc (index.vue), which covers the ink under the content. */
const PAPER_DISC_SELECTOR = '.landing-page__paper-disc'
/** Room an icon keeps from its centre, as a share of its size: half its width, plus its tilt and the brush's edge. */
const ICON_REACH = 0.72
/** Extra room from the screen's edges, in CSS pixels. */
const EDGE_MARGIN = 8

const recentCentres: BrushPoint[] = []

const measureIconSize = () =>
  SceneSettings.inkIcons.sizeOfShortSide * Math.min(window.innerWidth, window.innerHeight)

const pickTurn = () => (Math.random() * 2 - 1) * SceneSettings.inkIcons.maxTurn

/**
 * True when an icon reaching `reach` around `centre` would go under the paper disc: a quarter circle on the screen's
 * top-left corner from 768px wide, a box below. Uses the disc's layout size, not its on-screen rect, because the
 * content reveal grows it with a scale from its corner.
 */
const isUnderPaperDisc = (centre: BrushPoint, reach: number) => {
  const disc = document.querySelector<HTMLElement>(PAPER_DISC_SELECTOR)
  if (!disc || disc.offsetWidth === 0) return false
  const { left, top } = disc.getBoundingClientRect()
  if (window.matchMedia('(min-width: 768px)').matches) {
    return Math.hypot(centre.x - left, centre.y - top) - reach < disc.offsetWidth
  }
  return centre.x - reach < left + disc.offsetWidth && centre.x + reach > left
    && centre.y - reach < top + disc.offsetHeight && centre.y + reach > top
}

const isNearRecentIcon = (centre: BrushPoint, size: number) =>
  recentCentres.some(recent => Math.hypot(centre.x - recent.x, centre.y - recent.y) < size * 1.1)

const rememberCentre = (centre: BrushPoint) => {
  recentCentres.push(centre)
  if (recentCentres.length > SceneSettings.inkIcons.rememberedIcons) recentCentres.shift()
}

const pickRandomCentre = (margin: number): BrushPoint => ({
  x: margin + Math.random() * Math.max(0, window.innerWidth - 2 * margin),
  y: margin + Math.random() * Math.max(0, window.innerHeight - 2 * margin),
})

/** A random spot on screen the paper disc doesn't cover, away from the last few icons, or `null` when none fits. */
export const pickFreeInkIconPlacement = (): InkIconPlacement | null => {
  const size = measureIconSize()
  const reach = size * ICON_REACH
  for (let attempt = 0; attempt < SceneSettings.inkIcons.placementTries; attempt++) {
    const centre = pickRandomCentre(reach + EDGE_MARGIN)
    if (isUnderPaperDisc(centre, reach) || isNearRecentIcon(centre, size)) continue
    rememberCentre(centre)
    return { centre, size, turn: pickTurn() }
  }
  return null
}
