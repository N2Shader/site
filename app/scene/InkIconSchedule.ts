import { InkIconSet } from './InkIconSet'
import { placeInkIconLines, readInkIconLines } from './InkIconLines'
import { pickFreeInkIconPlacement } from './InkIconPlacement'
import { playInkIcon } from './InkIconPlayer'
import type { InkIconStarter } from './SceneAdapter'
import { SceneSettings } from './SceneSettings'

let iconQueue: typeof InkIconSet = []

/** Every icon once in a random order, then a new order, so one never shows twice in a row by chance. */
const takeNextIcon = () => {
  if (iconQueue.length === 0) iconQueue = [...InkIconSet].sort(() => Math.random() - 0.5)
  return iconQueue.shift()!
}

const pickGapMs = () => {
  const { minGapSeconds, maxGapSeconds } = SceneSettings.inkIcons
  return (minGapSeconds + Math.random() * (maxGapSeconds - minGapSeconds)) * 1000
}

/**
 * Draws an ink icon (GLOSSARY.md) every few seconds, in a free spot the paper disc doesn't cover, for as long as the
 * moving scene runs (owner, 2026-12-10, ADR-0005). Each icon holds the brush from the visitor's pointer until it's
 * done. Skips a turn while the tab is hidden or no free spot fits. Loaded lazily with the scene, like the intro stroke.
 */
export const startInkIcons: InkIconStarter = (brush) => {
  let timer: ReturnType<typeof setTimeout> | undefined
  let stopIcon: (() => void) | null = null

  const scheduleNextIcon = () => {
    timer = setTimeout(drawNextIcon, pickGapMs())
  }

  const finishIcon = () => {
    stopIcon = null
    brush.releaseBrush()
    scheduleNextIcon()
  }

  const drawNextIcon = () => {
    const placement = document.hidden ? null : pickFreeInkIconPlacement()
    if (!placement) return scheduleNextIcon()
    const lines = placeInkIconLines(readInkIconLines(takeNextIcon().body), placement)
    brush.holdBrush(SceneSettings.inkIcons.lineWidthShare)
    stopIcon = playInkIcon(brush, lines, finishIcon)
  }

  scheduleNextIcon()
  return () => {
    clearTimeout(timer)
    if (!stopIcon) return
    stopIcon()
    stopIcon = null
    brush.releaseBrush()
  }
}
