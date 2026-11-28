<script setup lang="ts">
import { buildNetlifyDetectionFormHtml } from '~/service-request-form/ServiceRequestSubmission'

// The hidden `service-request` form that Netlify reads in the deployed HTML (ADR-0012, ticket 08), with every field
// of both branches. Netlify's deploy rewrites a form it detects (drops `data-netlify`, adds a `form-name` input), so
// the form is this wrapper's innerHTML, which Vue never hydrates: the rewrite can't cause a hydration mismatch. The
// form has `hidden`, so nobody sees or reaches it. The wrapper has `hidden` too: on the page it's a child of the
// centring grid, and a shown (even empty) wrapper made a second grid row that pulled the card above the centre.
const NETLIFY_DETECTION_FORM_HTML = buildNetlifyDetectionFormHtml()
</script>

<template>
  <div hidden v-html="NETLIFY_DETECTION_FORM_HTML" />
</template>
