// `oneScreen`: the page is the one-screen landing page (ADR-0004). app.vue mounts the background scene and puts the
// one-screen lock (base.css) on <html> only for such a page; help entries scroll and have no scene (ADR-0010).
declare module '#app' {
  interface PageMeta {
    oneScreen?: boolean
  }
}

export {}
