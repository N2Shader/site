import { addLightRaysPulse, type LightRaysMotionState } from './LightRaysMotion'
import type { LightRaysSettings } from './LightRaysSettings'

// Tracks the pointer for the light rays, from Vue Bits' Light Rays (see LICENSE.md in this folder): its spot as a
// fraction of the container, whether it's over it, and a pulse on each press. The listeners sit on the window, so the
// rays follow the pointer while it's over the form. Returns a function that removes them.

interface LightRaysPointerOptions {
  container: HTMLElement
  motionState: LightRaysMotionState
  readSettings: () => LightRaysSettings
  // Reduced motion or paused: no click pulses then.
  readIsHeldStill: () => boolean
  onPointerChange: () => void
}

const locatePointerInContainer = (container: HTMLElement, event: PointerEvent) => {
  const rect = container.getBoundingClientRect()
  return {
    x: (event.clientX - rect.left) / Math.max(1, rect.width),
    y: (event.clientY - rect.top) / Math.max(1, rect.height),
    inside:
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom,
  }
}

export const listenForLightRaysPointer = (options: LightRaysPointerOptions) => {
  const { container, motionState, readSettings, readIsHeldStill, onPointerChange } = options
  const { pointer, shade } = motionState

  const onPointerMove = (event: PointerEvent) => {
    const spot = locatePointerInContainer(container, event)
    if (!pointer.inside && spot.inside) {
      shade.x = spot.x
      shade.y = spot.y
    }
    Object.assign(pointer, { x: spot.x, y: spot.y, inside: spot.inside, seen: true })
    onPointerChange()
  }
  const onPointerDown = (event: PointerEvent) => {
    if (!locatePointerInContainer(container, event).inside || !readSettings().clickPulse || readIsHeldStill()) return
    addLightRaysPulse(motionState)
    onPointerChange()
  }
  const onPointerLeave = () => {
    pointer.inside = false
    onPointerChange()
  }
  const onPointerUp = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') onPointerLeave()
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointerup', onPointerUp, { passive: true })
  window.addEventListener('pointercancel', onPointerUp, { passive: true })
  document.documentElement.addEventListener('pointerleave', onPointerLeave)

  return () => {
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerUp)
    document.documentElement.removeEventListener('pointerleave', onPointerLeave)
  }
}
