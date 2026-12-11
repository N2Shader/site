import type { BrushPoint } from './BrushPointer'

/** One continuous line of an ink icon: the brush lifts before the next one. */
export type InkIconLine = BrushPoint[]

/** Where an ink icon lands on screen: its centre, its size in CSS pixels and its tilt in radians. */
export type InkIconPlacement = { centre: BrushPoint, size: number, turn: number }

/** Lucide's grid. */
const ICON_GRID = 24
/** Distance between samples along a line, in grid units. */
const SAMPLE_STEP = 0.25
/** Shortest line the brush draws, in grid units, so Lucide's dots still leave a mark. */
const SHORTEST_LINE = 0.8
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg'
const SHAPE_SELECTOR = 'path, circle, rect, line, polyline, polygon, ellipse'

const distanceBetween = (from: BrushPoint, to: BrushPoint) => Math.hypot(to.x - from.x, to.y - from.y)

export const measureInkIconLineLength = (line: InkIconLine) =>
  line.slice(1).reduce((sum, point, index) => sum + distanceBetween(line[index]!, point), 0)

/** The value `share` (0–1) of the way from `from` to `to`. */
const lerpBetween = (from: number, to: number, share: number) => from + (to - from) * share

/** Which of `count` samples `progress` (0–1) falls after, and how far it is towards the next one. */
const findSampleSegment = (count: number, progress: number) => {
  const position = Math.min(1, Math.max(0, progress)) * (count - 1)
  const index = Math.min(Math.floor(position), count - 2)
  return { index, share: position - index }
}

/** The point `progress` (0–1) of the way along `points`, blending the two samples it falls between. */
export const findPointAlongPath = (points: BrushPoint[], progress: number): BrushPoint => {
  const { index, share } = findSampleSegment(points.length, progress)
  const from = points[index]!
  const to = points[index + 1]!
  return { x: lerpBetween(from.x, to.x, share), y: lerpBetween(from.y, to.y, share) }
}

/** Samples one shape evenly along its length, splitting it where the path jumps (a subpath's move). */
const sampleShapeLines = (shape: SVGGeometryElement): InkIconLine[] => {
  const total = shape.getTotalLength()
  const count = Math.max(2, Math.ceil(total / SAMPLE_STEP) + 1)
  const lines: InkIconLine[] = [[]]
  let previous: BrushPoint | null = null
  for (let index = 0; index < count; index++) {
    const { x, y } = shape.getPointAtLength((total * index) / (count - 1))
    const point = { x, y }
    if (previous && distanceBetween(previous, point) > SAMPLE_STEP * 4) lines.push([])
    lines.at(-1)!.push(point)
    previous = point
  }
  return lines
}

/** A line too short to paint (a dot) becomes a short sideways dash through it. */
const widenDot = (line: InkIconLine): InkIconLine => {
  if (measureInkIconLineLength(line) >= SHORTEST_LINE) return line
  const { x, y } = line[0]!
  return [{ x: x - SHORTEST_LINE / 2, y }, { x, y }, { x: x + SHORTEST_LINE / 2, y }]
}

/**
 * Every line of a Lucide icon in its own 24×24 grid, in drawing order. Browser only: it lets the browser measure the
 * real SVG shapes in a hidden, empty-sized `<svg>`.
 */
export const readInkIconLines = (iconBody: string): InkIconLine[] => {
  const svg = document.createElementNS(SVG_NAMESPACE, 'svg')
  svg.setAttribute('viewBox', `0 0 ${ICON_GRID} ${ICON_GRID}`)
  svg.setAttribute('aria-hidden', 'true')
  svg.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden'
  svg.innerHTML = iconBody
  document.body.append(svg)
  const lines = [...svg.querySelectorAll<SVGGeometryElement>(SHAPE_SELECTOR)].flatMap(sampleShapeLines).map(widenDot)
  svg.remove()
  return lines
}

/** Moves grid lines onto the screen: centred on the placement's centre, its size wide, tilted by its turn. */
export const placeInkIconLines = (lines: InkIconLine[], { centre, size, turn }: InkIconPlacement) => {
  const scale = size / ICON_GRID
  const cos = Math.cos(turn)
  const sin = Math.sin(turn)
  return lines.map(line => line.map(({ x, y }) => {
    const localX = (x - ICON_GRID / 2) * scale
    const localY = (y - ICON_GRID / 2) * scale
    return { x: centre.x + localX * cos - localY * sin, y: centre.y + localX * sin + localY * cos }
  }))
}
