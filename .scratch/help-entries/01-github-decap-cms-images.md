# 01 Screenshots for the GitHub and Decap CMS help entry
Status: todo
Blocked by: none

`how-to-create-a-github-account-and-use-decap-cms.md`, in both `content/help/en/` and `content/help/es/`, has five placeholder images where screenshots go: `![<what the screenshot shows>](/todo-image.png)`. `/todo-image.png` doesn't exist, so each one shows as a broken image with its alt text as the reminder. A public entry is prerendered and published on the next deploy (ADR-0010), so it goes live with them.

Find them all with `grep -rn "todo-image.png" content/`.

- Sign-up page, with the Google and Apple buttons (under "Easy option")
- Sign-up form: email, password, username (after the manual steps)
- Where to find your GitHub username (after "send us your GitHub username")
- The invitation email (in "Accept the invitation")
- The admin panel login screen with the GitHub button (in "Accessing your admin panel")

For each one:

- Point the placeholder at the real file; its alt text already says what the screenshot shows (WCAG 1.1.1), so adjust it only if the screenshot differs. Do it in both locales, with a Spanish screenshot for the Spanish entry if GitHub shows one.
- Leave nothing personal in the screenshot: no real email address, username, repository name or client name.
- The image files live in `public/help/<slug>/` (src `/help/<slug>/<name>.png`), one copy shared by both locales (English screenshots in both, owner 2026-12-14).
- Take them in your own browser: GitHub shows "Access is temporarily restricted" to the automated Chrome on its sign-up page, and Google refuses to sign it in (2026-12-14). GitHub Docs and Decap's docs have no screenshots of these screens to reuse.

Done when `grep -rn "todo-image.png" content/` finds nothing.
