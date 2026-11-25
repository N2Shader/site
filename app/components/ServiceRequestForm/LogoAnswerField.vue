<script setup lang="ts">
import { LOGO_FILE_TYPES } from '~/service-request-form/ServiceRequestValidation'

// The Guidelines step's optional logo: one file in Nuxt UI's UFileUpload dropzone (owner, 2026-11-24). The real
// `<input type="file">` is hidden inside it, so the field label (the question) labels that input, and the dropzone,
// a role="button" box, is named by its own text: what to do, then which files are accepted. The file isn't kept in
// sessionStorage (ticket 06).
//
// Errors (wrong type, over 7 MB) show on Next like every other answer. Nuxt UI drops a dragged file that `accept`
// doesn't list without a word, so a rejected drop is kept as the answer instead, and Next says why it can't be sent
// (owner, 2026-11-24). UFormField ties the hint and the error to the hidden input, which nobody reaches, so the
// dropzone, the control keyboard and screen-reader users land on, gets the same `aria-describedby`.
//
// A long file name in the preview is cut in the middle, not at the end, so its start and its extension stay visible
// ("Northwind-Industries-br…approved.pdf"); the full name is in the title (owner, 2026-11-24, ticket 03's /break-ui).
// The whole name stays in the text, so screen readers read all of it.
const LOGO_ACCEPT = LOGO_FILE_TYPES.join(',')
const FILE_NAME_KEPT_END_LENGTH = 12

// Code points, not UTF-16 units, so an emoji in the name is never split in two.
const splitFileNameForMiddleTruncation = (fileName: string) => {
  const fileNameCharacters = Array.from(fileName)
  const keptEndLength = fileNameCharacters.length > FILE_NAME_KEPT_END_LENGTH * 2 ? FILE_NAME_KEPT_END_LENGTH : 0
  return {
    truncatedStart: fileNameCharacters.slice(0, fileNameCharacters.length - keptEndLength).join(''),
    keptEnd: fileNameCharacters.slice(fileNameCharacters.length - keptEndLength).join(''),
  }
}

const answers = injectServiceRequestAnswers()
const { readFieldCopy, readOptionalFieldCopy } = useServiceRequestFormCopy()
const shownErrorMessage = useShownAnswerErrorMessage('logo')
const fileUpload = useTemplateRef('fileUpload')

const keepRejectedDropAsLogo = (rejectedFiles: File[]) => {
  answers.logo = rejectedFiles[0] ?? null
}

const copyFileInputDescriptionToDropzone = () => {
  const fileInputDescription = fileUpload.value?.inputRef?.getAttribute('aria-describedby')
  const dropzone = fileUpload.value?.dropzoneRef
  if (fileInputDescription) dropzone?.setAttribute('aria-describedby', fileInputDescription)
  else dropzone?.removeAttribute('aria-describedby')
}

onMounted(copyFileInputDescriptionToDropzone)
watch(shownErrorMessage, copyFileInputDescriptionToDropzone, { flush: 'post' })
</script>

<template>
  <UFormField
    name="logo"
    :label="readFieldCopy('logo', 'label')"
    :description="readOptionalFieldCopy('logo', 'hint')"
    :error="shownErrorMessage"
  >
    <UFileUpload
      ref="fileUpload"
      v-model="answers.logo"
      name="logo"
      :accept="LOGO_ACCEPT"
      :label="readFieldCopy('logo', 'dropzoneLabel')"
      :description="readFieldCopy('logo', 'acceptedFiles')"
      class="w-full"
      @reject="keepRejectedDropAsLogo"
    >
      <template #file-name="{ file }">
        <span class="flex min-w-0" :title="file.name">
          <span class="truncate">{{ splitFileNameForMiddleTruncation(file.name).truncatedStart }}</span>
          <span class="shrink-0">{{ splitFileNameForMiddleTruncation(file.name).keptEnd }}</span>
        </span>
      </template>
    </UFileUpload>
  </UFormField>
</template>
