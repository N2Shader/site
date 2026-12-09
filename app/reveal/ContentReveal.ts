import { gsap } from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { endContentRevealPending } from './ContentRevealPendingScript'
import type { ContentRevealPart } from './ContentRevealPendingScript'
import { ContentRevealSettings } from './ContentRevealSettings'
import { addLogoNameWipe, addLogoSymbolDrawing } from './LogoReveal'

gsap.registerPlugin(DrawSVGPlugin)

/**
 * The content reveal: the content layer's one-time entrance on page load (GLOSSARY.md). The paper disc grows out of
 * the top-left corner first, then the h1's full-colour symbol draws and fills, the company name wipes open
 * (LogoReveal.ts), then the contact chips and the locale switch wipe open. Loaded lazily (useContentReveal.ts), so
 * GSAP stays out of the first bundle. The description rises in from CSS instead (base.css), painted from the first
 * paint, so the largest text never waits for this file; its rise waits for the disc.
 *
 * Only the disc's scale, the stroke dash, the fill and stroke opacity, and clip-path move.
 * When the reveal ends, the gsap context reverts and every inline style is dropped, so the page is left exactly as
 * prerendered.
 */

// Clip-path insets that hide a chip and open it from its left or its right edge.
const CLIP_HIDDEN_OPENS_RIGHTWARD = 'inset(0% 100% 0% 0%)'
const CLIP_HIDDEN_OPENS_LEFTWARD = 'inset(0% 0% 0% 100%)'
const CLIP_SHOWN = 'inset(0% 0% 0% 0%)'

const findRevealPart = (part: ContentRevealPart) =>
  document.querySelector<HTMLElement>(`[data-content-reveal-part="${part}"]`)

// Each chip wipes open left to right, the way the mono text reads.
const addContactDetailsWipe = (timeline: gsap.core.Timeline, contactDetails: HTMLElement) => {
  const { startAt, durationSeconds, staggerSeconds, ease } = ContentRevealSettings.contactDetails
  timeline.fromTo(
    contactDetails.querySelectorAll('.paper-chip'),
    { clipPath: CLIP_HIDDEN_OPENS_RIGHTWARD },
    { clipPath: CLIP_SHOWN, duration: durationSeconds, stagger: staggerSeconds, ease },
    startAt,
  )
}

// The locale switch sits in the top-right corner, so it wipes open from its right edge, mirroring the contact chips.
const addLocaleSwitchWipe = (timeline: gsap.core.Timeline, localeSwitch: HTMLElement) => {
  const { startAt, durationSeconds, ease } = ContentRevealSettings.localeSwitch
  timeline.fromTo(
    localeSwitch,
    { clipPath: CLIP_HIDDEN_OPENS_LEFTWARD },
    { clipPath: CLIP_SHOWN, duration: durationSeconds, ease },
    startAt,
  )
}

/*
 * The intro: the paper disc (index.vue) grows out of the screen's top-left corner before anything else moves. Its own
 * transform is tweened, so nothing else restyles while it grows.
 */
const addPaperDiscGrow = (timeline: gsap.core.Timeline, paperDisc: HTMLElement) => {
  const { startAt, durationSeconds, ease } = ContentRevealSettings.paperDisc
  timeline.fromTo(
    paperDisc,
    { scale: 0 },
    { scale: 1, duration: durationSeconds, ease },
    startAt,
  )
}

const addRevealParts = (timeline: gsap.core.Timeline) => {
  const paperDisc = findRevealPart('paper-disc')
  const logo = findRevealPart('logo')
  const contactDetails = findRevealPart('contact-details')
  const localeSwitch = findRevealPart('locale-switch')
  if (paperDisc) addPaperDiscGrow(timeline, paperDisc)
  if (logo) {
    addLogoSymbolDrawing(timeline, logo)
    addLogoNameWipe(timeline, logo)
  }
  if (contactDetails) addContactDetailsWipe(timeline, contactDetails)
  if (localeSwitch) addLocaleSwitchWipe(timeline, localeSwitch)
}

/**
 * Plays the content reveal once. The `fromTo` tweens set every part's hidden state as they're created, so ending the
 * pending state right after shows no flash. Anything taking focus (a Tab press, a click) jumps the reveal to its end,
 * so a keyboard user never lands on a link that is still wiped shut. So does a press on the content itself: on iOS a
 * tap on a link doesn't focus it (audit, 2026-12-09). A press on the scene around it only paints. Returns a stop function that ends the reveal and
 * restores the page.
 */
export const playContentReveal = () => {
  let finishRevealOnFocus = () => {}
  const finishRevealOnContentPress = (event: PointerEvent) => {
    if (event.target instanceof Element && event.target.closest('main')) finishRevealOnFocus()
  }
  const revealContext = gsap.context(() => {
    const timeline = gsap.timeline({ onComplete: () => stopContentReveal() })
    addRevealParts(timeline)
    finishRevealOnFocus = () => {
      timeline.progress(1)
    }
  })
  const stopContentReveal = () => {
    document.removeEventListener('focusin', finishRevealOnFocus)
    document.removeEventListener('pointerdown', finishRevealOnContentPress)
    revealContext.revert()
  }
  document.addEventListener('focusin', finishRevealOnFocus)
  document.addEventListener('pointerdown', finishRevealOnContentPress, { passive: true })
  endContentRevealPending()
  return stopContentReveal
}
