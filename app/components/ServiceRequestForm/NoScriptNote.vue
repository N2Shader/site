<script setup lang="ts">
// Shown only without JavaScript: the form needs it, so the note says so and gives the contact email from the locale
// messages (ticket 07). With JavaScript on, the browser keeps a <noscript>'s content as one text node, so its children
// would never match Vue's during hydration. The note is the element's innerHTML instead, which Vue doesn't hydrate.
// The copy is escaped, and the email link is put in where the message's {email} placeholder was.
const EMAIL_PLACEHOLDER = '\u0000email\u0000'

const escapeHtml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

const { t } = useI18n()
const contactDetails = useContactDetails()

const noScriptNoteHtml = computed(() => {
  const { email, emailHref } = contactDetails.value
  const emailLink = `<a href="${escapeHtml(emailHref)}" class="underline">${escapeHtml(email)}</a>`
  const noteText = escapeHtml(t('serviceRequestForm.noScriptNote', { email: EMAIL_PLACEHOLDER }))
  return `<p class="rounded-md border border-default p-3 text-sm">${noteText.replace(EMAIL_PLACEHOLDER, emailLink)}</p>`
})
</script>

<template>
  <noscript v-html="noScriptNoteHtml" />
</template>
