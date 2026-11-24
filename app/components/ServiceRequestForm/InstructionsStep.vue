<script setup lang="ts">
import { EDITABILITY_OPTIONS } from '~/service-request-form/ServiceRequestSteps'

// Instructions, step 5 of the creative website branch.
</script>

<template>
  <div class="flex flex-col gap-5">
    <ServiceRequestFormTextAnswerField field-name="sections" is-multiline is-required />
    <ServiceRequestFormTextAnswerField field-name="integrations" is-multiline />
    <ServiceRequestFormChoiceAnswerField field-name="editability" :option-values="EDITABILITY_OPTIONS" is-required />
  </div>
</template>
