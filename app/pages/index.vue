<script setup lang="ts">
// The landing page's content layer: everything here is prerendered and indexable (ADR-0001).
// `oneScreen`: app.vue mounts the background scene and locks the page to one screen (ADR-0004).
definePageMeta({ oneScreen: true })
const { t } = useI18n()
const siteConfig = useSiteConfig()
useSearchAndShareMeta({
  // The company name alone, the same in both locales (owner's choice, landing-page ticket 03).
  readTitle: () => siteConfig.name,
  // A shorter text than the page's description, so search results don't cut it (owner, 2026-12-09); Spanish links to
  // its description, which is already short enough.
  readDescription: () => t('landingPage.metaDescription'),
})
useOrganizationSchema()
// The parts the content reveal animates carry `data-content-reveal-part` (app/reveal/ContentReveal.ts).
useContentReveal()
const landingContent = useTemplateRef<HTMLElement>('landingContent')
const { paperDiscAttributes } = usePaperDiscRadius(landingContent)
</script>

<template>
  <div class="landing-page" v-bind="paperDiscAttributes">
    <div class="landing-page__paper-disc" data-content-reveal-part="paper-disc" aria-hidden="true" />
    <main ref="landingContent" class="landing-page__content content-layer">
      <h1 class="landing-page__company-name paper-chip" data-content-reveal-part="logo">
        <CompanyFullColourSymbol />
        <span class="landing-page__company-name-text" data-logo-part="name">N2Shader</span>
      </h1>
      <p class="landing-page__description" data-content-reveal-part="description">{{ t('landingPage.description') }}</p>
      <ContactDetailsList class="landing-page__contact-details" data-content-reveal-part="contact-details" />
    </main>
  </div>
</template>

<style scoped>
/*
 * Sized by the content block it holds, so the plain box below 768px can take its size. Positioned without a z-index,
 * so the disc's own z-index places it in the root stacking context, over the scene. It sets the disc's radius
 * (`--paper-disc-radius`, usePaperDiscRadius.ts), which the disc inherits.
 */
.landing-page {
  position: relative;
  width: fit-content;
  max-inline-size: min(100%, 44rem);
}

/*
 * The paper disc (owner, 2026-12-08): one paper-coloured quarter circle centred on the screen's top-left corner,
 * behind the whole content block, instead of a separate plate behind each part. Its radius is measured in the browser
 * (usePaperDiscRadius.ts) to the farthest visible content plus one stack gap, so it wraps the content tightly, and
 * it's only drawn once measured. The Orange ring is its own border on the curved edge, inside the radius. Orange on
 * White and on Indigo are approved pairs for borders (design.md). It reaches back over the safe-area insets to the
 * real corner, where the radius is measured from. z-index -1 puts it in the root stacking context after the
 * background scene (also -1, earlier in the DOM), so it covers the ink and sits under the content. Pointer events
 * pass through to the brush. A real element rather than a ::before, so the content reveal can scale it directly
 * (ContentReveal.ts) instead of through a variable that would restyle the whole content block every frame.
 */
.landing-page__paper-disc {
  position: absolute;
  top: calc(-1 * env(safe-area-inset-top, 0px));
  left: calc(-1 * env(safe-area-inset-left, 0px));
  z-index: -1;
  width: var(--paper-disc-radius);
  height: var(--paper-disc-radius);
  /* The content reveal's intro grows it from the corner (ContentReveal.ts). */
  transform-origin: 0 0;
  border: 0 solid var(--brand-orange);
  border-right-width: var(--paper-disc-ring-width);
  border-bottom-width: var(--paper-disc-ring-width);
  border-bottom-right-radius: 100%;
  background-color: var(--paper);
  pointer-events: none;
}

@media (min-width: 768px) {
  .landing-page:not([data-paper-disc-measured]) .landing-page__paper-disc {
    display: none;
  }
}

/*
 * Below 768px, a plain box instead of the disc (owner, 2026-12-08), drawn from the first paint: a band across the
 * screen's full width, from the top down to the content block's bottom, and the Orange ring becomes its bottom border.
 * Its right border sits just past the screen's edge, where the one-screen lock hides it.
 */
@media (max-width: 767.98px) {
  .landing-page__paper-disc {
    width: calc(100vw + var(--paper-disc-ring-width));
    height: calc(100% + env(safe-area-inset-top, 0px) + var(--paper-disc-ring-width));
    border-bottom-right-radius: 0;
  }
}

/* One block stacked in the top-left corner; the top-right corner is kept for the locale switch (ticket 02). */
.landing-page__content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-stack);
  max-block-size: 100%;
  /* Clip, not hide: focusing a clipped link can't scroll the locked page (ADR-0004). */
  overflow: clip;
  max-inline-size: min(100%, 44rem);
  padding: var(--space-edge);
}

/*
 * The heading: the full-colour symbol centred above the company name as text in Tomorrow, laid out like the primary
 * logo (owner, 2026-12-08). The proportions follow the primary logo artwork: the symbol takes about 69% of the
 * heading's height, the name's letters about 23%. The name is in the logo's Black. The heading is a paper chip; on the
 * paper disc it needs no plate, so the chip's padding goes.
 */
.landing-page__company-name {
  --company-symbol-size: calc(var(--masthead-height) * 0.69);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: calc(var(--masthead-height) * 0.07);
  margin: 0;
  padding: 0;
  color: var(--brand-black);
  font-size: calc(var(--masthead-height) * 0.3);
  font-weight: 600;
  line-height: 1;
}

.landing-page__company-name-text {
  white-space: nowrap;
}

.landing-page__description {
  margin: 0;
  /*
   * Wide enough that the paragraph takes four lines (en) or three (es) on a 568×320 landscape phone, so the whole
   * stack is about 255px tall there with the symbol and the name in the h1 (worked out from the tokens, not yet seen in
   * a browser), and under AAA's 80 characters per line (1.4.8).
   */
  max-inline-size: 60ch;
  font-size: var(--type-body);
  line-height: 1.35;
  /* `pretty`, not `balance`: browsers stop balancing after a few lines. */
  text-wrap: pretty;
}

.landing-page__contact-details {
  margin-block-start: var(--space-stack);
}
</style>
