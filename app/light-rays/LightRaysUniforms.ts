import type { LightRaysMotionState } from './LightRaysMotion'
import { smootherLightRaysStep } from './LightRaysMotion'
import type { LightRaysProgram } from './LightRaysProgram'
import type { LightRaysSettings } from './LightRaysSettings'

// Writes one frame's uniforms for the light rays, from Vue Bits' Light Rays (see LICENSE.md in this folder).

export interface LightRaysCanvasSize {
  width: number
  height: number
  ratio: number
}

// The origin's tilted direction, bent towards the eased aim by the mouse influence.
const readRaysDirection = (
  settings: LightRaysSettings,
  motionState: LightRaysMotionState,
  size: LightRaysCanvasSize,
  source: { x: number; y: number },
) => {
  const [originX, originY] = settings.origin.direction
  const cos = Math.cos(settings.tilt)
  const sin = Math.sin(settings.tilt)
  const tilted = { x: originX * cos - originY * sin, y: originX * sin + originY * cos }
  if (!settings.follow || settings.influence <= 0) return tilted
  const towardsAimX = motionState.aim.x * size.width - source.x
  const towardsAimY = motionState.aim.y * size.height - source.y
  const towardsAimLength = Math.hypot(towardsAimX, towardsAimY) || 1
  const bentX = tilted.x + (towardsAimX / towardsAimLength - tilted.x) * settings.influence
  const bentY = tilted.y + (towardsAimY / towardsAimLength - tilted.y) * settings.influence
  const bentLength = Math.hypot(bentX, bentY) || 1
  return { x: bentX / bentLength, y: bentY / bentLength }
}

export const writeLightRaysUniforms = (
  gl: WebGL2RenderingContext,
  { uniformLocations }: LightRaysProgram,
  settings: LightRaysSettings,
  motionState: LightRaysMotionState,
  size: LightRaysCanvasSize,
) => {
  const source = { x: settings.origin.anchor[0] * size.width, y: settings.origin.anchor[1] * size.height }
  const direction = readRaysDirection(settings, motionState, size, source)
  const easedOpening = 1 - Math.pow(1 - motionState.opening, 3)
  const { shade } = motionState
  const readUniformLocation = (uniformName: string) => uniformLocations[uniformName] ?? null

  gl.uniform2f(readUniformLocation('uResolution'), gl.canvas.width, gl.canvas.height)
  gl.uniform1f(readUniformLocation('uScale'), size.ratio)
  gl.uniform1f(readUniformLocation('uTime'), motionState.time)
  gl.uniform2f(readUniformLocation('uSource'), source.x, source.y)
  gl.uniform2f(readUniformLocation('uAim'), direction.x, direction.y)
  gl.uniform1f(readUniformLocation('uReach'), Math.max(size.width, size.height))
  gl.uniform3f(readUniformLocation('uColor'), settings.color[0] ?? 1, settings.color[1] ?? 1, settings.color[2] ?? 1)
  gl.uniform1f(readUniformLocation('uSpread'), settings.spread)
  gl.uniform1f(readUniformLocation('uLength'), settings.length)
  gl.uniform1f(readUniformLocation('uFade'), settings.fade)
  gl.uniform1f(readUniformLocation('uSaturation'), settings.saturation)
  gl.uniform1f(readUniformLocation('uPulsating'), settings.pulsating ? 1 : 0)
  gl.uniform1f(readUniformLocation('uNoise'), settings.noise)
  gl.uniform1f(readUniformLocation('uDistortion'), settings.distortion)
  gl.uniform1f(readUniformLocation('uDensity'), settings.density)
  gl.uniform1f(readUniformLocation('uSharpness'), settings.sharpness)
  gl.uniform1f(readUniformLocation('uGlow'), settings.glow)
  gl.uniform1f(readUniformLocation('uHaze'), settings.haze)
  gl.uniform1f(readUniformLocation('uAtmosphere'), settings.atmosphere)
  gl.uniform1f(readUniformLocation('uIntensity'), settings.intensity)
  gl.uniform4f(readUniformLocation('uShadow'), shade.x * size.width, shade.y * size.height, shade.presence, 16)
  gl.uniform4fv(readUniformLocation('uPulses'), motionState.pulseData)
  gl.uniform2f(readUniformLocation('uIntro'), easedOpening * 2.6, smootherLightRaysStep(motionState.opening / 0.5))
  gl.uniform1f(readUniformLocation('uLight'), settings.light ? 1 : 0)
  gl.uniform1f(readUniformLocation('uOpacity'), settings.opacity)
}
