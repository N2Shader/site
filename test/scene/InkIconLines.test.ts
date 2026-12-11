// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { findPointAlongPath } from '../../app/scene/InkIconLines'

describe('findPointAlongPath', () => {
  const points = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 20 }]

  it('is at the start at 0, at the end at 1, and between neighbouring points in between', () => {
    expect(findPointAlongPath(points, 0)).toEqual({ x: 0, y: 0 })
    expect(findPointAlongPath(points, 1)).toEqual({ x: 10, y: 20 })
    expect(findPointAlongPath(points, 0.25)).toEqual({ x: 5, y: 0 })
    expect(findPointAlongPath(points, 0.75)).toEqual({ x: 10, y: 10 })
  })
})
