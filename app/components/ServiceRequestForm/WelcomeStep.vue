<script setup lang="ts">
import { BRANCHES } from '~/service-request-form/ServiceRequestSteps'

// Welcome, always step 1: the answer picks the branch. Choosing only selects; Next moves on.
</script>

<template>
  <ServiceRequestFormChoiceAnswerField field-name="projectType" :option-values="BRANCHES" is-required />
</template>
