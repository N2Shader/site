// The light rays' props and the clamped settings the renderer reads each frame, from Vue Bits' Light Rays (see
// LICENSE.md in this folder).

export type LightRaysOrigin =
  | 'top-center'
  | 'top-left'
  | 'top-right'
  | 'right'
  | 'left'
  | 'bottom-center'
  | 'bottom-right'
  | 'bottom-left'

export interface LightRaysProps {
  raysOrigin?: LightRaysOrigin
  raysColor?: string
  raysSpeed?: number
  lightSpread?: number
  rayLength?: number
  rayDensity?: number
  tilt?: number
  raySharpness?: number
  glow?: number
  haze?: number
  atmosphere?: number
  intensity?: number
  pulsating?: boolean
  fadeDistance?: number
  saturation?: number
  followMouse?: boolean
  mouseInfluence?: number
  cursorShadow?: boolean
  clickPulse?: boolean
  noiseAmount?: number
  distortion?: number
  intro?: boolean
  lightMode?: boolean
  opacity?: number
  maxDevicePixelRatio?: number
}

export interface LightRaysOriginPlacement {
  anchor: [number, number]
  direction: [number, number]
}

export interface LightRaysSettings {
  origin: LightRaysOriginPlacement
  color: number[]
  speed: number
  spread: number
  length: number
  density: number
  tilt: number
  sharpness: number
  glow: number
  haze: number
  atmosphere: number
  intensity: number
  pulsating: boolean
  fade: number
  saturation: number
  follow: boolean
  influence: number
  cursorShadow: boolean
  clickPulse: boolean
  noise: number
  distortion: number
  intro: boolean
  light: boolean
  opacity: number
  maxRatio: number
}

// Where each origin sits, as a fraction of the canvas (just outside its edge), and the way its rays point.
const LIGHT_RAYS_ORIGIN_PLACEMENTS: Record<LightRaysOrigin, LightRaysOriginPlacement> = {
  'top-left': { anchor: [0, -0.2], direction: [0, 1] },
  'top-center': { anchor: [0.5, -0.2], direction: [0, 1] },
  'top-right': { anchor: [1, -0.2], direction: [0, 1] },
  left: { anchor: [-0.2, 0.5], direction: [1, 0] },
  right: { anchor: [1.2, 0.5], direction: [-1, 0] },
  'bottom-left': { anchor: [0, 1.2], direction: [0, -1] },
  'bottom-center': { anchor: [0.5, 1.2], direction: [0, -1] },
  'bottom-right': { anchor: [1, 1.2], direction: [0, -1] },
}

export const clampLightRaysValue = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

// A `#rgb`, `#rrggbb` or `rgb()` colour as 0–1 channels, or null when it's none of those.
const parseLightRaysColour = (value: string): number[] | null => {
  const text = String(value || '').trim()
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text)?.[1]
  if (hex) {
    const fullHex = hex.length === 3 ? hex.replace(/./g, (digit) => digit + digit) : hex
    return [0, 2, 4].map((index) => parseInt(fullHex.slice(index, index + 2), 16) / 255)
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(text)
  if (rgb) return [rgb[1], rgb[2], rgb[3]].map((channel) => clampLightRaysValue(parseFloat(channel ?? '0') / 255, 0, 1))
  return null
}

export const LIGHT_RAYS_DEFAULT_PROPS = {
  raysOrigin: 'top-center',
  raysColor: '#ffffff',
  raysSpeed: 1,
  lightSpread: 0.5,
  rayLength: 3,
  rayDensity: 1,
  tilt: 0,
  raySharpness: 0.35,
  glow: 0.6,
  haze: 0.25,
  atmosphere: 1,
  intensity: 1,
  pulsating: false,
  fadeDistance: 1,
  saturation: 1,
  followMouse: true,
  mouseInfluence: 0.1,
  cursorShadow: true,
  clickPulse: true,
  noiseAmount: 0,
  distortion: 0,
  intro: true,
  lightMode: false,
  opacity: 1,
  maxDevicePixelRatio: 2,
} as const satisfies Required<LightRaysProps>

export const buildLightRaysSettings = (props: Required<LightRaysProps>): LightRaysSettings => ({
  origin: LIGHT_RAYS_ORIGIN_PLACEMENTS[props.raysOrigin] ?? LIGHT_RAYS_ORIGIN_PLACEMENTS['top-center'],
  color: parseLightRaysColour(props.raysColor) ?? [1, 1, 1],
  speed: Math.max(0, props.raysSpeed),
  spread: Math.max(0.001, props.lightSpread),
  length: Math.max(0.01, props.rayLength),
  density: clampLightRaysValue(props.rayDensity, 0.1, 6),
  tilt: (clampLightRaysValue(props.tilt, -90, 90) * Math.PI) / 180,
  sharpness: clampLightRaysValue(props.raySharpness, 0, 1),
  glow: Math.max(0, props.glow),
  haze: clampLightRaysValue(props.haze, 0, 1),
  atmosphere: clampLightRaysValue(props.atmosphere, 0, 1),
  intensity: Math.max(0, props.intensity),
  pulsating: props.pulsating,
  fade: Math.max(0.01, props.fadeDistance),
  saturation: Math.max(0, props.saturation),
  follow: props.followMouse,
  influence: clampLightRaysValue(props.mouseInfluence, 0, 1),
  cursorShadow: props.cursorShadow,
  clickPulse: props.clickPulse,
  noise: clampLightRaysValue(props.noiseAmount, 0, 1),
  distortion: props.distortion,
  intro: props.intro,
  light: props.lightMode,
  opacity: clampLightRaysValue(props.opacity, 0, 1),
  maxRatio: clampLightRaysValue(props.maxDevicePixelRatio, 0.5, 3),
})
