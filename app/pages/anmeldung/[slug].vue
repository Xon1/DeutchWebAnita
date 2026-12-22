<script setup lang="ts">
import { z } from 'zod'
import { registrationInput } from '#shared/platform-schema'
import { formatCourseDate, groupAvailability, scheduleSummary, type PublicCourse } from '#shared/catalog'

definePageMeta({ key: route => route.path })
const route = useRoute()
const privacyNoticeVersion = useRuntimeConfig().public.privacyNoticeVersion
const { data, status, error, refresh } = await useFetch<{ course: PublicCourse }>(() => '/api/v1/courses/' + encodeURIComponent(String(route.params.slug)))
const course = computed(() => data.value?.course)
const { busy, submitted, error: submissionError, send } = useFormSubmission()
const values = reactive({ firstName: '', lastName: '', email: '', phone: '', message: '', privacyAccepted: false, groupId: '' })
const errors = ref<Record<string, string>>({})
const chosen = computed(() => course.value?.groups.find(group => group.id === values.groupId))
const form = useTemplateRef<HTMLFormElement>('form')
const labels: Record<string, string> = {
  firstName: 'Bitte gib deinen Vornamen ein.',
  lastName: 'Bitte gib deinen Nachnamen ein.',
  email: 'Bitte gib eine gültige E-Mail-Adresse ein.',
  phone: 'Bitte gib eine gültige Telefonnummer ein.',
  privacyAccepted: 'Bitte bestätige den Datenschutzhinweis.',
  groupId: 'Bitte wähle eine Gruppe.',
  message: 'Die Nachricht darf höchstens 4.000 Zeichen enthalten.',
}

watch([course, () => route.query.gruppe], ([selected, group]) => {
  values.groupId = selected?.groups.find(option => option.id === group)?.id ?? ''
}, { immediate: true })

if (import.meta.server && error.value?.statusCode === 404) setResponseStatus(404)
useSeoMeta({ title: 'Kursanmeldung | Deutsch mit Anita', robots: 'noindex' })

async function submit() {
  if (!course.value || !privacyNoticeVersion) return
  const result = registrationInput.omit({ submissionKey: true }).safeParse({
    ...values, groupId: values.groupId || null, courseSlug: course.value.slug, privacyNoticeVersion,
  })
  errors.value = {}
  if (!result.success) {
    submissionError.value = z.flattenError(result.error).formErrors[0] ?? ''
    for (const field of Object.keys(z.flattenError(result.error).fieldErrors)) errors.value[field] = labels[field] ?? 'Bitte prüfe diese Angabe.'
  }
  if (course.value.type === 'gruppe' && !chosen.value) errors.value.groupId = labels.groupId!
  if (!result.success || Object.keys(errors.value).length) {
    await nextTick()
    form.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }
  await send('/api/v1/registration', result.data)
}
</script>

<template>
  <section class="container-page py-12 md:py-20">
    <NuxtLink
      :to="course ? '/kurse/' + course.slug : '/kurse'"
      class="mb-6 inline-flex items-center gap-2 text-sm text-primary"
    >
      <UIcon name="i-lucide-arrow-left" /> Zurück zum Kurs
    </NuxtLink>
    <div
      v-if="status === 'pending'"
      role="status"
    >
      Kurs wird geladen …
    </div>
    <SiteEmptyState
      v-else-if="error || !course"
      title="Kurs nicht verfügbar"
      description="Bitte prüfe die aktuellen Kurse oder versuche es erneut."
    >
      <SiteButton
        v-if="error?.statusCode !== 404"
        @click="refresh()"
      >
        Erneut versuchen
      </SiteButton>
    </SiteEmptyState>
    <div
      v-else
      class="grid items-start gap-8 lg:grid-cols-[1fr_1.5fr]"
    >
      <aside class="rounded-2xl border bg-surface-soft p-6">
        <p class="eyebrow">
          Kursanmeldung
        </p>
        <h1 class="mt-3 text-3xl font-bold">
          {{ course.title }}
        </h1>
        <p class="mt-3 text-sm text-muted-foreground">
          {{ course.shortDescription }}
        </p>
        <p
          v-if="chosen"
          class="mt-5 text-sm"
        >
          {{ chosen.name }} · {{ formatCourseDate(chosen.startDate) }}<br>
          {{ scheduleSummary(chosen.sessions) }}
        </p>
      </aside>
      <div class="rounded-2xl border bg-card p-6 shadow-card sm:p-8">
        <div
          v-if="submitted"
          role="status"
        >
          <h2 class="text-xl font-bold">
            Vielen Dank für deine Anfrage!
          </h2>
          <p class="mt-3 text-muted-foreground">
            Deine Anfrage ist angekommen. Du erhältst eine Rückmeldung, sobald sie bearbeitet wurde. Ein Kursplatz ist erst nach Bestätigung verbindlich.
          </p>
        </div>
        <div v-else-if="!privacyNoticeVersion || (course.type === 'gruppe' && !course.groups.length)">
          <h2 class="text-xl font-bold">
            Anmeldung derzeit nicht verfügbar
          </h2>
          <p class="mt-3 text-muted-foreground">
            Bei Fragen zum Kurs kannst du Anita direkt kontaktieren.
          </p>
          <SiteButton
            class="mt-4"
            :to="{ path: '/kontakt', query: { kurs: course.slug } }"
          >
            Kontakt
          </SiteButton>
        </div>
        <form
          v-else
          ref="form"
          class="space-y-5"
          novalidate
          @submit.prevent="submit"
        >
          <h2 class="text-xl font-bold">
            Anfrage senden
          </h2>
          <div v-if="course.type === 'gruppe'">
            <label
              for="group-choice"
              class="text-sm font-semibold"
            >Gruppe</label>
            <select
              id="group-choice"
              v-model="values.groupId"
              class="mt-1 w-full rounded-md border bg-card p-3"
              :aria-invalid="Boolean(errors.groupId)"
              :aria-describedby="errors.groupId ? 'group-error' : undefined"
            >
              <option value="">
                Bitte wählen
              </option>
              <option
                v-for="group in course.groups"
                :key="group.id"
                :value="group.id"
              >
                {{ group.name }} · {{ formatCourseDate(group.startDate) }}{{ groupAvailability(group)?.tone === 'muted' ? ' · Warteliste' : '' }}
              </option>
            </select>
            <p
              v-if="errors.groupId"
              id="group-error"
              class="mt-1 text-sm text-red-700"
            >
              {{ errors.groupId }}
            </p>
            <p
              v-if="groupAvailability(chosen)?.tone === 'muted'"
              class="mt-2 text-sm text-muted-foreground"
            >
              Diese Gruppe ist voll. Du kannst eine Anfrage für die Warteliste senden.
            </p>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <ContactField
              id="r-first"
              v-model="values.firstName"
              label="Vorname"
              autocomplete="given-name"
              :error="errors.firstName"
              required
            />
            <ContactField
              id="r-last"
              v-model="values.lastName"
              label="Nachname"
              autocomplete="family-name"
              :error="errors.lastName"
              required
            />
            <ContactField
              id="r-email"
              v-model="values.email"
              label="E-Mail"
              type="email"
              autocomplete="email"
              :error="errors.email"
              required
            />
            <ContactField
              id="r-phone"
              v-model="values.phone"
              label="Telefon"
              type="tel"
              autocomplete="tel"
              :error="errors.phone"
              required
            />
          </div>
          <ContactField
            id="r-message"
            v-model="values.message"
            label="Nachricht (optional)"
            type="textarea"
            :error="errors.message"
          />
          <label class="flex items-start gap-3 text-sm">
            <input
              v-model="values.privacyAccepted"
              type="checkbox"
              class="mt-1"
              :aria-invalid="Boolean(errors.privacyAccepted)"
              :aria-describedby="errors.privacyAccepted ? 'privacy-error' : undefined"
            >
            <span>Ich habe die <NuxtLink
              to="/datenschutz"
              target="_blank"
              rel="noopener"
              class="underline"
            >Datenschutzerklärung</NuxtLink> gelesen.</span>
          </label>
          <p
            v-if="errors.privacyAccepted"
            id="privacy-error"
            class="text-sm text-red-700"
          >
            {{ errors.privacyAccepted }}
          </p>
          <p
            v-if="submissionError"
            role="alert"
            class="text-sm text-red-700"
          >
            {{ submissionError }}
          </p>
          <SiteButton
            type="submit"
            :disabled="busy"
          >
            {{ busy ? 'Wird gesendet …' : 'Anfrage senden' }}
          </SiteButton>
        </form>
      </div>
    </div>
  </section>
</template>
