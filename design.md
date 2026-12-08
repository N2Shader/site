# N2Shader design

The brand rules and how the site applies them. The rules come from the owner's *N2Shader Brand Guidelines* (December
2026, designed by Karen Barillas; a 20-page PDF the owner keeps outside the repo, added here 2026-12-08). The palette and
fonts reached the site first, from the owner on 2026-12-01; the guidelines confirm them and add colour names, the logo,
the approved colour pairs, graphic elements and photography.

The fonts and the colours are on the whole site: the landing page, and since 2026-12-08 the service request form and
the help entries (see "Service request form and help entries"). What doesn't follow the guidelines yet is listed at
the end.

## Ground rules

- **Follow the guidelines strictly.** The guide forbids changes made on personal preference, because they dilute the
  brand. If a change seems to need something the guide doesn't cover (a new colour, a new pair, another logo
  treatment), ask the owner first.
- **Accessibility still applies.** The site aims for WCAG AAA where feasible and AA on the service request form
  (CLAUDE.md). Where the guide and the contrast limits both apply, follow both: use only an approved pair, and only at
  a size its contrast allows (see "Colour combinations").
- **Spell the name "N2Shader"** in copy (lowercase only in the domain, email and social handles).

## Brand foundation

Use these when writing copy or choosing imagery.

- **Identity and origin:** N2Shader is a technology brand specialising in creative web design and development. The
  name comes from graphics shader programming, the maths of light, colour, textures and real-time motion: code as a
  medium for artistic expression rather than mere functionality.
- **Value proposition:** to democratise bespoke web design (digital art, fluid interfaces, 3D elements and
  micro-interactions), so growing businesses can stand apart from rigid, generic templates without enterprise budgets.
- **Target audience:** small and medium-sized enterprises (SMEs), founders and entrepreneurs who value authenticity,
  want to project professionalism, and want to take pride in a unique, memorable digital presence.

## Logo

The symbol is a radiating "spark": rounded squares and diamonds around a central cross, with an Orange glow at its
centre. It stands for light (in shader programming, the element that gives a digital surface life, volume and emotion)
and for the creative spark that sets a brand apart from templates.

| Version        | Layout                                        |
| -------------- | --------------------------------------------- |
| Primary logo   | The symbol centred above the wordmark         |
| Secondary logo | The symbol to the left of the wordmark, one line |
| Symbol         | The symbol on its own                         |

- **Full colour:** a Black symbol and wordmark with the Orange glow at the symbol's centre, on White.
- **One-colour versions** shown in the guide's applications: all Orange on Black or on Indigo; all White on Indigo; all
  Indigo on White; and the symbol alone in Orange or Teal on Indigo or Black (social posts).
- **The wordmark is drawn lettering**, not Tomorrow, and the guide names no font for it. Always use the logo artwork;
  never type "N2Shader" in a font as a stand-in for the logo.

**Misuse.** Never:

- stretch or distort the logo;
- use colours outside the palette;
- outline it;
- change its colour application (for example an Orange symbol with a Black wordmark: symbol and wordmark take the
  same colourway);
- change its placement (for example the symbol to the right of the wordmark);
- apply effects (glows, shadows, strokes);
- put it on a low-contrast colour;
- rotate it.

## Palette

| Name       | Site name | Hex       | RGB           | CMYK           | Site use                                                  |
| ---------- | --------- | --------- | ------------- | -------------- | --------------------------------------------------------- |
| Indigo     | Primary   | `#181B3F` | 24, 27, 63    | 100, 95, 39, 53 | Text, ink in the background scene, focus ring             |
| White      | Secondary | `#FAF0EC` | 250, 240, 236 | 0, 5, 4, 0     | Background: the paper, paper chips, browser `theme-color`; the symbol on the icon tiles |
| Black      |           | `#1B1B1B` | 27, 27, 27    | 73, 67, 66, 81 | The full-colour logo; the tile behind the icons and share images |
| Orange     |           | `#D35B2B` | 211, 91, 45   | 0, 80, 98, 0   | Accent; the glow in the logo's symbol, the ring around the landing page's paper disc |
| Periwinkle |           | `#6775B6` | 103, 117, 182 | 68, 54, 0, 0   | Accent (not used yet)                                     |
| Teal       |           | `#47989A` | 71, 152, 154  | 88, 17, 43, 1  | Accent (not used yet)                                     |

- The guide's names come first. "Primary" and "Secondary" are the names the code, ADRs and glossary already use for
  Indigo and White; they are the same colours. (Periwinkle and Teal were called Blue and Green here before the guide.)
- The brand's White is the warm off-white `#FAF0EC`, not `#FFFFFF`. Pure white or pure black is a colour outside the
  palette.

## Colour combinations

The guide shows the pairs below and asks for strong contrast between text and background. Treat them as the only
approved pairs; ask the owner before using any other, even one that passes contrast.

The ratios are WCAG 2.2 contrast ratios worked out from the hex values. What each ratio allows on this site:

- **7:1 or more:** any text (AAA).
- **4.5 to 7:1:** large text anywhere (AAA large); body text only on the service request form, which aims for AA.
- **3 to 4.5:1:** large text, icons, borders and decoration only (AA large text, non-text contrast); never body text.

Large text is at least 24px, or 18.66px bold.

| Background | Text or mark | Ratio  | Allowed for                                  |
| ---------- | ------------ | ------ | -------------------------------------------- |
| White      | Black        | 15.4:1 | Any text                                     |
| White      | Indigo       | 14.8:1 | Any text                                     |
| White      | Periwinkle   | 3.9:1  | Large text, icons, borders, decoration       |
| White      | Orange       | 3.5:1  | Large text, icons, borders, decoration       |
| White      | Teal         | 3.0:1  | Large text, icons, borders, decoration (just) |
| Indigo     | White        | 14.8:1 | Any text                                     |
| Indigo     | Teal         | 4.9:1  | Large text; body text on the form only       |
| Indigo     | Orange       | 4.2:1  | Large text, icons, borders, decoration       |
| Indigo     | Periwinkle   | 3.8:1  | Large text, icons, borders, decoration       |
| Black      | White        | 15.4:1 | Any text                                     |
| Black      | Teal         | 5.1:1  | Large text; body text on the form only       |
| Black      | Orange       | 4.3:1  | Large text, icons, borders, decoration       |
| Black      | Periwinkle   | 3.9:1  | Large text, icons, borders, decoration       |
| Teal       | Black        | 5.1:1  | Large text; body text on the form only       |
| Teal       | Indigo       | 4.9:1  | Large text; body text on the form only       |
| Teal       | White        | 3.0:1  | Large text, icons, borders, decoration (just) |
| Periwinkle | White        | 3.9:1  | Large text, icons, borders, decoration       |
| Periwinkle | Black        | 3.9:1  | Large text, icons, borders, decoration       |
| Periwinkle | Indigo       | 3.8:1  | Large text, icons, borders, decoration       |
| Orange     | Black        | 4.3:1  | Large text, icons, borders, decoration       |
| Orange     | Indigo       | 4.2:1  | Large text, icons, borders, decoration       |
| Orange     | White        | 3.5:1  | Large text, icons, borders, decoration       |

Only White, Indigo and Black carry body text on the AAA pages; the accents are for large type, icons, borders and
decoration.

## Typography

| Guide's level | Font                                              | Weight in the guide's sample | Token            | Package                |
| ------------- | ------------------------------------------------- | ---------------------------- | ---------------- | ---------------------- |
| Heading       | [Tomorrow](https://fontsource.org/fonts/tomorrow) | Regular, at display size     | `--font-heading` | `@fontsource/tomorrow` |
| Subheading    | Tomorrow                                          | Bold                         | `--font-heading` | `@fontsource/tomorrow` |
| Body          | [DM Sans](https://fontsource.org/fonts/dm-sans)   | Regular                      | `--font-body`    | `@fontsource/dm-sans`  |

- **Hierarchy:** size, scale and placement shape how information is read. Keep a clear, intentional difference
  between type sizes.
- **Titles** are every `h1`–`h6` (`base.css`): the company name on the landing page, and the headings on the form and
  help pages.
- **Text** is everything else, including Nuxt UI's `--font-sans` on the form and help pages.
- **Weights:** 400 to 700 for both fonts, plus DM Sans italics for emphasis in the help entries. The browser only
  downloads the weights a page uses.
- **Self-hosted:** `@nuxt/fonts` reads the files from the installed Fontsource packages (`fonts` in `nuxt.config.ts`,
  `npm` provider) and serves them from `/_fonts/` with metric-matched fallbacks. No font loads from Google or any
  other host (ADR-0007, GDPR). To add a weight, change `weights` in `nuxt.config.ts`; to update a font, update its
  package.

## Graphic elements

Fluid graphic elements that embody digital art: shader maths turned into expressive, tactile visuals that feel alive on
screen. Three kinds:

- **Abstract geometric structures** with rounded, softened corners, for an approachable, human-friendly look (the
  guide's example: rounded tiles in Indigo and Orange on White).
- **Organic, abstract illustrations.**
- **Diffused gradients with a subtle analog grain texture**, blending palette colours (Periwinkle, Orange, Teal and
  Indigo, fading to White).

## Photography

- Soft golden-hour or diffused natural daylight that brings out warm undertones.
- Avoid harsh fluorescent lighting, cold blue colour casts and overly clinical studio setups.
- The guide's samples show the audience (founders, small business owners) at work in warm, lived-in spaces: window
  light, wood, plants.

## Applications in the guide

- **T-shirts:** the one-colour logo versions listed under "Logo", on White, Black and Indigo shirts, some with Black,
  Orange or Indigo sleeves.
- **Social posts:** a diffused grain gradient fills the post; the copy sits in rounded, angular Black or Indigo
  shapes; the headline is bold Tomorrow in Teal, Orange or White; the body text is DM Sans in White; the symbol sits
  small in a corner, in Orange or Teal.

## Landing page

- **Paper:** White (Secondary). `--paper` in `app/assets/css/tokens.css`, `SceneSettings.paperColor` and
  `theme-color` in `nuxt.config.ts` must stay the same.
- **Ink:** Indigo (Primary). `SceneSettings.inkColor`. The draw pass mixes from the paper to this colour as the ink
  gets denser, so a dense stroke is solid Indigo.
- **Text:** Indigo (`--text-colour`).
- **Logo:** the h1 is the full-colour symbol (`CompanyFullColourSymbol.vue`) centred above "N2Shader" as text in
  Tomorrow, in the logo's Black, laid out like the primary logo (owner, 2026-12-08). The h1 is a paper chip, out of
  the blend, so the symbol keeps its colours (ADR-0009).
- **Text over the ink** (difference blend, ADR-0009): the text is painted in `--text-colour-blended`, which is White
  minus Indigo per channel (`#E2D5AD`), so it shows as exactly Indigo on bare paper. Over dense ink it shows as
  `#CABA6E`, a muted khaki (8.5:1 on Indigo). A difference blend can only show the paper colour over the ink when the
  ink is black, so with Indigo ink the text over it can't be White.
- **Paper disc** (owner, 2026-12-08): one White circle behind the whole content block, centred on the screen's
  top-left corner, its radius measured to the farthest visible content plus one stack gap, so it wraps tightly. It
  hides the ink under the logo, description and contacts, so all of them read on White (Indigo text 14.8:1, the logo in full colour). An Orange ring edges it (`--brand-orange`,
  2px to 4px wide, `--paper-disc-ring-width`; Orange on White 3.5:1 and on Indigo 4.2:1, approved for borders).
  Below 768px it's a plain box instead: a White band across the screen's full width, from the top down to the
  bottom of the content, with the Orange border along its bottom edge.
- **Paper chips** (the logo's plate, contact details, consent banner, locale switch): Indigo text on a White chip,
  14.8:1. On the disc the logo's plate and the contact chips don't show; the consent banner still does.
- **Selected text:** White on an Indigo highlight.

## Icons and share images

All use the symbol (or, on the share images, the secondary logo) in White on a Black tile, an approved pair at
15.4:1 (owner, 2026-12-08):

- `public/favicon.svg`: the symbol on a rounded tile, the same on light and dark tabs.
- `public/apple-touch-icon.png` (180×180, opaque) and `public/logo.png` (512×512, the JSON-LD logo): the symbol on a
  square tile.
- `public/share-image-en.png` / `share-image-es.png` (1200×630): the White secondary logo artwork with the slogan
  under it in DM Sans, centred.
- The help entries' header: the symbol inline (`CompanySymbolLogo.vue`) in the header's text colour, so it shows in
  both colour modes.

## Service request form and help entries

The brand colours replace Nuxt UI's green and grey (owner, 2026-12-08), as CSS variables in
`app/assets/css/nuxt-ui-pages.css`; the sun/moon switch stays.

| Mode  | Background | Text  | Titles (`h1`–`h6`) | Primary (buttons, links, focus ring) |
| ----- | ---------- | ----- | ------------------ | ------------------------------------ |
| Light | White      | Black | Orange             | Orange                               |
| Dark  | Indigo     | White | Orange             | Orange                               |

- Solid buttons have White labels in both modes (`app/app.config.ts`).
- Muted text and borders are the text colour mixed into the background: dimmed text clears 4.5:1, input borders 3:1.
- Errors: red-700 in light mode (about 6:1 on White), Nuxt UI's red-400 in dark mode (about 6:1 on Indigo).
- **Accepted contrast risks** (owner, 2026-12-08): White on the Orange buttons is 3.5:1 and Orange links are 4.2:1
  on Indigo and 3.5:1 on White, all below AA's 4.5:1 for normal-size text. Orange titles pass AA only as large text
  (24px+, or 18.66px+ bold), and never AAA, which the help entries otherwise aim for.

## Not following the guidelines yet

- **The landing page's h1** types "N2Shader" in Tomorrow under the symbol instead of using the wordmark artwork,
  which the guide forbids (see "Logo"). The owner chose it (2026-12-08), so the name is real text in the h1.

- **The help entries' header** puts the name typed in the heading font beside the symbol, which reads like a
  stand-in for the secondary logo (see "Logo"). Ask the owner whether it should become the secondary logo artwork.
- **The logo's entrance** (content reveal) draws each symbol piece's outline before it fills. The outline only exists
  while it draws (owner's choice, 2026-12-08), but the guide forbids outlines and strokes on the logo.
- **The form's light rays backdrop** is white or grey, not a palette colour.
