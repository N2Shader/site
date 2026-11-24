import axe from 'axe-core'
import { fetchServerDocument } from './ServerDocument'

// The page's window once the injected axe-core script has run.
type AxeWindow = { axe: typeof axe }

// happy-dom has no layout, so axe can't measure colour contrast here. Lighthouse measures it in a real browser, where
// it misreads the difference blend (ADR-0009).
const AXE_RUN_OPTIONS: axe.RunOptions = { rules: { 'color-contrast': { enabled: false } } }

// Runs axe-core over a route's server HTML. Only client-rendered UI (the analytics consent banner) is out of its
// reach: the server HTML doesn't hold it.
export const listAxeViolationsByRoute = async (route: string) => {
  const serverDocument = await fetchServerDocument(route, { runInlineScripts: true })
  const serverWindow = serverDocument.defaultView as unknown as AxeWindow
  const axeScript = serverDocument.createElement('script')
  axeScript.textContent = axe.source
  serverDocument.head.append(axeScript)
  const axeResults = await serverWindow.axe.run(serverDocument, AXE_RUN_OPTIONS)
  return axeResults.violations.map((violation) => ({
    rule: violation.id,
    targets: violation.nodes.map((violatingNode) => violatingNode.target.join(' ')),
  }))
}
