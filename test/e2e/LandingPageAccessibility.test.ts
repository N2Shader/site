// @vitest-environment node
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { setup } from '@nuxt/test-utils/e2e'
import { listAxeViolationsByRoute } from './AxeViolations'

// Runs axe-core over the server HTML of each locale: the "axe zero violations" bar of done (ADR-0006).
await setup({ rootDir: fileURLToPath(new URL('../..', import.meta.url)) })

describe.each(['/', '/es'])('accessibility of the server HTML at %s', (route) => {
  it('has zero axe violations', async () => {
    expect(await listAxeViolationsByRoute(route)).toEqual([])
  })
})
