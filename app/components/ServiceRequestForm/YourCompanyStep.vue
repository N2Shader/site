<script setup lang="ts">
// Your company, step 3 of the creative website branch.
</script>

<template>
  <div class="flex flex-col gap-5">
    <ServiceRequestFormTextAnswerField field-name="companyName" autocomplete="organization" is-required />
    <ServiceRequestFormTextAnswerField field-name="companyActivity" is-required />
    <ServiceRequestFormTextAnswerField field-name="existingSite" is-multiline />
  </div>
</template>
