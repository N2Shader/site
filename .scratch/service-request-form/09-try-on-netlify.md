# 09 Try it on Netlify
Status: done
Blocked by: 02, 05, 06, 07, 08

The owner deploys. This ticket is the checklist, plus the fixes it turns up.

- In the Netlify UI, turn on form detection (Forms → Enable form detection; it's off by default on newer sites), then redeploy. Check that `service-request` shows up under Forms with every field.
- Send three submissions: branch A with a logo (an SVG and a PDF close to 8 MB), branch A without a logo, and branch B. In the dashboard, check each submission's fields (only the active branch's are filled) and that the logo file opens.
- Check that a submission with the honeypot filled in doesn't show up as verified.
- Set up the email notification for new submissions (the owner's address) and check that one arrives.
- In the browser on the deploy, check:
  - no CSP errors in the console
  - no request to `api.iconify.design` or a font host
  - the sun/moon switch
  - reduced motion
  - a reload mid-form
  - a keyboard-only pass and a screen-reader pass through both branches
- Run Lighthouse and axe on `/form/service` (both colour modes) and on `/`, to confirm the landing page is unchanged.
- Record the results and any accepted risks in this ticket and in ADR-0012.

## Results

- 2026-11-26: the first deploy logged CSP errors for Nuxt UI's icons (moon, Send spinner): they're CSS mask-images with `data:image/svg+xml` URLs, and `img-src` didn't allow `data:`. Fixed in `netlify.toml` (`img-src 'self' data: …`).
- 2026-11-26: selected text on the form page now uses the browser's default highlight (owner); base.css's dark-on-paper selection stays on the landing page and the help entries.
- 2026-11-27: the browser's default highlight now applies everywhere except the landing page (owner): base.css scopes its dark selection to `html.one-screen-page`, and the form-only `revert` in nuxt-ui-pages.css is gone. The help entries had kept the dark selection.

- Closed 2026-12-09: the owner tested the form on the Netlify deploy.
