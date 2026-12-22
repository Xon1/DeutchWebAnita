<script setup lang="ts">
import type { Teacher } from '#shared/platform-results'
import { teacherInput } from '#shared/platform-schema'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Einstellungen | Deutsch mit Anita' })
const { data, status, refresh } = useAdminData<Teacher>('teacher')
const profile = await usePublicTeacher()
const values = reactive({ teacherName: '', brandName: '', publicEmail: '', intro: '', showPrices: true, showAvailability: true })
const selected = ref<File>()
const photoPreview = ref('')
const notice = ref('')
const validation = ref('')
const removeOpen = ref(false)
const preserveForm = ref(false)
const { busy, failure, command } = useAdminCommand()

watch(data, (row) => {
  if (row && !preserveForm.value) Object.assign(values, {
    teacherName: row.teacher_name, brandName: row.brand_name, publicEmail: row.public_email,
    intro: row.intro, showPrices: row.show_prices, showAvailability: row.show_availability,
  })
})

function clearPhoto() {
  if (photoPreview.value) URL.revokeObjectURL(photoPreview.value)
  photoPreview.value = ''
  selected.value = undefined
}

onBeforeUnmount(clearPhoto)

function select(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  validation.value = ''
  if (!file) return
  clearPhoto()
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 1500000) {
    validation.value = 'Erlaubt sind JPEG, PNG und WebP bis 1,5 MB.'
    return
  }
  selected.value = file
  photoPreview.value = URL.createObjectURL(file)
}

async function save() {
  if (!data.value) return
  validation.value = ''
  notice.value = ''
  const validated = teacherInput.safeParse({ ...values, expectedUpdatedAt: data.value.updated_at })
  if (!validated.success) {
    validation.value = 'Bitte prüfe Name, E-Mail-Adresse und Vorstellungstext.'
    return
  }
  const updated = await command<Teacher>('teacher', 'PUT', validated.data)
  if (!updated) return
  data.value = updated.result
  if (selected.value) await changePhoto(false)
  else notice.value = 'Einstellungen gespeichert.'
}

async function changePhoto(remove: boolean) {
  if (!data.value || (!selected.value && !remove)) return
  const form = new FormData()
  form.set('expectedUpdatedAt', data.value.updated_at)
  if (selected.value) form.set('photo', selected.value)
  const updated = await command<{ profile: Teacher, cleanupPending: boolean }>('teacher/photo', remove ? 'DELETE' : 'PUT', remove ? { expectedUpdatedAt: data.value.updated_at } : form)
  if (!updated) return
  preserveForm.value = true
  data.value = updated.result.profile
  await nextTick()
  preserveForm.value = false
  removeOpen.value = false
  clearPhoto()
  notice.value = updated.result.cleanupPending ? 'Foto aktualisiert. Die alte Datei konnte noch nicht entfernt werden.' : 'Einstellungen gespeichert.'
}
</script>

<template>
  <div>
    <AdminPageHeader
      title="Einstellungen"
      description="Dein Profil und die öffentliche Darstellung deiner Kurse."
    >
      <UButton
        form="teacher-editor"
        type="submit"
        icon="i-lucide-save"
        :disabled="status !== 'success'"
        :loading="busy"
      >
        Speichern
      </UButton>
    </AdminPageHeader>
    <AdminLoad
      :status="status"
      @retry="refresh()"
    >
      <form
        id="teacher-editor"
        class="space-y-6"
        novalidate
        @submit.prevent="save"
      >
        <section class="space-y-5 rounded-lg border bg-card p-5 md:p-7">
          <h2 class="text-lg font-bold">
            Profil
          </h2>
          <div class="flex flex-wrap items-center gap-4">
            <span class="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full bg-gold-soft text-2xl font-semibold text-gold-foreground">
              <img
                v-if="photoPreview || profile.photoUrl"
                :src="photoPreview || profile.photoUrl || undefined"
                alt="Profilfoto"
                class="size-full object-cover"
              >
              <template v-else>{{ values.teacherName.charAt(0) }}</template>
            </span>
            <div class="flex flex-wrap items-center gap-3">
              <label class="cursor-pointer rounded-md border px-3 py-2 text-sm font-semibold focus-within:ring-2">
                Foto auswählen <input
                  type="file"
                  class="sr-only"
                  accept="image/jpeg,image/png,image/webp"
                  :disabled="busy"
                  @change="select"
                >
              </label>
              <UButton
                v-if="selected"
                variant="ghost"
                :disabled="busy"
                @click="clearPhoto"
              >
                Auswahl zurücksetzen
              </UButton>
              <UButton
                v-else-if="data?.photo_path"
                variant="ghost"
                color="error"
                :disabled="busy"
                @click="removeOpen = true"
              >
                Foto entfernen
              </UButton>
              <span class="text-xs text-muted-foreground">JPEG, PNG oder WebP · maximal 1,5 MB</span>
            </div>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Name der Lehrerin"
              required
            >
              <UInput
                v-model="values.teacherName"
                maxlength="160"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Name der Website"
              required
            >
              <UInput
                v-model="values.brandName"
                maxlength="160"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Öffentliche E-Mail-Adresse"
              required
              class="sm:col-span-2"
            >
              <UInput
                v-model="values.publicEmail"
                type="email"
                maxlength="254"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Vorstellungstext"
              class="sm:col-span-2"
            >
              <UTextarea
                v-model="values.intro"
                maxlength="2000"
                :rows="5"
                class="w-full"
              />
            </UFormField>
          </div>
        </section>
        <section class="space-y-4 rounded-lg border bg-card p-5 md:p-7">
          <h2 class="text-lg font-bold">
            Website
          </h2>
          <USwitch
            v-model="values.showPrices"
            label="Preise auf der Website anzeigen"
          />
          <USwitch
            v-model="values.showAvailability"
            label="Freie Plätze auf der Website anzeigen"
          />
        </section>
        <p
          v-if="validation || failure"
          role="alert"
          class="text-sm text-red-700"
        >
          {{ validation || failure }}
        </p>
        <p
          v-if="notice"
          role="status"
          class="text-sm text-success"
        >
          {{ notice }}
        </p>
      </form>
    </AdminLoad>
    <UModal
      v-model:open="removeOpen"
      title="Foto entfernen?"
      description="Der öffentliche Platzhalter wird wieder angezeigt."
    >
      <template #body>
        <p
          v-if="failure"
          role="alert"
          class="text-sm text-red-700"
        >
          {{ failure }}
        </p>
      </template>
      <template #footer>
        <UButton
          variant="outline"
          :disabled="busy"
          @click="removeOpen = false"
        >
          Abbrechen
        </UButton><UButton
          color="error"
          :loading="busy"
          @click="changePhoto(true)"
        >
          Entfernen
        </UButton>
      </template>
    </UModal>
  </div>
</template>
