import { listenForBrushPointer } from './BrushPointer'
import type { BrushPoint, BrushTool } from './BrushPointer'
import { createInkIconRunner } from './InkIconRunner'
import type { InkIconStarter, SceneAdapter, SceneTuning } from './SceneAdapter'
import { SceneSettings } from './SceneSettings'
import { measureSceneViewport } from './SceneViewport'
import type { SceneViewport } from './SceneViewport'

export type SceneState = 'running' | 'still' | 'failed'

export type MotionQuery = Pick<MediaQueryList, 'matches' | 'addEventListener' | 'removeEventListener'>

/** Whether the tab is hidden, and its `visibilitychange` event. The real one is `document`. */
export type PageVisibility = Pick<Document, 'hidden' | 'addEventListener' | 'removeEventListener'>

export type SceneControllerOptions = {
  target: Window
  reducedMotionQuery: MotionQuery
  pageVisibility: PageVisibility
  loadScene: (viewport: SceneViewport) => Promise<SceneAdapter>
  /** Draws the ink icons while the moving scene runs. Left out, the scene draws none. */
  startInkIcons?: InkIconStarter
  onStateChange: (state: SceneState) => void
}

const readViewport = (target: Window) => measureSceneViewport({
  width: target.innerWidth,
  height: target.innerHeight,
  devicePixelRatio: target.devicePixelRatio,
})

/**
 * Runs the background scene: loads it, picks the moving scene or the still frame from the
 * visitor's motion setting, and follows that setting while the page is open. While the moving scene runs, its frame
 * loop sleeps when the paper is clean and the brush is idle, and while the tab is hidden, and the ink icons draw
 * themselves every few seconds (ADR-0005).
 */
export const createSceneController = ({
  target,
  reducedMotionQuery,
  pageVisibility,
  loadScene,
  startInkIcons,
  onStateChange,
}: SceneControllerOptions) => {
  let adapter: SceneAdapter | null = null
  let stopBrushPointer: (() => void) | null = null
  let isLoopAwake = false
  const inkIcons = createInkIconRunner(startInkIcons)
  let resizeTimer: ReturnType<typeof setTimeout> | undefined
  let disposed = false

  const sleepLoop = (scene: SceneAdapter) => {
    if (!isLoopAwake) return
    isLoopAwake = false
    scene.stopLoop()
  }

  /** Starts the frame loop unless it's already running or the tab is hidden. */
  const wakeLoop = (scene: SceneAdapter) => {
    if (isLoopAwake || pageVisibility.hidden) return
    isLoopAwake = true
    scene.startLoop(() => sleepLoop(scene))
  }

  /** Any brush or eraser move, the visitor's or an ink icon's, wakes the loop so the ink gets painted. */
  const wakeLoopOnMove = (scene: SceneAdapter, moveBrush: (point: BrushPoint) => void) => (point: BrushPoint) => {
    wakeLoop(scene)
    moveBrush(point)
  }

  /** The ink icons paint with their own brush, so the visitor's pointer keeps painting while one draws. */
  const runInkIcons = (scene: SceneAdapter) => inkIcons.run(scene, wakeLoopOnMove(scene, scene.moveInkIconBrush))

  /** The visitor's pointer paints with its brush, or wipes with the eraser while its right button is held. */
  const moveVisitorTool = (scene: SceneAdapter) => {
    const moveBrush = wakeLoopOnMove(scene, scene.moveBrush)
    const moveEraser = wakeLoopOnMove(scene, scene.moveEraser)
    return (point: BrushPoint, tool: BrushTool) => (tool === 'eraser' ? moveEraser : moveBrush)(point)
  }

  const liftVisitorTools = (scene: SceneAdapter) => () => {
    scene.liftBrush()
    scene.liftEraser()
  }

  const runMovingScene = (scene: SceneAdapter) => {
    stopBrushPointer = listenForBrushPointer(target, moveVisitorTool(scene), liftVisitorTools(scene))
    wakeLoop(scene)
    runInkIcons(scene)
    onStateChange('running')
  }

  /** The moving scene is running exactly while the brush pointer is being followed. */
  const isRunning = () => stopBrushPointer !== null

  const stopRunning = (scene: SceneAdapter) => {
    if (!stopBrushPointer) return
    inkIcons.stop()
    stopBrushPointer()
    stopBrushPointer = null
    sleepLoop(scene)
  }

  const showStillFrame = (scene: SceneAdapter) => {
    stopRunning(scene)
    scene.renderStillFrame()
    onStateChange('still')
  }

  const applyMotionPreference = () => {
    if (!adapter) return
    if (reducedMotionQuery.matches) showStillFrame(adapter)
    else if (!isRunning()) runMovingScene(adapter)
  }

  /** The loop draws the changed paper (waking for a frame if it slept); the still frame is drawn again. */
  const redrawScene = (scene: SceneAdapter) => {
    if (isRunning()) wakeLoop(scene)
    else scene.renderStillFrame()
  }

  const rebuildAtViewportSize = () => {
    if (!adapter) return
    // The resize clears the paper, and an icon's lines were laid out for the old size.
    const hadInkIcons = inkIcons.isRunning()
    inkIcons.stop()
    adapter.resize(readViewport(target))
    redrawScene(adapter)
    if (hadInkIcons) runInkIcons(adapter)
  }

  /** Runs a tuning change on the loaded scene, then redraws. */
  const tuneScene = (tuneAdapter: (scene: SceneAdapter) => void) => {
    if (!adapter) return
    tuneAdapter(adapter)
    redrawScene(adapter)
  }

  const tuning: SceneTuning = {
    applyTunedSettings: () => tuneScene(scene => scene.applyTunedSettings()),
    clearInk: () => tuneScene(scene => scene.clearInk()),
    useQualityTier: choice => tuneScene(scene => scene.useQualityTier(choice)),
    liftBrush: () => {
      if (adapter && isRunning()) liftVisitorTools(adapter)()
    },
  }

  /** The loop sleeps while the tab is hidden, and wakes when it shows again; it goes back to sleep if the paper is clean. */
  const followPageVisibility = () => {
    if (!adapter || !isRunning()) return
    if (pageVisibility.hidden) sleepLoop(adapter)
    else wakeLoop(adapter)
  }

  const onResize = () => {
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(rebuildAtViewportSize, SceneSettings.resizeDebounceMs)
  }

  const start = async () => {
    let loadedScene: SceneAdapter
    try {
      loadedScene = await loadScene(readViewport(target))
    }
    catch {
      if (!disposed) onStateChange('failed')
      return
    }
    if (disposed) {
      loadedScene.dispose()
      return
    }
    adapter = loadedScene
    reducedMotionQuery.addEventListener('change', applyMotionPreference)
    target.addEventListener('resize', onResize)
    pageVisibility.addEventListener('visibilitychange', followPageVisibility)
    applyMotionPreference()
  }

  const dispose = () => {
    disposed = true
    reducedMotionQuery.removeEventListener('change', applyMotionPreference)
    target.removeEventListener('resize', onResize)
    pageVisibility.removeEventListener('visibilitychange', followPageVisibility)
    clearTimeout(resizeTimer)
    if (!adapter) return
    stopRunning(adapter)
    adapter.dispose()
    adapter = null
  }

  return { start, dispose, tuning }
}
