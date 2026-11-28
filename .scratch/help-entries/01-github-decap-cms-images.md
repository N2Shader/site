# 01 Screenshots for the GitHub and Decap CMS help entry
Status: todo
Blocked by: none

`content/help/en/how-to-create-a-github-account-and-use-decap-cms.md` has five `TODO-IMAGE:` lines where screenshots go. They show as plain text on `/help/how-to-create-a-github-account-and-use-decap-cms`, and every file in `content/help/en/` is prerendered and published on the next deploy (ADR-0010), so the entry goes live with them.

Find them all with `grep -rn "TODO-IMAGE" content/`.

- Sign-up page, with the Google and Apple buttons (under "Easy option")
- Sign-up form: email, password, username (after the manual steps)
- Where to find your GitHub username (after "send us your GitHub username")
- The invitation email (in "Accept the invitation")
- The admin panel login screen with the GitHub button (in "Accessing your admin panel")

For each one:

- Replace the `TODO-IMAGE:` line with a Markdown image, and write alt text that says what the screenshot shows (WCAG 1.1.1).
- Leave nothing personal in the screenshot: no real email address, username, repository name or client name.
- Decide where the image files live (for example `public/help/<slug>/`) before adding the first one.

Done when `grep -rn "TODO-IMAGE" content/` finds nothing.
