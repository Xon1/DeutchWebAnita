<script setup lang="ts">
import { validateContact, type ContactFields } from '#shared/contact'

const props = defineProps<{ subject: string, email: string }>()
const values = reactive<ContactFields>({ name: '', email: '', subject: props.subject, message: '' })
const errors = ref<Partial<Record<keyof ContactFields, string[]>>>({})
const { busy, submitted, error: submissionError, send } = useFormSubmission()
const form = useTemplateRef<HTMLFormElement>('form')

watch(() => props.subject, (value, previous) => {
  if (values.subject === previous) values.subject = value
})

async function validate() {
  submissionError.value = ''
  errors.value = validateContact(values)
  if (Object.keys(errors.value).length) {
    await nextTick()
    form.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }
  await send('/api/v1/contact', values)
}
</script>

<template>
  <div class="rounded-[1.75rem] border bg-card p-6 shadow-card sm:p-10">
    <div
      v-if="submitted"
      role="status"
      class="space-y-2"
    >
      <h2 class="font-display text-xl font-bold">
        Danke für deine Nachricht!
      </h2>
      <p class="text-muted-foreground">
        Deine Nachricht wurde gesendet.
      </p>
    </div>
    <form
      v-else
      ref="form"
      novalidate
      class="space-y-5"
      @submit.prevent="validate"
      @input="submissionError = ''"
    >
      <h2 class="font-display text-xl font-bold text-foreground">
        Schreib mir eine Nachricht
      </h2>
      <div class="grid gap-5 sm:grid-cols-2">
        <ContactField
          id="c-name"
          v-model="values.name"
          label="Name"
          autocomplete="name"
          :error="errors.name?.[0]"
          required
        />
        <ContactField
          id="c-email"
          v-model="values.email"
          label="E-Mail"
          type="email"
          autocomplete="email"
          :error="errors.email?.[0]"
          required
        />
      </div>
      <ContactField
        id="c-subject"
        v-model="values.subject"
        label="Betreff"
        :error="errors.subject?.[0]"
      />
      <ContactField
        id="c-message"
        v-model="values.message"
        label="Nachricht"
        type="textarea"
        :error="errors.message?.[0]"
        required
      />
      <div class="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SiteButton
          type="submit"
          size="lg"
          :disabled="busy"
        >
          <UIcon name="i-lucide-send" /> {{ busy ? 'Wird gesendet …' : 'Nachricht senden' }}
        </SiteButton>
      </div>
      <p
        v-if="submissionError"
        role="alert"
        class="text-sm text-muted-foreground"
      >
        {{ submissionError }} Du erreichst mich auch per
        <a
          :href="`mailto:${email}`"
          class="font-medium text-primary underline underline-offset-4"
        >E-Mail</a>.
      </p>
    </form>
  </div>
</template>
