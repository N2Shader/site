import type { BrushPoint } from './BrushPointer'
import type { InkIconBrush, InkIconStarter, SceneAdapter } from './SceneAdapter'

type InkIconRunOptions = {
  /** The brush move that also wakes the frame loop. */
  moveBrush: (point: BrushPoint) => void
  /** Runs when an icon takes the brush (the controller ends the intro stroke). */
  onHold: () => void
}

/**
 * The scene controller's side of the ink icons: starts and stops them on a scene, and knows when one holds the brush,
 * so the controller can keep the visitor's pointer off it until the icon is done.
 */
export const createInkIconRunner = (startInkIcons: InkIconStarter | undefined) => {
  let stopInkIcons: (() => void) | null = null
  let isBrushHeld = false

  const createInkIconBrush = (scene: SceneAdapter, { moveBrush, onHold }: InkIconRunOptions): InkIconBrush => ({
    moveBrush,
    liftBrush: scene.liftBrush,
    holdBrush: (lineWidthShare) => {
      onHold()
      isBrushHeld = true
      scene.liftBrush()
      scene.useSteadyBrushWidth(lineWidthShare)
    },
    releaseBrush: () => {
      isBrushHeld = false
      scene.liftBrush()
      scene.useSteadyBrushWidth(null)
    },
  })

  return {
    run: (scene: SceneAdapter, options: InkIconRunOptions) => {
      stopInkIcons = startInkIcons?.(createInkIconBrush(scene, options)) ?? null
    },
    /** Stops the icons, giving the brush back if one was drawing. */
    stop: () => {
      stopInkIcons?.()
      stopInkIcons = null
    },
    isRunning: () => stopInkIcons !== null,
    isBrushHeld: () => isBrushHeld,
  }
}
