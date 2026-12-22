<script setup lang="ts">
import type { Registration } from '#shared/platform-results'
import { requestChange, requestStatus } from '#shared/platform-schema'

const props = defineProps<{ requestId: string }>()
const emit = defineEmits<{ close: [], saved: [] }>()
const path = 'requests/' + props.requestId
const { data, status, refresh } = useAdminData<Registration>(path)
const { busy, failure, command } = useAdminCommand()
const confirmation = ref(false)
const notice = ref('')
const copyFailure = ref(false)
const note = ref('')
const current = ref(requestStatus.parse('neu'))
const labels = requestStatus.options.map(value => ({ value, label: adminStatuses[value]! }))
watch(data, (entry) => {
  if (!entry) return
  note.value = entry.internal_note ?? ''
  current.value = requestStatus.catch('neu').parse(entry.status)
}, { immediate: true })

async function save() {
  if (!data.value) return
  const validated = requestChange.safeParse({ expectedUpdatedAt: data.value.updated_at, status: current.value, internalNote: note.value || null })
  if (!validated.success) {
    failure.value = 'Bitte prüfe Status und interne Notiz.'
    return
  }
  const result = await command<Registration>(path, 'PATCH', validated.data)
  if (!result) return
  data.value = result.result
  notice.value = 'Reservierung gespeichert.'
  emit('saved')
}

async function anonymize() {
  if (!data.value) return
  const result = await command<Registration>(path + '/anonymize', 'POST', { expectedUpdatedAt: data.value.updated_at })
  if (!result) return
  data.value = result.result
  confirmation.value = false
  notice.value = 'Personenbezogene Daten wurden entfernt.'
  emit('saved')
}

async function copy(email: string) {
  try {
    await navigator.clipboard.writeText(email)
    notice.value = 'E-Mail-Adresse kopiert.'
    copyFailure.value = false
  }
  catch {
    copyFailure.value = true
  }
}
</script>

<template>
  <USlideover
    :open="true"
    title="Reservierung"
    :description="data ? registrationOffer(data).title : 'Details'"
    :ui="{ content: 'max-w-xl' }"
    @update:open="value => !value && !busy && emit('close')"
  >
    <template #body>
      <AdminLoad
        :status="status"
        @retry="refresh()"
      >
        <div
          v-if="data"
          class="space-y-5 text-sm"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <h2 class="text-xl font-bold">
                {{ registrationName(data) }}
              </h2><p class="mt-1 text-muted-foreground">
                {{ registrationOffer(data).group }} · {{ adminDate(data.created_at) }}
              </p>
            </div><AdminStatus :status="data.status" />
          </div>
          <div class="flex flex-wrap gap-2">
            <UButton
              v-if="data.email"
              :to="'mailto:' + data.email"
              icon="i-lucide-mail"
              variant="outline"
              class="break-all"
            >
              {{ data.email }}
            </UButton>
            <UButton
              v-if="data.email"
              icon="i-lucide-copy"
              aria-label="E-Mail kopieren"
              variant="ghost"
              @click="copy(data.email)"
            />
            <UButton
              v-if="data.phone"
              :to="'tel:' + data.phone.replace(/[^+0-9]/g, '')"
              icon="i-lucide-phone"
              variant="outline"
            >
              {{ data.phone }}
            </UButton>
          </div>
          <p
            v-if="copyFailure"
            role="alert"
          >
            Die E-Mail-Adresse konnte nicht kopiert werden.
          </p>
          <p
            v-if="data.waitlisted_at"
            class="text-gold-foreground"
          >
            Auf Warteliste seit {{ adminDate(data.waitlisted_at) }}.
          </p>
          <p
            v-if="data.message"
            class="whitespace-pre-wrap break-words rounded-lg border bg-surface-soft p-4"
          >
            {{ data.message }}
          </p>
          <form
            v-if="!data.anonymized_at"
            class="space-y-4 border-t pt-4"
            @submit.prevent="save"
          >
            <UFormField label="Status">
              <USelect
                v-model="current"
                :items="labels"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Interne Notiz">
              <UTextarea
                v-model="note"
                maxlength="4000"
                :rows="5"
                class="w-full"
              />
            </UFormField>
            <div class="flex flex-wrap gap-3">
              <UButton
                type="submit"
                :loading="busy"
                icon="i-lucide-save"
              >
                Speichern
              </UButton><UButton
                type="button"
                variant="ghost"
                color="error"
                :disabled="busy"
                @click="confirmation = true"
              >
                Personendaten entfernen
              </UButton>
            </div>
          </form>
          <div
            v-if="confirmation"
            class="rounded-lg border border-red-200 p-4"
          >
            <p>Die Personendaten werden unwiderruflich entfernt. Ein bestätigter Platz wird wieder frei.</p>
            <div class="mt-3 flex gap-2">
              <UButton
                color="error"
                :loading="busy"
                @click="anonymize"
              >
                Entfernen
              </UButton><UButton
                variant="outline"
                :disabled="busy"
                @click="confirmation = false"
              >
                Abbrechen
              </UButton>
            </div>
          </div>
          <p
            v-if="failure"
            role="alert"
            class="text-red-700"
          >
            {{ failure }} <button
              type="button"
              class="underline"
              @click="refresh()"
            >
              Neu laden
            </button>
          </p>
          <p
            v-if="notice"
            role="status"
            class="text-success"
          >
            {{ notice }}
          </p>
        </div>
      </AdminLoad>
    </template>
  </USlideover>
</template>
