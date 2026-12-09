import { MAX_LIGHT_RAYS_PULSES } from './LightRaysShaders'
import { clampLightRaysValue, type LightRaysSettings } from './LightRaysSettings'

// What moves the light rays between frames, from Vue Bits' Light Rays (see LICENSE.md in this folder): the clock, the
// intro's opening, the aim that eases towards the pointer, the cursor's shadow and the click pulses. Held still (under
// reduced motion, a change from Vue Bits, which only slows the clock, or while paused) the clock stops, the aim eases
// back to the centre and there's no shadow or pulse, so the rays settle and stay put.

export interface LightRaysMotionState {
  pointer: { x: number; y: number; inside: boolean; seen: boolean }
  aim: { x: number; y: number }
  shade: { x: number; y: number; presence: number }
  pulseAges: number[]
  pulseData: Float32Array
  time: number
  opening: number
}

const PULSE_LIFETIME_SECONDS = 2

export const createLightRaysMotionState = (opening: number): LightRaysMotionState => ({
  pointer: { x: 0.5, y: 0.5, inside: false, seen: false },
  aim: { x: 0.5, y: 0.5 },
  shade: { x: 0.5, y: 0.5, presence: 0 },
  pulseAges: [],
  pulseData: new Float32Array(MAX_LIGHT_RAYS_PULSES * 4),
  time: 0,
  opening,
})

export const smootherLightRaysStep = (progress: number) => {
  const x = clampLightRaysValue(progress, 0, 1)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

export const addLightRaysPulse = (state: LightRaysMotionState) => {
  state.pulseAges.push(0)
  if (state.pulseAges.length > MAX_LIGHT_RAYS_PULSES) state.pulseAges.shift()
}

// Ages the pulses, drops the finished ones and packs the rest as the shader's `uPulses` (depth, width, strength).
const stepLightRaysPulses = (state: LightRaysMotionState, deltaSeconds: number) => {
  state.pulseAges = state.pulseAges.map((age) => age + deltaSeconds).filter((age) => age < PULSE_LIFETIME_SECONDS)
  state.pulseData.fill(0)
  state.pulseAges.forEach((age, index) => {
    state.pulseData[index * 4] = 0.05 + age * 1.05
    state.pulseData[index * 4 + 1] = 0.14 + age * 0.14
    state.pulseData[index * 4 + 2] = 0.9 * smootherLightRaysStep(age / 0.15) * (1 - smootherLightRaysStep(age / 2))
  })
}

const readAimTarget = (state: LightRaysMotionState, settings: LightRaysSettings, isHeldStill: boolean) => {
  const isFollowing = settings.follow && state.pointer.seen && !isHeldStill
  return { x: isFollowing ? state.pointer.x : 0.5, y: isFollowing ? state.pointer.y : 0.5 }
}

// Moves everything on by one frame. Returns whether something is still easing towards where it's heading.
export const stepLightRaysMotion = (
  state: LightRaysMotionState,
  settings: LightRaysSettings,
  deltaSeconds: number,
  isHeldStill: boolean,
) => {
  if (!isHeldStill) state.time += deltaSeconds * settings.speed
  if (state.opening < 1) state.opening = Math.min(1, state.opening + deltaSeconds / 1.8)

  const aimTarget = readAimTarget(state, settings, isHeldStill)
  const steer = 1 - Math.exp(-deltaSeconds / 0.2)
  state.aim.x += (aimTarget.x - state.aim.x) * steer
  state.aim.y += (aimTarget.y - state.aim.y) * steer

  const { pointer, shade } = state
  const glide = 1 - Math.exp(-deltaSeconds / 0.08)
  shade.x += (pointer.x - shade.x) * glide
  shade.y += (pointer.y - shade.y) * glide
  const isShading = pointer.inside && settings.cursorShadow && !isHeldStill
  const shadeTarget = isShading ? 1 : 0
  shade.presence += (shadeTarget - shade.presence) * (1 - Math.exp(-deltaSeconds / (isShading ? 0.25 : 0.5)))

  stepLightRaysPulses(state, deltaSeconds)

  return (
    Math.abs(state.aim.x - aimTarget.x) > 1e-4 ||
    Math.abs(state.aim.y - aimTarget.y) > 1e-4 ||
    (shade.presence > 1e-3 && Math.abs(shade.x - pointer.x) + Math.abs(shade.y - pointer.y) > 1e-4) ||
    Math.abs(shadeTarget - shade.presence) > 1e-3 ||
    state.pulseAges.length > 0
  )
}
