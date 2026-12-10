import { gsap } from 'gsap'
import { measureInkIconLineLength } from './InkIconLines'
import type { InkIconLine } from './InkIconLines'
import { findPointAlongPath } from './IntroStrokePath'
import type { IntroStrokeBrush } from './SceneAdapter'
import { SceneSettings } from './SceneSettings'

/** Shortest time for one line, so even a dot spans a few frames. */
const MIN_LINE_SECONDS = 0.06

/** One line's moves on `timeline`: lift, land on its start, rest, then follow it at a steady speed. */
const addLineMoves = (
  timeline: ReturnType<typeof gsap.timeline>,
  brush: IntroStrokeBrush,
  line: InkIconLine,
  pixelsPerSecond: number,
) => {
  const { liftPauseSeconds, landPauseSeconds } = SceneSettings.inkIcons
  const brushHead = { progress: 0 }
  timeline.call(() => {
    brush.liftBrush()
    brush.moveBrush(line[0]!)
  }, undefined, `+=${liftPauseSeconds}`)
  timeline.to(brushHead, {
    progress: 1,
    duration: Math.max(MIN_LINE_SECONDS, measureInkIconLineLength(line) / pixelsPerSecond),
    ease: 'none',
    onUpdate: () => brush.moveBrush(findPointAlongPath(line, brushHead.progress)),
  }, `+=${landPauseSeconds}`)
}

/**
 * Draws one ink icon with GSAP, the way the intro stroke moves the brush (IntroStrokePlayer.ts): along each line in
 * screen pixels at a steady speed, lifting between lines so they never join. Lifts at the end and calls `onDone`.
 * Returns a function that stops it early.
 */
export const playInkIcon = (brush: IntroStrokeBrush, lines: InkIconLine[], onDone: () => void) => {
  const shortSide = Math.min(window.innerWidth, window.innerHeight)
  const pixelsPerSecond = SceneSettings.inkIcons.drawSpeed * shortSide
  const timeline = gsap.timeline({
    onComplete: () => {
      brush.liftBrush()
      onDone()
    },
  })
  lines.forEach(line => addLineMoves(timeline, brush, line, pixelsPerSecond))
  return () => {
    timeline.kill()
    brush.liftBrush()
  }
}
