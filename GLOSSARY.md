# N2Shader site

The public one-screen landing page that introduces the company N2Shader and tells visitors how to reach it.

## Page

**Landing page**:
The single screen of the site, in one locale. The only other pages are the help entries and the service request form.
_Avoid_: Home, homepage, index

**Help entry**:
A how-to article for the owner's clients at `/help/<slug>` (Spanish at `/help/<slug>/es`, same slug), written in Markdown in `content/help/<locale>/` (ADR-0010). Every entry has both languages. An entry is only published once its front matter says `public: true`. It scrolls, has no background scene, and is laid out like the Nuxt docs: a header linking home, the dark-mode switch and a side navigation listing every entry. There's no help index page.
_Avoid_: Doc, post, article page

**Service request form**:
The page at `/form/service` where a prospective client describes the project they want, one step at a time, and sends it to N2Shader through Netlify Forms (ADR-0012). English only, styled with Nuxt UI (ADR-0011), not linked from the landing page yet.
_Avoid_: Contact form, form builder, survey, questionnaire

**Step**:
One screen of the service request form, with its own heading and a few questions. Welcome is always the first step.
_Avoid_: Page, section, group, slide

**Branch**:
The path through the steps that the answer on Welcome picks: "creative website" (Feeling, Your company, Guidelines, Instructions, Anything else) or "custom project" (Your idea). Sent as `projectType`.
_Avoid_: Flow, track, mode

**Step indicator**:
The "Step N of M" text and progress bar above each step. M is the total for the chosen branch, so on Welcome it shows only "Step 1" until a branch is picked.
_Avoid_: Breadcrumb, stepper, progress

**Thank-you screen**:
What replaces the service request form's steps once the request is sent: a heading and a short message. A reload after it starts again at Welcome.
_Avoid_: Success page, confirmation, done step

**Dark-mode switch**:
The sun/moon button in the service request form's top-right corner and in the help entries' header. The page follows the device's light or dark setting until the visitor clicks it; each click then swaps light and dark, and the choice is remembered.
_Avoid_: Theme toggle, colour mode button, night mode

**Content layer**:
Everything on the landing page that carries meaning: company name, logo, description, contact details and the locale switch.
_Avoid_: Foreground, UI, overlay

**Background scene**:
The decorative ink painting behind the content layer, which visitors paint by moving the pointer. It carries no information.
_Avoid_: Canvas, hero, background animation

**Fallback backdrop**:
The static image or gradient shown behind the content layer before the background scene appears, or instead of it when it can't run.
_Avoid_: Placeholder, poster, loading screen

**Consent banner**:
The small box at the bottom right that asks the visitor to accept or reject Google Analytics cookies. Once they choose, it shrinks to a "Cookies" button that reopens it. Not part of the content layer.
_Avoid_: Cookie popup, cookie notice, GDPR banner

**Still frame**:
The background scene as clean paper with no ink, shown to visitors who ask their device for reduced motion.
_Avoid_: Paused scene, static mode

**Content reveal**:
The content layer's one-time entrance when the page first loads: the paper disc grows out of the screen's top-left corner first, as the intro; then the full-colour symbol draws its outlines from the centre outwards and fills in, the company name under it wipes open, the description rises in just after the logo starts, then the contact chips and the locale switch wipe open. Plays once per visit (later loads in the same tab skip it); skipped for reduced motion.
_Avoid_: Intro animation, text intro, page transition

## Background scene

**Paper**:
The textured sheet in the brand's Secondary colour (design.md) that fills the background scene and takes the ink.
_Avoid_: Canvas, sheet, surface

**Ink**:
The only colour in the background scene: the brand's Primary navy (design.md), or a paler tint of it where it's thin. It runs wet, soaks into the paper, dries and fades away.
_Avoid_: Paint, pigment, colour

**Brush**:
The invisible tool that follows the visitor's pointer and lays ink while it moves: a solid core with a paler edge. The faster it moves, the thinner its line, never the lighter. It runs dry on long strokes. The ink icons have a brush of their own, so both can paint at once.
_Avoid_: Cursor, pen, stroke tool

**Eraser**:
What the visitor's pointer becomes while its right button is held down on the bare page: a soft round tip, bigger than the brush, that wipes water and ink back to clean paper. Mouse and pen only.
_Avoid_: Rubber, clear tool, undo

**Ink icon**:
A Lucide line icon that draws itself every few seconds with its own brush, somewhere the paper disc doesn't cover, with a thinner steady line than the visitor's brush, which keeps painting meanwhile. Decorative, like the rest of the background scene: never content.
_Avoid_: Doodle, stamp, sticker, prototype icon

## Company

**Company name**:
"N2Shader", written with that exact capitalisation (lowercase only in the domain and email address).
_Avoid_: n2Shader, n2shader, N2S

**Slogan**:
The first sentence of the description, used as the JSON-LD `slogan` and on the share image. Not shown on the page.
_Avoid_: Tagline, description, subtitle

**Share image**:
The 1200×630 PNG, one per locale, that link previews show when someone shares the landing page or the service request form (Open Graph and X cards; the form uses the English one).
_Avoid_: OG image, social card, thumbnail

**Description**:
The paragraph under the company name saying what N2Shader does. The meta description, the JSON-LD and llms.txt use it too.
_Avoid_: Slogan, summary, about

**Contact details**:
The three ways to reach N2Shader shown on the page: one email address, one phone number and one postal address.
_Avoid_: Contacts, contact info, contact section

**Office address**:
Where N2Shader is based: town, county and country on one line (Haworth, West Yorkshire, England), no street. Clients don't visit it.
_Avoid_: Location, store, headquarters

**Public profiles**:
N2Shader's accounts on other sites (LinkedIn, GitHub, etc.). They aren't shown on the page.
_Avoid_: Socials, social links

## Locales

**Locale**:
One language version of the landing page: English (the default) or Spanish.
_Avoid_: Language version, translation, i18n

**Locale switch**:
The small link that moves a visitor between the English and Spanish landing pages. It shows the other locale's flag and two-letter code ("EN", "ES") on a paper-coloured chip.
_Avoid_: Language picker, language selector, toggle
