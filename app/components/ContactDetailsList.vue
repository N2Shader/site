<script setup lang="ts">
// The three contact details: linked email and phone, plain office address (spec, ADR-0003). Each sits on its own
// paper-coloured chip (`.paper-chip`, base.css) and never inverts over the ink, like the locale switch (ADR-0009).
// The chip is on the link itself, not on the `<li>`, so a focused link's plate and ring stay its own.
const contactDetails = useContactDetails()
</script>

<template>
  <ul class="contact-details-list">
    <li>
      <a class="paper-chip" :href="contactDetails.emailHref">{{ contactDetails.email }}</a>
    </li>
    <li>
      <a class="paper-chip" :href="contactDetails.phoneHref">{{ contactDetails.phoneDisplay }}</a>
    </li>
    <li>
      <address class="paper-chip">{{ contactDetails.officeAddress }}</address>
    </li>
  </ul>
</template>

<style scoped>
.contact-details-list {
  display: flex;
  flex-direction: column;
  gap: 0.35em;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--type-small);
  line-height: 1.4;
  /* A long email or address line breaks anywhere instead of widening the one screen. */
  overflow-wrap: anywhere;
}

/* Each chip hugs its own text, pulled back by its padding so the text lines up with the description above. */
.paper-chip {
  display: inline-block;
  margin-inline-start: -0.5em;
}

/*
 * The email and phone links are 44px tall (2.5.5, AAA) wherever the one screen has room for it (owner, 2026-12-09):
 * every screen at least 500px tall. Shorter screens (landscape phones) keep the text's own height, which passes AA's
 * 24px rule (2.5.8) through its spacing exception, so the stack still fits (ADR-0004). The chip is paper on the
 * paper disc, so only the lines' spacing changes; the address gets the same height, so the three lines stay evenly
 * spaced.
 */
@media (min-height: 500px) {
  .paper-chip {
    display: inline-flex;
    align-items: center;
    min-block-size: 44px;
  }
}

address {
  font-style: normal;
}
</style>
