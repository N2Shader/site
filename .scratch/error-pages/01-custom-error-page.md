# 01 Custom error page and 404
Status: todo
Blocked by: none

There's no `app/error.vue`, so every error shows Nuxt's built-in screen, which has nothing of the site's look:

- **Unknown address** (`/whatever`): `nuxt generate` writes `.output/public/404.html`, and Netlify serves it with a 404 status. It's an empty SPA shell: `<html>` with no `lang`, an empty `<div id="__nuxt">`. With JavaScript, Nuxt then shows its default "Page not found"; without JavaScript, the page is blank.
- **Unknown help entry** (`/help/<no-such-slug>`): `app/pages/help/[slug].vue` throws a fatal 404 with `createError`, which shows the same built-in screen.
- **Any other error** (a render crash): the same screen, with the status code.

Build `app/error.vue`:

- A 404 version ("Page not found") and a general one ("Something went wrong"), chosen from `error.statusCode`. Each has the logo and company name ("N2Shader"), a short message as the page's one `h1`, and a "Go to home" link (a full page load to `/`, like the thank-you screen's button).
- Copy in `en.json` / `es.json`. Settle with the owner which language the 404 uses: Netlify serves one `404.html` for every path, so `/es/...` gets it too unless `netlify.toml` adds a `/es/*` → `/es/404.html` rule with status 404.
- `<html lang>` set, a `<title>`, and `noindex` (a 404 never goes in the sitemap).
- The message and link are in the prerendered `404.html` HTML, not added by JavaScript (ADR-0001: content in the HTML). Check how Nuxt 4 + Nitro's static preset prerender the error page into `404.html` (for example by prerendering `/404.html` as a route) before picking an approach.
- No background scene and no one-screen lock (those belong to the landing page through its `oneScreen` page meta).

Open questions for the owner:

- Style: the landing page's paper look (plain scoped CSS), or Nuxt UI like the form and help pages (ADR-0011, with the dark-mode switch)?
- Does the 404 show the consent banner? It's rendered from `app.vue` on every page today.

Checks (by hand; new e2e specs only if the owner asks for tests): axe-core finds zero violations on the 404 page (WCAG 2.2 AAA where feasible); `404.html` has the message without JavaScript; Netlify still answers unknown paths with status 404, not 200.
