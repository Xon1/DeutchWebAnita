<script setup lang="ts">
import type { Course, Registration } from '#shared/platform-results'
import { id, requestStatus } from '#shared/platform-schema'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Reservierungen | Deutsch mit Anita' })
const route = useRoute()
const selected = computed(() => id.safeParse(route.query.id).data ?? '')
const search = ref('')
const course = ref('all')
const filter = ref('all')
const courseList = useAdminList<Course>('courses', {}, 30)
const courseOptions = computed(() => [{ value: 'all', label: 'Alle Kurse' }, ...courseList.items.value.map(row => ({ value: row.id, label: row.title }))])
const statuses = [{ value: 'all', label: 'Alle Status' }, ...requestStatus.options.map(value => ({ value, label: adminStatuses[value]! })), { value: 'waitlist', label: 'Warteliste' }]
const { items, page, total, limit, status, refresh } = useAdminList<Registration>('requests', () => ({
  search: search.value.trim(), course: course.value === 'all' ? undefined : course.value,
  status: ['all', 'waitlist'].includes(filter.value) ? undefined : filter.value, waitlist: filter.value === 'waitlist' ? 'true' : undefined,
}))
function open(id?: string) {
  return navigateTo({ path: '/admin/anfragen', query: id ? { id } : {} }, { replace: true })
}
</script>

<template>
  <div>
    <AdminPageHeader
      title="Reservierungen"
      :description="total + ' Reservierungen in dieser Auswahl'"
    />
    <div class="mb-5 flex flex-wrap gap-3">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        aria-label="Reservierungen suchen"
        placeholder="Name, E-Mail, Telefon, Gruppe …"
        maxlength="150"
        class="w-full sm:max-w-xs"
      />
      <USelect
        v-model="course"
        :items="courseOptions"
        aria-label="Kurs filtern"
        class="min-w-40"
      />
      <USelect
        v-model="filter"
        :items="statuses"
        aria-label="Status filtern"
        class="min-w-36"
      />
      <AdminPager
        v-model="courseList.page.value"
        :total="courseList.total.value"
        :limit="courseList.limit"
        class="m-0"
      />
    </div>
    <AdminLoad
      :status="status"
      :empty="!items.length"
      empty-label="Keine Reservierungen gefunden."
      @retry="refresh()"
    >
      <div class="overflow-x-auto border-y bg-card">
        <table class="w-full min-w-[45rem] text-left text-sm">
          <thead class="border-b text-xs text-muted-foreground">
            <tr>
              <th class="px-4 py-3">
                Teilnehmer
              </th><th class="px-4 py-3">
                Kurs & Gruppe
              </th><th class="px-4 py-3">
                Eingegangen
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
              <td class="p-4">
                <button
                  class="font-semibold hover:underline"
                  type="button"
                  @click="open(entry.id)"
                >
                  {{ registrationName(entry) }}
                </button><p class="text-xs text-muted-foreground">
                  {{ entry.email }}
                </p>
              </td>
              <td class="p-4">
                {{ registrationOffer(entry).title }}<p class="text-xs text-muted-foreground">
                  {{ registrationOffer(entry).group }}
                </p>
              </td>
              <td class="p-4 text-xs">
                {{ adminDate(entry.created_at) }}
              </td><td class="p-4">
                <AdminStatus :status="entry.status" />
              </td>
              <td class="p-4">
                <div class="flex justify-end gap-1">
                  <UButton
                    v-if="entry.email"
                    :to="'mailto:' + entry.email"
                    icon="i-lucide-mail"
                    variant="ghost"
                    color="neutral"
                    aria-label="E-Mail schreiben"
                  /><UButton
                    v-if="entry.phone"
                    :to="'tel:' + entry.phone.replace(/[^+0-9]/g, '')"
                    icon="i-lucide-phone"
                    variant="ghost"
                    color="neutral"
                    aria-label="Anrufen"
                  /><UButton
                    icon="i-lucide-chevron-right"
                    variant="ghost"
                    color="neutral"
                    aria-label="Reservierung öffnen"
                    @click="open(entry.id)"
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
    <AdminRequestDetail
      v-if="selected"
      :key="selected"
      :request-id="selected"
      @close="open()"
      @saved="refresh()"
    />
  </div>
</template>
