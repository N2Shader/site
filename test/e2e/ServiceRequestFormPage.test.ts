// @vitest-environment node
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { setup } from '@nuxt/test-utils/e2e'
import { listAxeViolationsByRoute } from './AxeViolations'
import { fetchServerDocument } from './ServerDocument'

// The service request form page, styled with Nuxt UI on this page only (ADR-0011). Builds and serves the app once,
// then reads the server HTML.
await setup({ rootDir: fileURLToPath(new URL('../..', import.meta.url)) })

const SERVICE_REQUEST_FORM_ROUTE = '/form/service'
// The placeholder heading in en.json (`serviceRequestForm.heading`), written out because the test can't import the
// compiled locale messages. Ticket 07 replaces the copy.
const PLACEHOLDER_HEADING = 'Tell me about your project'

describe(`server HTML at ${SERVICE_REQUEST_FORM_ROUTE}`, () => {
  it('is in English and holds the heading from the locale messages in <main>', async () => {
    const serverDocument = await fetchServerDocument(SERVICE_REQUEST_FORM_ROUTE)

    expect(serverDocument.documentElement.getAttribute('lang')).toBe('en-GB')
    expect(serverDocument.querySelector('main h1')?.textContent?.trim()).toBe(PLACEHOLDER_HEADING)
  })

  it('has no background scene and no one-screen lock, which belong to the landing page', async () => {
    const serverDocument = await fetchServerDocument(SERVICE_REQUEST_FORM_ROUTE)

    expect(serverDocument.documentElement.classList.contains('one-screen-page')).toBe(false)
    expect(serverDocument.documentElement.hasAttribute('data-background-scene')).toBe(false)
  })

  it('has zero axe violations', async () => {
    expect(await listAxeViolationsByRoute(SERVICE_REQUEST_FORM_ROUTE)).toEqual([])
  })
})
