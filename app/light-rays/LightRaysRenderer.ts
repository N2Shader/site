import { createLightRaysMotionState, stepLightRaysMotion } from './LightRaysMotion'
import { listenForLightRaysPointer } from './LightRaysPointer'
import { linkLightRaysProgram } from './LightRaysProgram'
import { clampLightRaysValue, type LightRaysSettings } from './LightRaysSettings'
import { writeLightRaysUniforms, type LightRaysCanvasSize } from './LightRaysUniforms'

// The light rays' WebGL2 loop, from Vue Bits' Light Rays (see LICENSE.md in this folder). It draws a frame only while
// something moves, and sleeps while the canvas is off screen or the tab is hidden. Under reduced motion, or while the
// visitor has paused them (the page's pause button, WCAG 2.2.2), the rays hold still (LightRaysMotion), so it settles
// and sleeps.

// The most canvas pixels drawn per frame; a bigger screen draws at a lower pixel ratio.
const PIXEL_BUDGET = 2.4e6

export interface LightRaysRendererOptions {
  container: HTMLElement
  canvas: HTMLCanvasElement
  readSettings: () => LightRaysSettings
  playsIntro: boolean
  // Whether the visitor has paused the rays; read every frame, so call `wake` after it changes.
  readIsPaused: () => boolean
  onContextRestored: () => void
}

export interface LightRaysRenderer {
  wake: () => void
  stop: () => void
}

// The pixel ratio: lower for sparse, soft rays (they don't need the detail) and for big screens (the pixel budget).
const readCanvasPixelRatio = (settings: LightRaysSettings, cssWidth: number, cssHeight: number) => {
  const detail = settings.density * (0.35 + 0.65 * settings.sharpness)
  const sampling = Math.max(clampLightRaysValue(0.35 + 0.3 * detail, 0.5, 2), settings.noise > 0 ? 1 : 0)
  return Math.min(
    window.devicePixelRatio || 1,
    settings.maxRatio,
    sampling,
    Math.sqrt(PIXEL_BUDGET / (cssWidth * cssHeight)),
  )
}

const fitCanvasToContainer = (options: LightRaysRendererOptions, size: LightRaysCanvasSize) => {
  const { container, canvas, readSettings } = options
  const rect = container.getBoundingClientRect()
  const cssWidth = Math.max(1, rect.width)
  const cssHeight = Math.max(1, rect.height)
  const pixelRatio = readCanvasPixelRatio(readSettings(), cssWidth, cssHeight)
  const width = Math.max(1, Math.round(cssWidth * pixelRatio))
  const height = Math.max(1, Math.round(cssHeight * pixelRatio))
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  Object.assign(size, { width: cssWidth, height: cssHeight, ratio: width / cssWidth })
}

const createLightRaysContext = (canvas: HTMLCanvasElement) =>
  canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  })

export const startLightRaysRenderer = (options: LightRaysRendererOptions): LightRaysRenderer | null => {
  const { container, canvas, readSettings } = options
  const gl = createLightRaysContext(canvas)
  const lightRaysProgram = gl ? linkLightRaysProgram(gl) : null
  if (!gl || !lightRaysProgram) return null

  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const readIsHeldStill = () => isReducedMotion || options.readIsPaused()
  const vertexArray = gl.createVertexArray()
  const size: LightRaysCanvasSize = { width: 1, height: 1, ratio: 1 }
  const motionState = createLightRaysMotionState(readSettings().intro && options.playsIntro && !isReducedMotion ? 0 : 1)
  let frameRequest = 0
  let lastFrameTime = 0
  let isOnScreen = true
  let isPageVisible = document.visibilityState !== 'hidden'
  let isContextLost = false
  let isResizePending = false

  const drawFrame = (now: number) => {
    frameRequest = 0
    if (isResizePending) {
      isResizePending = false
      fitCanvasToContainer(options, size)
    }
    if (isContextLost) return
    const settings = readSettings()
    const deltaSeconds = clampLightRaysValue((now - lastFrameTime) / 1000 || 0, 0, 0.05)
    lastFrameTime = Math.max(lastFrameTime, now)
    const isHeldStill = readIsHeldStill()
    const isSettling = stepLightRaysMotion(motionState, settings, deltaSeconds, isHeldStill)

    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(lightRaysProgram.program)
    gl.bindVertexArray(vertexArray)
    writeLightRaysUniforms(gl, lightRaysProgram, settings, motionState, size)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    const isRaysMoving = settings.speed > 0 && !isHeldStill
    const isBusy = isRaysMoving || motionState.opening < 1 || isSettling
    if (isBusy && isOnScreen && isPageVisible) frameRequest = requestAnimationFrame(drawFrame)
  }

  const wake = () => {
    if (frameRequest || isContextLost || !isOnScreen || !isPageVisible) return
    lastFrameTime = performance.now()
    frameRequest = requestAnimationFrame(drawFrame)
  }
  const resizeAndWake = () => {
    isResizePending = true
    wake()
  }

  const removePointerListeners = listenForLightRaysPointer({
    container,
    motionState,
    readSettings,
    readIsHeldStill,
    onPointerChange: wake,
  })

  const onContextLost = (event: Event) => {
    event.preventDefault()
    isContextLost = true
    cancelAnimationFrame(frameRequest)
    frameRequest = 0
  }
  canvas.addEventListener('webglcontextlost', onContextLost)
  canvas.addEventListener('webglcontextrestored', options.onContextRestored)

  const resizeObserver = new ResizeObserver(resizeAndWake)
  resizeObserver.observe(container)
  const intersectionObserver = new IntersectionObserver((entries) => {
    isOnScreen = entries.some((entry) => entry.isIntersecting)
    wake()
  })
  intersectionObserver.observe(container)
  const onVisibilityChange = () => {
    isPageVisible = document.visibilityState !== 'hidden'
    wake()
  }
  document.addEventListener('visibilitychange', onVisibilityChange)

  resizeAndWake()

  const stop = () => {
    cancelAnimationFrame(frameRequest)
    removePointerListeners()
    resizeObserver.disconnect()
    intersectionObserver.disconnect()
    document.removeEventListener('visibilitychange', onVisibilityChange)
    canvas.removeEventListener('webglcontextlost', onContextLost)
    canvas.removeEventListener('webglcontextrestored', options.onContextRestored)
    if (!gl.isContextLost()) {
      gl.deleteVertexArray(vertexArray)
      gl.deleteProgram(lightRaysProgram.program)
    }
  }

  return { wake: resizeAndWake, stop }
}
