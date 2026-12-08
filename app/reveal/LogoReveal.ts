import { gsap } from 'gsap'
import { ContentRevealSettings } from './ContentRevealSettings'

/**
 * The landing page h1's part of the content reveal (owner, 2026-12-08). The full-colour symbol's pieces draw their
 * outlines with DrawSVG, from the centre outwards, and each one fills in as its outline closes, the outline fading as
 * it does. Then the company name, text in Tomorrow, wipes open from left to right, like the contact chips. The symbol
 * is filled artwork with no stroke, so the outline only exists while it draws: a stroke in the symbol's own glow, set
 * inline and dropped when the reveal's context reverts. The h1 is a paper chip, outside the blend, so these tweens
 * can't cut it off from the ink (ADR-0009). The parts are marked `data-logo-part` (CompanyFullColourSymbol.vue,
 * index.vue).
 */

type LogoPart = 'symbol' | 'name'

// The symbol's own fill, so the outline draws in the colours the piece fills with.
const SYMBOL_OUTLINE_STROKE = 'url(#company-full-colour-symbol-glow)'
// In the symbol's viewBox units: about a pixel at the symbol's usual sizes.
const SYMBOL_OUTLINE_WIDTH = 1.5

// Clip-path insets that hide the name and open it from its left edge.
const NAME_CLIP_HIDDEN = 'inset(0% 100% 0% 0%)'
const NAME_CLIP_SHOWN = 'inset(0% 0% 0% 0%)'

const findLogoPart = <PartElement extends Element>(heading: HTMLElement, part: LogoPart) =>
  heading.querySelector<PartElement>(`[data-logo-part="${part}"]`)

const readBoxCentre = (box: DOMRect) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 })

/*
 * Each piece's delay, from 0 for the piece nearest the symbol's centre to `spreadSeconds` for the farthest, so the
 * drawing radiates out like the symbol's spark.
 */
const readDelaysFromSymbolCentre = (symbol: SVGGElement, pieces: SVGPathElement[], spreadSeconds: number) => {
  const symbolCentre = readBoxCentre(symbol.getBBox())
  const distances = pieces.map((piece) => {
    const pieceCentre = readBoxCentre(piece.getBBox())
    return Math.hypot(pieceCentre.x - symbolCentre.x, pieceCentre.y - symbolCentre.y)
  })
  const farthestDistance = Math.max(...distances) || 1
  return distances.map((distance) => (distance / farthestDistance) * spreadSeconds)
}

export const addLogoSymbolDrawing = (timeline: gsap.core.Timeline, heading: HTMLElement) => {
  const symbol = findLogoPart<SVGGElement>(heading, 'symbol')
  if (!symbol) return
  const pieces = [...symbol.querySelectorAll('path')]
  const { startAt, outlineSeconds, spreadSeconds, fillSeconds, fillOverlapSeconds, outlineEase, fillEase } =
    ContentRevealSettings.logoSymbol
  const delays = readDelaysFromSymbolCentre(symbol, pieces, spreadSeconds)
  const delayFromCentre = (index: number) => delays[index] ?? 0
  gsap.set(pieces, { stroke: SYMBOL_OUTLINE_STROKE, strokeWidth: SYMBOL_OUTLINE_WIDTH })
  timeline.fromTo(
    pieces,
    { drawSVG: '0%', fillOpacity: 0 },
    { drawSVG: '100%', duration: outlineSeconds, stagger: delayFromCentre, ease: outlineEase },
    startAt,
  )
  timeline.to(
    pieces,
    { fillOpacity: 1, strokeOpacity: 0, duration: fillSeconds, stagger: delayFromCentre, ease: fillEase },
    startAt + outlineSeconds - fillOverlapSeconds,
  )
}

export const addLogoNameWipe = (timeline: gsap.core.Timeline, heading: HTMLElement) => {
  const name = findLogoPart<HTMLElement>(heading, 'name')
  if (!name) return
  const { startAt, durationSeconds, ease } = ContentRevealSettings.logoName
  timeline.fromTo(
    name,
    { clipPath: NAME_CLIP_HIDDEN },
    { clipPath: NAME_CLIP_SHOWN, duration: durationSeconds, ease },
    startAt,
  )
}
