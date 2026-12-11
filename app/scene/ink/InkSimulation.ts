import type { RenderTarget, WebGPURenderer } from 'three/webgpu'
import type { BrushDab } from '../BrushStroke'
import { createInkAgeClock, measureInkAgeCapSeconds } from '../InkAgeClock'
import type { QualityTier } from '../QualityTier'
import { SceneSettings } from '../SceneSettings'
import type { SceneViewport } from '../SceneViewport'
import type { SimulationGrid } from '../SimulationGrid'
import { measureBrushRadius } from '../SimulationGrid'
import { createDrawNode } from './DrawPass'
import { createAdvectVelocityNode, createCurlNode, createDivergenceNode, createPressureNode, createProjectNode } from './FlowPasses'
import { createCarryNode, createSettleNode, createSpreadNode } from './InkPasses'
import { createFullScreenPass, createGridTarget, createPingPongTarget } from './InkTargets'
import type { FullScreenPass, PingPongTarget } from './InkTargets'
import { createInkUniforms } from './InkUniforms'
import type { BrushUniforms, EraserUniforms, InkUniforms } from './InkUniforms'
import { createPaperNode } from './PaperPass'
import { syncSettingsUniforms } from './SettingsUniforms'

/** Every grid for one paper. Fresh paper (on resize) gets new grids at the new size. */
const createPaperTargets = (grid: SimulationGrid) => ({
  paper: createGridTarget(grid.paper),
  state: createPingPongTarget(grid.ink),
  velocity: createPingPongTarget(grid.flow),
  pressure: createPingPongTarget(grid.flow),
  curl: createGridTarget(grid.flow),
  divergence: createGridTarget(grid.flow),
})

type PaperTargets = ReturnType<typeof createPaperTargets>

const disposePaperTargets = (targets: PaperTargets) => {
  targets.paper.dispose()
  targets.state.dispose()
  targets.velocity.dispose()
  targets.pressure.dispose()
  targets.curl.dispose()
  targets.divergence.dispose()
}

/** Points every shader's grid inputs at the grids to read from this pass. */
const bindReadTargets = (uniforms: InkUniforms, targets: PaperTargets) => {
  uniforms.paper.value = targets.paper.texture
  uniforms.state.value = targets.state.read.texture
  uniforms.velocity.value = targets.velocity.read.texture
  uniforms.pressure.value = targets.pressure.read.texture
  uniforms.curl.value = targets.curl.texture
  uniforms.divergence.value = targets.divergence.texture
}

const setPaperSize = (uniforms: InkUniforms, viewport: SceneViewport, grid: SimulationGrid) => {
  uniforms.viewportSize.value.set(viewport.width, viewport.height)
  uniforms.flowCell.value.set(viewport.width / grid.flow.width, viewport.height / grid.flow.height)
  uniforms.inkCell.value.set(viewport.width / grid.ink.width, viewport.height / grid.ink.height)
  uniforms.paperTexel.value.set(1 / grid.paper.width, 1 / grid.paper.height)
  uniforms.brushRadius.value = grid.brushRadius
}

/**
 * What each brush laid this frame: the visitor's pointer and the ink icons' brush paint at the same time. `eraser` is
 * the line the visitor's pointer wiped instead, while its right button is held.
 */
export type FrameDabs = { visitor: BrushDab | null, inkIcon: BrushDab | null, eraser: BrushDab | null }

const setBrushDab = (brush: BrushUniforms, dab: BrushDab | null) => {
  brush.active.value = dab ? 1 : 0
  if (!dab) return
  brush.width.value = dab.width
  brush.from.value.set(dab.from.x, dab.from.y)
  brush.to.value.set(dab.to.x, dab.to.y)
  brush.velocity.value.set(dab.velocity.x, dab.velocity.y).multiplyScalar(SceneSettings.brush.velocityShare)
  brush.load.value = dab.load
}

/** Only the eraser's line counts; it wipes at one size whatever the speed. */
const setEraserDab = (eraser: EraserUniforms, dab: BrushDab | null) => {
  eraser.active.value = dab ? 1 : 0
  if (!dab) return
  eraser.from.value.set(dab.from.x, dab.from.y)
  eraser.to.value.set(dab.to.x, dab.to.y)
}

const setFrame = (uniforms: InkUniforms, frameSeconds: number, dabs: FrameDabs) => {
  uniforms.frameSeconds.value = frameSeconds
  uniforms.frictionKeep.value = Math.exp(-SceneSettings.flow.frictionPerSecond * SceneSettings.ink.dryingSpeed * frameSeconds)
  setBrushDab(uniforms.visitorBrush, dabs.visitor)
  setBrushDab(uniforms.inkIconBrush, dabs.inkIcon)
  setEraserDab(uniforms.eraser, dabs.eraser)
}

const createSimulationPasses = (uniforms: InkUniforms) => ({
  paper: createFullScreenPass(createPaperNode(uniforms)),
  curl: createFullScreenPass(createCurlNode(uniforms)),
  advectVelocity: createFullScreenPass(createAdvectVelocityNode(uniforms)),
  divergence: createFullScreenPass(createDivergenceNode(uniforms)),
  pressure: createFullScreenPass(createPressureNode(uniforms)),
  project: createFullScreenPass(createProjectNode(uniforms)),
  carry: createFullScreenPass(createCarryNode(uniforms)),
  spread: createFullScreenPass(createSpreadNode(uniforms)),
  settle: createFullScreenPass(createSettleNode(uniforms)),
  draw: createFullScreenPass(createDrawNode(uniforms)),
})

/**
 * The black-ink painting simulation (ADR-0008): water flow, then carry, spread and settle the ink, then draw. Every
 * step is a full-screen pass into ping-pong render targets, so it runs on WebGPU and on the WebGL2 fallback. The quality
 * tier sets how many pressure and spread iterations run per frame.
 */
export const createInkSimulation = (
  renderer: WebGPURenderer,
  viewport: SceneViewport,
  grid: SimulationGrid,
  qualityTier: QualityTier,
) => {
  const uniforms = createInkUniforms()
  const ageClock = createInkAgeClock()
  const passes = createSimulationPasses(uniforms)
  let targets = createPaperTargets(grid)
  let paperViewport = viewport
  let paperTier = qualityTier

  const renderPass = (pass: FullScreenPass, target: RenderTarget | null) => {
    bindReadTargets(uniforms, targets)
    pass.renderInto(renderer, target)
  }

  const renderPingPong = (pass: FullScreenPass, target: PingPongTarget, iterations = 1) => {
    for (let iteration = 0; iteration < iterations; iteration += 1) {
      renderPass(pass, target.write)
      target.swap()
    }
  }

  const clearTargets = (toClear: RenderTarget[]) => {
    renderer.setClearColor(0x000000, 0)
    for (const target of toClear) {
      renderer.setRenderTarget(target)
      renderer.clear()
    }
  }

  /** Wipes all water and ink, leaving clean paper. */
  const clearInk = () => {
    const { state, velocity, pressure, curl, divergence } = targets
    clearTargets([state.read, state.write, velocity.read, velocity.write, pressure.read, pressure.write, curl, divergence])
  }

  /** Makes the paper for the current grids and clears them of ink. */
  const preparePaper = (nextViewport: SceneViewport, nextGrid: SimulationGrid) => {
    paperViewport = nextViewport
    setPaperSize(uniforms, nextViewport, nextGrid)
    clearInk()
    renderPass(passes.paper, targets.paper)
  }

  /** Fresh paper: new paper at the grid's size, with no ink on it, run at `nextTier`'s iterations. */
  const startFreshPaper = (nextViewport: SceneViewport, nextGrid: SimulationGrid, nextTier: QualityTier) => {
    disposePaperTargets(targets)
    targets = createPaperTargets(nextGrid)
    paperTier = nextTier
    preparePaper(nextViewport, nextGrid)
  }

  /** Picks up retuned `SceneSettings` (the dev tuning panel) in the running shaders, keeping the ink on the paper. */
  const applyTunedSettings = () => {
    syncSettingsUniforms(uniforms.settings)
    uniforms.brushRadius.value = measureBrushRadius(paperViewport)
  }

  const flowWater = () => {
    renderPass(passes.curl, targets.curl)
    renderPingPong(passes.advectVelocity, targets.velocity)
    renderPass(passes.divergence, targets.divergence)
    renderPingPong(passes.pressure, targets.pressure, paperTier.pressureIterations)
    renderPingPong(passes.project, targets.velocity)
  }

  /** Advances the simulation by one frame, with what each brush laid in it. */
  const step = (frameSeconds: number, dabs: FrameDabs) => {
    setFrame(uniforms, frameSeconds, dabs)
    uniforms.agingSeconds.value = ageClock.advanceFrame(frameSeconds)
    uniforms.ageCapSeconds.value = measureInkAgeCapSeconds()
    flowWater()
    renderPingPong(passes.carry, targets.state)
    renderPingPong(passes.spread, targets.state, paperTier.spreadIterations)
    renderPingPong(passes.settle, targets.state)
  }

  preparePaper(viewport, grid)

  return {
    startFreshPaper,
    clearInk,
    applyTunedSettings,
    step,
    /** Draws the paper and its ink onto the canvas. */
    draw: () => renderPass(passes.draw, null),
    dispose: () => {
      disposePaperTargets(targets)
      Object.values(passes).forEach(pass => pass.dispose())
    },
  }
}

export type InkSimulation = ReturnType<typeof createInkSimulation>
