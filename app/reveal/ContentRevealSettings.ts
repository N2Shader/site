/**
 * Timings of the content reveal (ContentReveal.ts), in seconds. Each part starts at its own offset from the start of
 * the reveal, not after the part before it ends, so the parts overlap into one staggered entrance.
 */

/*
 * The paper disc grows out of the screen's top-left corner first, as the intro (owner, 2026-12-08); every other part
 * starts once it has finished. base.css delays the description's rise by this plus 0.15s; keep the two in step.
 */
const PAPER_DISC_INTRO_SECONDS = 0.8

export const ContentRevealSettings = {
  // Scales up from the corner; an ease-out, so it opens fast and settles.
  paperDisc: {
    startAt: 0,
    durationSeconds: PAPER_DISC_INTRO_SECONDS,
    ease: 'power3.out',
  },
  // The symbol's pieces (LogoReveal.ts): about 1.35s from the first outline to the last fill.
  logoSymbol: {
    startAt: PAPER_DISC_INTRO_SECONDS,
    // How long one piece's outline takes to draw.
    outlineSeconds: 0.7,
    // The farthest piece from the centre starts this long after the nearest.
    spreadSeconds: 0.45,
    // A piece's fill comes in this long before its outline closes, and takes fillSeconds.
    fillOverlapSeconds: 0.15,
    fillSeconds: 0.35,
    outlineEase: 'power2.inOut',
    fillEase: 'power1.out',
  },
  // The company name (h1 text) wipes open as the symbol finishes.
  logoName: {
    startAt: PAPER_DISC_INTRO_SECONDS + 1,
    durationSeconds: 0.6,
    ease: 'power2.out',
  },
  // The description's rise is a CSS animation from the first paint (base.css), not part of this timeline.
  // The wipes bring elements in, so they ease out: fast at first, settling into place.
  contactDetails: {
    startAt: PAPER_DISC_INTRO_SECONDS + 0.9,
    durationSeconds: 0.6,
    staggerSeconds: 0.1,
    ease: 'power2.out',
  },
  localeSwitch: {
    startAt: PAPER_DISC_INTRO_SECONDS + 1.1,
    durationSeconds: 0.6,
    ease: 'power2.out',
  },
  /*
   * If the reveal hasn't started this long after the first paint (the app's JavaScript failed or is very slow),
   * the page shows the content unrevealed rather than leave it hidden (ContentRevealPendingScript.ts).
   */
  pendingTimeoutMilliseconds: 4000,
} as const
