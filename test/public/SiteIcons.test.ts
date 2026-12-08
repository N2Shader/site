// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { hasPngAlphaChannel, isPngFile, readPngSize } from './PngHeader'
import { readPublicFile } from './PublicFiles'

const readFaviconSvgText = async () => (await readPublicFile('favicon.svg')).toString('utf8')

describe('favicon.svg', () => {
  it('draws the brand White symbol on a Black tile, so it reads on light and dark tabs alike', async () => {
    const svgText = await readFaviconSvgText()

    expect(svgText).toMatch(/<rect[^>]*fill="#1b1b1b"/)
    expect(svgText).toMatch(/<g[^>]*fill="#faf0ec"/)
  })
})

describe('apple-touch-icon.png', () => {
  it('is a 180×180 PNG with no transparency, which iOS would fill with black', async () => {
    const pngBytes = await readPublicFile('apple-touch-icon.png')

    expect(isPngFile(pngBytes)).toBe(true)
    expect(readPngSize(pngBytes)).toEqual({ width: 180, height: 180 })
    expect(hasPngAlphaChannel(pngBytes)).toBe(false)
  })
})
