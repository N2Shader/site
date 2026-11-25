<script setup lang="ts">
// Above Send after a failed send (a network error, a timeout or a non-2xx response, ticket 08): pressing Send again
// retries, and the contact email is the way round it. Every answer stays. The message takes focus (`tabindex="-1"`),
// so screen readers read it, and the next Tab reaches the email link, then Back and Send.
const contactDetails = useContactDetails()
const sendErrorMessage = useTemplateRef<HTMLParagraphElement>('sendErrorMessage')

const focusSendErrorMessage = () => sendErrorMessage.value?.focus()

defineExpose({ focusSendErrorMessage })
</script>

<template>
  <p ref="sendErrorMessage" tabindex="-1" class="text-sm text-error">
    <i18n-t keypath="serviceRequestForm.sendError">
      <template #email>
        <a :href="contactDetails.emailHref" class="underline">{{ contactDetails.email }}</a>
      </template>
    </i18n-t>
  </p>
</template>
