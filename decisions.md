# Decisions

## Replace the fonts: Tomorrow for titles, DM Sans for text, self-hosted with Fontsource — 2026-12-01 12:30

### Font scope
**Answer:** Whole site (Recommended): landing, form and help pages all switch (DM Sans for text, Tomorrow for headings); the Sentient files in public/fonts are deleted (they stay in git history).

## Add the primary logo to the landing page; the white symbol for the favicon, share cards and other logos — 2026-12-08 20:32

### Logo on ink
**Answer:** Paper plate (Recommended): the full-colour logo keeps its true colours on a paper-coloured plate, like the contact chips, out of the difference blend.

### Logo entrance
**Answer:** "Can we use GSAP drawSVG?"

### Icon tile
**Answer:** Black tile: the white symbol on a Black (#1B1B1B) square in the favicon, the apple-touch icon, logo.png and the share cards.

### Share card
**Answer:** Symbol + name + slogan: today's layout on the new tile colour, the white symbol on the left, "N2Shader" in Tomorrow and the slogan in DM Sans on the right, per language.

### DrawSVG
**Answer:** Symbol draws, word wipes: only the symbol draws its outlines with DrawSVG and then fills; the wordmark opens left to right with the chips' wipe as the symbol finishes.

## Primary colour Orange instead of green; Indigo background, Orange titles, White text — 2026-12-08 22:00

### Pages
**Answer:** Form and help (Recommended): both Nuxt UI pages switch to the brand colours.

### Dark mode
**Answer:** Brand in dark mode only: dark mode is Indigo/Orange/White, light mode stays light and the switch stays.
**Notes:** On light mode we use our White and our Black, but the titles can still go on our Orange.

### Buttons
**Answer:** Accept the risk: solid Orange buttons with normal-size White labels and Orange links, as Nuxt UI draws them (3.5:1 and 4.2:1, below AA for normal-size text on the form).

### Help titles
**Answer:** Orange, accept AA (Recommended): Orange titles on the help pages too; they pass AA for large text (4.2:1 on Indigo) but not AAA, noted as an accepted risk in design.md.

## Use the full-colour symbol, with "N2Shader" as h1 text in the same font, keeping the animation — 2026-12-08 22:30

### Name font
**Answer:** Tomorrow (Recommended): the brand's title font, already self-hosted; close to the logo's drawn lettering but not identical.

## Fix audit items 1, 2, 3, 6, 7, 8, 9, 11; close ticket 09; ignore the help entry's TODO images — 2026-12-09 21:00

### Site domain
**Answer:** n2shader.co.uk (asked to fix item 1 after the audit proposed switching SITE_URL to n2shader.co.uk)

### Light rays motion (WCAG 2.2.2)
**Answer:** Pause button

### English meta description
**Answer:** Shorter version: "N2Shader builds one-of-a-kind websites as digital art: immersive experiences that make customers feel something before they read a word."

### Contact chip tap targets
**Answer:** Where it fits: 44px targets on screens at least 500px tall; short landscape phones keep today's spacing

### Content reveal on every load
**Answer:** Fix it (play the full reveal once per session)

### Ticket 09
**Answer:** Close it; the owner tested it on Netlify

## Icon drawing prototype: drop accessibility icons, keep variant C, accept the risk, thinner icon line — 2026-12-10 22:10

### Icon drawing variant
**Answer:** Variant C (ambient: an icon every few seconds in a free spot); remove variants A and B.

### Ambient motion (WCAG 2.2.2)
**Answer:** Accept the risk (no pause control for the ambient icons).

### Icon set
**Answer:** Remove the accessibility icons (they don't match); add icons from shapes, coding and development, and security.

### Icon line width
**Answer:** Half the current width, for the drawn icons only; the visitor's brush stays as it is.

### Ship the ambient icons
**Answer:** Real scene now (Recommended): ambient icons become part of the real scene in production; the switcher bar, the prototype folder and variants A/B are removed; ADR-0005 records the accepted 2.2.2 risk; reduced motion still shows a still frame with no icons.

## What are my options for the Spanish translation of the help entries? — 2026-12-11 11:40

### Writer
**Answer:** Claude drafts, I review (Recommended): Claude writes a natural, adapted Spanish version ("tú", neutral Spanish, like es.json) as Markdown in content/help/es/; the owner reviews and edits.

### Scope
**Answer:** All, with a tips stub (Recommended): translate the three written entries and add a Spanish title-only stub for "Tips for landing pages", so every /help/<slug> has a /es/help/<slug> pair.

### UI labels
**Answer:** Spanish labels (Recommended): use the Spanish names from Google's and GitHub's own Spanish help pages (e.g. "Administrar > Flujos de datos"); never invent a label.

### Language
**Answer:** I send /es links (Recommended): no language switch on the help pages; the owner sends clients the /es/help/<slug> link, and search engines find it through hreflang and the sitemap.

## This is very confusing, I would rather have the /es at the end always — 2026-12-11 12:20

### Spanish URL
**Answer:** /help/<slug>/es: the language at the very end (e.g. /help/how-to-add-google-analytics/es). Replaces the "/es/help/<slug>" address in ADR-0010 and the earlier "I send /es links" entry's example link; the help page leaves the i18n module's prefix and sets its own language, canonical and hreflang.

### Verify
**Answer:** Typecheck + generate (Recommended): typecheck, then a static build to read the Spanish help page's language tags, canonical, hreflang and the sitemap; no dev server.

### llms.txt
**Answer:** English only, public only (Recommended): llms.txt lists only the public English help entries, linking their raw Markdown; the Spanish entries and the hidden tips entry leave llms.txt. Spanish stays findable through the sitemap and hreflang.

## Take real screenshots for the help entries' image placeholders — 2026-12-14 19:10

### Login images
**Answer:** You sign in, I capture (the owner signs in to Google Analytics/GitHub in the Chrome window I open; I take the screenshots and crop out personal details)

### Spanish UI
**Answer:** English in both (each image captured once in English and used by both locales)

### GA sign-in
**Answer:** Google blocked the sign-in (Google refused to sign in the automated Chrome window, so the Google Analytics screens can't be captured this way)
