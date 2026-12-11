import type { BrushPoint } from './BrushPointer'
import type { QualityTierChoice } from './QualityTier'
import type { SceneViewport } from './SceneViewport'

/** The rendering side of the background scene. The real one wraps three.js; tests use a fake. */
export type SceneAdapter = {
  /** Rebuilds the grid for the new size and clears the paper of ink. */
  resize: (viewport: SceneViewport) => void
  /** Clears to clean paper and draws one frame (the still frame). */
  renderStillFrame: () => void
  /** Runs the frame loop. `onPaperClean` fires on each frame that finds the paper clean with the brush laying nothing. */
  startLoop: (onPaperClean: () => void) => void
  stopLoop: () => void
  /** Moves the visitor's brush. */
  moveBrush: (point: BrushPoint) => void
  /** Ends the visitor's current stroke, so the next move starts a new one. */
  liftBrush: () => void
  /** The ink icons' own brush, at a steady line width; it paints alongside the visitor's. */
  moveInkIconBrush: (point: BrushPoint) => void
  liftInkIconBrush: () => void
  /** The visitor's eraser (right button held): wipes water and ink back to clean paper along its moves. */
  moveEraser: (point: BrushPoint) => void
  liftEraser: () => void
  /** Dev tuning panel (ticket 17): picks up retuned `SceneSettings`, keeping the ink. */
  applyTunedSettings: () => void
  /** Dev tuning panel: wipes all water and ink, leaving clean paper. */
  clearInk: () => void
  /** Dev tuning panel: rebuilds the grids at a forced quality tier, on clean paper. */
  useQualityTier: (choice: QualityTierChoice) => void
  dispose: () => void
}

/** What the dev tuning panel (ticket 17) can do to the running scene. Each wakes the loop to show the change. */
export type SceneTuning = {
  applyTunedSettings: () => void
  clearInk: () => void
  useQualityTier: (choice: QualityTierChoice) => void
  /** Ends the visitor's stroke when the pointer enters the panel, so it doesn't join across it. */
  liftBrush: () => void
}

/** The brush as the ink icons use it: their own, so the visitor's pointer keeps painting while an icon draws. */
export type InkIconBrush = Pick<SceneAdapter, 'moveBrush' | 'liftBrush'>

/** Starts drawing an ink icon every few seconds on `brush`, and returns a function that stops them. */
export type InkIconStarter = (brush: InkIconBrush) => () => void
