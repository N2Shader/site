# N2Shader design

The brand palette and fonts, and where each one is used. Both come from the owner (2026-12-01). The fonts are on the
whole site. The colours are only on the landing page for now: the service request form and the help entries keep
Nuxt UI's own colours until they move over.

## Typography

| Role     | Font                                                | Token            | Package                |
| -------- | --------------------------------------------------- | ---------------- | ---------------------- |
| Titles   | [Tomorrow](https://fontsource.org/fonts/tomorrow)   | `--font-heading` | `@fontsource/tomorrow` |
| Text     | [DM Sans](https://fontsource.org/fonts/dm-sans)     | `--font-body`    | `@fontsource/dm-sans`  |

- **Titles** are every `h1`–`h6` (`base.css`): the company name on the landing page, and the headings on the form and
  help pages.
- **Text** is everything else, including Nuxt UI's `--font-sans` on the form and help pages.
- **Weights:** 400 to 700 for both fonts, plus DM Sans italics for emphasis in the help entries. The browser only
  downloads the weights a page uses.
- **Self-hosted:** `@nuxt/fonts` reads the files from the installed Fontsource packages (`fonts` in `nuxt.config.ts`,
  `npm` provider) and serves them from `/_fonts/` with metric-matched fallbacks. No font loads from Google or any
  other host (ADR-0007, GDPR). To add a weight, change `weights` in `nuxt.config.ts`; to update a font, update its
  package.

## Palette

| Name      | Hex       | Role                                                      |
| --------- | --------- | --------------------------------------------------------- |
| Primary   | `#181B3F` | Text, logo, ink in the background scene, focus ring       |
| Secondary | `#FAF0EC` | Background: the paper, paper chips, browser `theme-color` |
| Black     | `#1B1B1B` | Neutral dark (not used on the landing page yet)           |
| Orange    | `#D35B2B` | Accent (not used yet)                                     |
| Blue      | `#6775B6` | Accent (not used yet)                                     |
| Green     | `#47989A` | Accent (not used yet)                                     |

## Contrast (WCAG)

| Pair                    | Ratio  | Passes                              |
| ----------------------- | ------ | ----------------------------------- |
| Primary on Secondary    | 14.8:1 | AAA, any size                       |
| Black on Secondary      | 15.4:1 | AAA, any size                       |
| Green on Primary        | 4.9:1  | AA text                             |
| Orange on Primary       | 4.2:1  | AA large text and UI only           |
| Blue on Secondary       | 3.9:1  | AA large text and UI only           |
| Blue on Primary         | 3.8:1  | AA large text and UI only           |
| Orange on Secondary     | 3.5:1  | AA large text and UI only           |
| Green on Secondary      | 3.0:1  | AA large text and UI only (just)    |

The accents never pass for body text on either base colour, so keep them for large type, icons, borders and
decoration. The site aims for AAA (7:1) wherever it can.

## Landing page

- **Paper:** Secondary. `--paper` in `app/assets/css/tokens.css`, `SceneSettings.paperColor` and `theme-color` in
  `nuxt.config.ts` must stay the same.
- **Ink:** Primary. `SceneSettings.inkColor`. The draw pass mixes from the paper to this colour as the ink gets
  denser, so a dense stroke is solid Primary.
- **Text and logo:** Primary (`--text-colour`).
- **Text over the ink** (difference blend, ADR-0009): the text is painted in `--text-colour-blended`, which is
  Secondary minus Primary per channel (`#E2D5AD`), so it shows as exactly Primary on bare paper. Over dense ink it
  shows as `#CABA6E`, a muted khaki (8.5:1 on Primary). A difference blend can only show the paper colour over the
  ink when the ink is black, so with Primary ink the text over it can't be Secondary.
- **Paper chips** (contact details, consent banner, locale switch): Primary text on a Secondary chip, 14.8:1.
- **Selected text:** Secondary on a Primary highlight.

## Still on the old colours

- `public/favicon.svg` (its dark-tab stroke is the old paper `#f4f2ee`, checked by `test/public/SiteIcons.test.ts`)
  and `public/apple-touch-icon.png` (old paper background).
- `public/share-image-en.png` / `share-image-es.png` (placeholders anyway).
- The service request form and the help entries (Nuxt UI colours).
