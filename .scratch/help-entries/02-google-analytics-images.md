# 02 Screenshots for the Google Analytics help entry
Status: todo
Blocked by: none

`how-to-add-google-analytics.md`, in both `content/help/en/` and `content/help/es/`, has seven placeholder images where screenshots go: `![<what the screenshot shows>](/todo-image.png)`. `/todo-image.png` doesn't exist, so each one shows as a broken image with its alt text as the reminder. The entry is public, so it goes live with them on the next deploy (ADR-0010).

Find them all with `grep -rn "todo-image.png" content/`.

- The Home report, showing visitors over time (in "What Google Analytics does and why use it")
- A cookie banner with equal Accept and Reject buttons, and the preferences button (in "Before you start"; this site's own banner works)
- The welcome screen with the Start measuring button (after the account steps)
- The property setup form: property name, time zone, currency (after the account steps)
- The Set up a web stream form: website address, stream name, enhanced measurement (after the data stream steps)
- The web stream details, with the Measurement ID that starts with G- (after the data stream steps)
- The Realtime report showing visitors (at the end of the data stream section)

For each one:

- Point the placeholder at the real file; its alt text already says what the screenshot shows (WCAG 1.1.1), so adjust it only if the screenshot differs. Do it in both locales, with Google Analytics in Spanish for the Spanish entry.
- Leave nothing personal in the screenshot: no real Measurement ID, account name, property name, website address or visitor numbers from a client.
- Keep the image files in the same place as ticket 01's (`public/help/how-to-add-google-analytics/`), English screenshots in both locales.
- Take them in your own browser: Google refuses to sign in the automated Chrome (2026-12-14), and Google's help pages have no screenshots of these screens to reuse.

Done when `grep -n "todo-image.png" content/help/*/how-to-add-google-analytics.md` finds nothing.
