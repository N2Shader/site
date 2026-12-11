import { Texture, Vector2 } from 'three/webgpu'
import { screenUV, texture, uniform } from 'three/tsl'
import { createSettingsUniforms } from './SettingsUniforms'

/** One brush's line and state for this frame, in CSS pixels. Active is 1 while it lays ink, 0 at rest. */
const createBrushUniforms = () => ({
  from: uniform(new Vector2()),
  to: uniform(new Vector2()),
  velocity: uniform(new Vector2()),
  /** Share of the brush size this frame's line is drawn at (thinner when fast). */
  width: uniform(1),
  active: uniform(0),
  load: uniform(1),
})

export type BrushUniforms = ReturnType<typeof createBrushUniforms>

/** The eraser's line for this frame, in CSS pixels. Active is 1 while it wipes, 0 at rest. */
const createEraserUniforms = () => ({
  from: uniform(new Vector2()),
  to: uniform(new Vector2()),
  active: uniform(0),
})

export type EraserUniforms = ReturnType<typeof createEraserUniforms>

/**
 * Inputs shared by every pass. Grids are read through one texture node each; the simulation points that node at the
 * current read target before each pass, so the ping-pong swap reaches every shader that samples it.
 *
 * Grid channels:
 * - paper: R height, G permeability, B mottle.
 * - state: R water, G floating ink, B deposited ink before its fade, A seconds since ink last settled here (its age).
 *   The fade is worked out from the age (`fadeDeposit`), not stored, so it doesn't round away in the half float.
 * - velocity: RG water velocity in CSS pixels per second.
 * - curl, divergence, pressure: R.
 */
export const createInkUniforms = () => ({
  /** Viewport size in CSS pixels. */
  viewportSize: uniform(new Vector2(1, 1)),
  /** Size in CSS pixels of one flow cell and one ink cell. */
  flowCell: uniform(new Vector2(2, 2)),
  inkCell: uniform(new Vector2(1, 1)),
  /** Size of one paper texel in UV units, for its height gradient. */
  paperTexel: uniform(new Vector2(1, 1)),
  frameSeconds: uniform(1 / 60),
  /** Seconds dried ink ages this frame, in whole age ticks (`InkAgeClock`), often 0 on fast screens. */
  agingSeconds: uniform(0),
  /** Oldest age a cell keeps (`measureInkAgeCapSeconds`), so the age stays exact in the half float. */
  ageCapSeconds: uniform(31),
  /** Share of velocity kept this frame after friction. */
  frictionKeep: uniform(1),

  /** The full brush size; the bristle noise is scaled by it, so the texture doesn't change as the line thins. */
  brushRadius: uniform(10),
  /** The two brushes that can paint in the same frame: the visitor's pointer and the ink icons'. */
  visitorBrush: createBrushUniforms(),
  inkIconBrush: createBrushUniforms(),
  /** The visitor's pointer while its right button is held: wipes water and ink back to clean paper. */
  eraser: createEraserUniforms(),

  /** The brush, flow, ink and look numbers from `SceneSettings`, as uniforms the dev tuning panel can change live. */
  settings: createSettingsUniforms(),

  paper: texture(new Texture()),
  state: texture(new Texture()),
  velocity: texture(new Texture()),
  curl: texture(new Texture()),
  divergence: texture(new Texture()),
  pressure: texture(new Texture()),
})

export type InkUniforms = ReturnType<typeof createInkUniforms>

/** This fragment's position in CSS pixels. Every pass covers the whole viewport, so it holds for any grid size. */
export const fragmentPixel = (uniforms: InkUniforms) => screenUV.mul(uniforms.viewportSize)
