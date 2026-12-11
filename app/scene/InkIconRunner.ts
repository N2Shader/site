import type { BrushPoint } from './BrushPointer'
import type { InkIconStarter, SceneAdapter } from './SceneAdapter'

/**
 * The scene controller's side of the ink icons: starts and stops them on a scene's own ink icon brush, so the
 * visitor's pointer keeps painting with its brush while an icon draws.
 */
export const createInkIconRunner = (startInkIcons: InkIconStarter | undefined) => {
  let stopInkIcons: (() => void) | null = null

  return {
    /** `moveBrush` is the ink icon brush's move that also wakes the frame loop. */
    run: (scene: SceneAdapter, moveBrush: (point: BrushPoint) => void) => {
      stopInkIcons = startInkIcons?.({ moveBrush, liftBrush: scene.liftInkIconBrush }) ?? null
    },
    /** Stops the icons, lifting the brush if one was drawing. */
    stop: () => {
      stopInkIcons?.()
      stopInkIcons = null
    },
    isRunning: () => stopInkIcons !== null,
  }
}
