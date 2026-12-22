<script setup lang="ts">
import type { Course } from '#shared/platform-results'
import { coursePayload } from '~/utils/courseEditor'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Kurse | Deutsch mit Anita' })
const search = ref('')
const searchValue = ref('')
watch(search, (value, _, onCleanup) => {
  const timer = setTimeout(() => {
    searchValue.value = value.trim()
  }, 250)
  onCleanup(() => clearTimeout(timer))
})
const { items, total, limit, page, status, refresh } = useAdminList<Course>('courses', () => ({ search: searchValue.value }))
const { busy, failure, command } = useAdminCommand()
const archive = ref<Course | null>(null)
const confirmOpen = computed({
  get: () => Boolean(archive.value),
  set: (value) => {
    if (!value && !busy.value) archive.value = null
  },
})

async function toggle(course: Course) {
  const status = course.status === 'veroeffentlicht' ? 'entwurf' : 'veroeffentlicht'
  if (await command('courses/' + course.id, 'PUT', { ...coursePayload(course), status })) await refresh()
}
async function archiveCourse() {
  if (archive.value && await command('courses/' + archive.value.id, 'DELETE')) {
    archive.value = null
    await refresh()
  }
}
</script>

<template>
  <div>
    <AdminPageHeader
      title="Kurse"
      :description="total + ' Kurse insgesamt'"
    >
      <UButton
        to="/admin/kurse/neu"
        icon="i-lucide-plus"
      >
        Neuen Kurs erstellen
      </UButton>
    </AdminPageHeader>
    <UInput
      v-model="search"
      aria-label="Kurse suchen"
      placeholder="Kurse suchen …"
      icon="i-lucide-search"
      :maxlength="150"
      class="mb-5 w-full sm:max-w-sm"
    />
    <p
      v-if="failure && !archive"
      role="alert"
      class="mb-4 text-sm text-red-700"
    >
      {{ failure }}
    </p>
    <AdminLoad
      :status="status"
      :empty="!items.length"
      empty-label="Keine Kurse gefunden."
      @retry="refresh()"
    >
      <div class="overflow-x-auto border-y bg-card">
        <table class="w-full min-w-[38rem] text-left text-sm">
          <thead class="border-b text-xs text-muted-foreground">
            <tr>
              <th class="px-4 py-3">
                Kurs
              </th><th class="px-4 py-3">
                Niveau
              </th><th class="px-4 py-3">
                Status
              </th><th class="px-4 py-3 text-right">
                Aktionen
              </th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr
              v-for="entry in items"
              :key="entry.id"
              class="hover:bg-surface-soft"
            >
              <td class="px-4 py-4">
                <NuxtLink
                  :to="'/admin/kurse/' + entry.id"
                  class="font-semibold hover:underline"
                >{{ entry.title }}</NuxtLink><p class="text-xs text-muted-foreground">
                  {{ entry.type === 'gruppe' ? 'Gruppenkurs' : 'Einzelunterricht' }}
                </p>
              </td>
              <td class="px-4 py-4">
                {{ entry.level }}
              </td><td class="px-4 py-4">
                <AdminStatus :status="entry.status" />
              </td>
              <td class="px-4 py-4">
                <div class="flex justify-end gap-1">
                  <UButton
                    :to="'/admin/kurse/' + entry.id"
                    icon="i-lucide-pencil"
                    color="neutral"
                    variant="ghost"
                    aria-label="Kurs bearbeiten"
                  />
                  <UButton
                    v-if="entry.status === 'veroeffentlicht'"
                    :to="'/kurse/' + entry.slug"
                    target="_blank"
                    rel="noopener"
                    icon="i-lucide-external-link"
                    color="neutral"
                    variant="ghost"
                    aria-label="Öffentliche Kursseite"
                  />
                  <UButton
                    :disabled="busy"
                    :icon="entry.status === 'veroeffentlicht' ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                    color="neutral"
                    variant="ghost"
                    :aria-label="entry.status === 'veroeffentlicht' ? 'Veröffentlichung zurücknehmen' : 'Veröffentlichen'"
                    @click="toggle(entry)"
                  />
                  <UButton
                    v-if="entry.status !== 'archiviert'"
                    :disabled="busy"
                    icon="i-lucide-archive"
                    color="neutral"
                    variant="ghost"
                    aria-label="Kurs archivieren"
                    @click="failure = ''; archive = entry"
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <AdminPager
        v-model="page"
        :total="total"
        :limit="limit"
      />
    </AdminLoad>
    <UModal
      v-model:open="confirmOpen"
      title="Kurs archivieren?"
      description="Die öffentliche Anzeige endet. Bestehende Reservierungen bleiben erhalten."
    >
      <template #body>
        <p>{{ archive?.title }}</p><p
          v-if="failure"
          role="alert"
          class="mt-3 text-sm text-red-700"
        >
          {{ failure }}
        </p>
      </template>
      <template #footer>
        <UButton
          variant="outline"
          :disabled="busy"
          @click="confirmOpen = false"
        >
          Abbrechen
        </UButton><UButton
          color="error"
          :loading="busy"
          @click="archiveCourse"
        >
          Archivieren
        </UButton>
      </template>
    </UModal>
  </div>
</template>
