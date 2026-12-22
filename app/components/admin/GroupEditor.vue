<script setup lang="ts">
import { groupInput } from '#shared/platform-schema'
import { weekdayLabel } from '#shared/catalog'
import { groupPayload, type AdminListedGroup } from '~/utils/courseEditor'

const props = defineProps<{ courseId: string, group?: AdminListedGroup }>()
const emit = defineEmits<{ close: [], saved: [] }>()
const values = reactive(groupPayload(props.group))
const { busy, failure, command } = useAdminCommand()
const validation = ref('')
const confirmArchive = ref(false)
const days = Array.from({ length: 7 }, (_, index) => ({ value: index + 1, label: weekdayLabel(index + 1) }))
const open = computed({
  get: () => true,
  set: (value) => {
    if (!value && !busy.value) emit('close')
  },
})
const path = 'courses/' + props.courseId + '/groups'

async function save() {
  validation.value = ''
  const parsed = groupInput.safeParse({
    ...values, startsOn: values.startsOn || null, endsOn: values.endsOn || null,
    capacity: values.capacity || null, sessions: values.sessions.map(session => ({ ...session, end: session.end || null })),
  })
  if (!parsed.success) {
    validation.value = 'Bitte prüfe Gruppenname, Kapazität, Datum und Unterrichtszeiten.'
    return
  }
  if (await command(props.group ? path + '/' + props.group.id : path, props.group ? 'PUT' : 'POST', parsed.data)) emit('saved')
}

async function archive() {
  if (props.group && await command(path + '/' + props.group.id, 'DELETE')) emit('saved')
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="group ? 'Gruppe bearbeiten' : 'Neue Gruppe planen'"
    :ui="{ content: 'max-w-2xl' }"
  >
    <template #body>
      <form
        id="group-editor"
        class="space-y-5"
        novalidate
        @submit.prevent="save"
      >
        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField
            label="Gruppenname"
            required
          >
            <UInput
              v-model="values.name"
              maxlength="160"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Status">
            <USelect
              v-model="values.status"
              :items="[{ value: 'entwurf', label: 'Entwurf' }, { value: 'offen', label: 'Offen' }, ...(group?.status === 'archiviert' ? [{ value: 'archiviert', label: 'Archiviert' }] : [])]"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Beginn">
            <input
              v-model="values.startsOn"
              aria-label="Beginn"
              type="date"
              class="admin-input"
            >
          </UFormField>
          <UFormField label="Ende">
            <input
              v-model="values.endsOn"
              aria-label="Ende"
              type="date"
              class="admin-input"
            >
          </UFormField>
          <UFormField label="Kapazität">
            <input
              v-model.number="values.capacity"
              aria-label="Kapazität"
              type="number"
              min="1"
              class="admin-input"
            >
          </UFormField>
        </div>
        <div>
          <h3 class="mb-3 text-sm font-semibold">
            Wöchentliche Unterrichtszeiten
          </h3>
          <div
            v-for="(session, index) in values.sessions"
            :key="index"
            class="mb-3 grid grid-cols-[1fr_1fr_auto] items-end gap-2 sm:grid-cols-[1.4fr_1fr_1fr_auto]"
          >
            <UFormField
              label="Wochentag"
              class="col-span-3 sm:col-span-1"
            >
              <USelect
                v-model="session.weekday"
                :items="days"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Von">
              <input
                v-model="session.start"
                aria-label="Von"
                type="time"
                class="admin-input"
              >
            </UFormField>
            <UFormField label="Bis">
              <input
                v-model="session.end"
                aria-label="Bis"
                type="time"
                class="admin-input"
              >
            </UFormField>
            <UButton
              icon="i-lucide-trash-2"
              color="neutral"
              variant="ghost"
              aria-label="Unterrichtszeit entfernen"
              @click="values.sessions.splice(index, 1)"
            />
          </div>
          <UButton
            variant="outline"
            icon="i-lucide-plus"
            :disabled="values.sessions.length >= 84"
            @click="values.sessions.push({ weekday: 1, start: '', end: '' })"
          >
            Unterrichtstag hinzufügen
          </UButton>
        </div>
        <p
          v-if="validation || failure"
          role="alert"
          class="text-sm text-red-700"
        >
          {{ validation || failure }}
        </p>
        <div
          v-if="confirmArchive"
          class="rounded-lg border p-3 text-sm"
        >
          <p>Gruppe archivieren? Reservierungen bleiben erhalten.</p>
          <div class="mt-3 flex gap-3">
            <UButton
              color="error"
              :loading="busy"
              @click="archive"
            >
              Archivieren
            </UButton><UButton
              variant="outline"
              @click="confirmArchive = false"
            >
              Abbrechen
            </UButton>
          </div>
        </div>
      </form>
    </template>
    <template #footer>
      <UButton
        form="group-editor"
        type="submit"
        icon="i-lucide-save"
        :loading="busy"
      >
        Gruppe speichern
      </UButton>
      <UButton
        v-if="group && group.status !== 'archiviert' && !confirmArchive"
        variant="ghost"
        color="error"
        :disabled="busy"
        @click="confirmArchive = true"
      >
        Archivieren
      </UButton>
    </template>
  </UModal>
</template>
