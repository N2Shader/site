export type BrushPoint = { x: number, y: number }

/** What the visitor's pointer does as it moves: paint with the brush, or wipe with the eraser. */
export type BrushTool = 'brush' | 'eraser'

/** The right mouse button (and a pen's barrel button), and a pen's eraser end. */
const ERASER_BUTTONS = new Set([2, 5])

const toBrushPoint = (event: PointerEvent): BrushPoint => ({ x: event.clientX, y: event.clientY })

/**
 * Where a right press keeps the browser's context menu: the content (`main`), the consent banner (`section`) and any
 * control. Everywhere else is the bare page, whatever wrapper the target is (`body`, Nuxt's `#__nuxt` and so on).
 */
const CONTEXT_MENU_SELECTOR = 'main, section, a, button, input, select, textarea, label, [contenteditable], [tabindex]'

/** Whether the press landed on the bare page, so the right button erases there instead of opening the menu. */
const isOnPageBackground = (event: PointerEvent) =>
  !(event.target instanceof Element && event.target.closest(CONTEXT_MENU_SELECTOR))

/**
 * Follows the first pointer on the window and reports where the brush moves, and with which tool.
 * Mouse and pen paint on hover; touch only fires moves while a finger is down, so it paints while dragging.
 * Holding the right button down on the page background erases instead, without the context menu, until it lets go.
 * A second finger is ignored until the first one lifts. A hovering mouse hands the brush over to any pointer that
 * presses down, so touch still paints on laptops with a touchscreen. `onBrushLift` fires when the pointer lets go of the
 * brush, hands it over or changes tool, so strokes don't join across lifts. Returns a function that removes the listeners.
 */
export const listenForBrushPointer = (
  target: Window,
  onBrushMove: (point: BrushPoint, tool: BrushTool) => void,
  onBrushLift: () => void,
) => {
  let activePointerId: number | null = null
  let isActivePointerPressed = false
  let tool: BrushTool = 'brush'
  /** Set by a right press that erases; the context menu it opens (on press or release, by platform) is held back. */
  let isContextMenuHeld = false

  /** Gives the brush to this pointer if nobody holds it, and says whether this pointer holds it now. */
  const claimBrushPointer = (event: PointerEvent) => {
    activePointerId ??= event.pointerId
    return activePointerId === event.pointerId
  }

  const releasePointer = (event: PointerEvent) => {
    if (event.pointerId !== activePointerId) return
    activePointerId = null
    isActivePointerPressed = false
    tool = 'brush'
    onBrushLift()
  }

  const pickPressTool = (event: PointerEvent): BrushTool =>
    ERASER_BUTTONS.has(event.button) && isOnPageBackground(event) ? 'eraser' : 'brush'

  const onPointerDown = (event: PointerEvent) => {
    if (isActivePointerPressed) return
    const pressTool = pickPressTool(event)
    isContextMenuHeld = pressTool === 'eraser' && event.button === 2
    if (activePointerId !== event.pointerId || pressTool !== tool) onBrushLift()
    activePointerId = event.pointerId
    isActivePointerPressed = true
    tool = pressTool
  }

  const onPointerMove = (event: PointerEvent) => {
    if (claimBrushPointer(event)) onBrushMove(toBrushPoint(event), tool)
  }

  // `pointerleave` doesn't bubble to window; `pointerout` with no related target means the pointer left the page.
  const onPointerOut = (event: PointerEvent) => {
    if (event.relatedTarget === null) releasePointer(event)
  }

  // A menu opened from the keyboard has button 0, so it's never held back.
  const onContextMenu = (event: MouseEvent) => {
    if (event.button === 2 && isContextMenuHeld) event.preventDefault()
    isContextMenuHeld = false
  }

  target.addEventListener('pointerdown', onPointerDown)
  target.addEventListener('pointermove', onPointerMove)
  target.addEventListener('pointerup', releasePointer)
  target.addEventListener('pointercancel', releasePointer)
  target.addEventListener('pointerout', onPointerOut)
  target.addEventListener('contextmenu', onContextMenu)

  return () => {
    target.removeEventListener('pointerdown', onPointerDown)
    target.removeEventListener('pointermove', onPointerMove)
    target.removeEventListener('pointerup', releasePointer)
    target.removeEventListener('pointercancel', releasePointer)
    target.removeEventListener('pointerout', onPointerOut)
    target.removeEventListener('contextmenu', onContextMenu)
  }
}
