<script setup lang="ts">
import type { Course, PlatformRpcResults } from '#shared/platform-results'
import type { AdminListedGroup } from '~/utils/courseEditor'
import { formatCourseDate, weekdayLabel } from '#shared/catalog'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Gruppen & Stundenplan | Deutsch mit Anita' })
const today = useCatalogDate()
function offset(day: string, value: number) {
  const date = new Date(day + 'T00:00:00Z')
  date.setUTCDate(date.getUTCDate() + value)
  return date.toISOString().slice(0, 10)
}
const week = ref(today.value)
const course = ref('all')
const scope = ref('all')
const selected = ref<AdminListedGroup | null>(null)
const add = ref(false)
const courseList = useAdminList<Course>('courses', {}, 30)
const courses = computed(() => courseList.items.value.filter(row => row.type === 'gruppe' && row.status !== 'archiviert'))
const courseOptions = computed(() => [{ value: 'all', label: 'Alle Gruppenkurse' }, ...courses.value.map(row => ({ value: row.id, label: row.title }))])
const scopes = [{ value: 'all', label: 'Alle Gruppen' }, { value: 'upcoming', label: 'Kommend' }, { value: 'ongoing', label: 'Laufend' }, { value: 'finished', label: 'Abgeschlossen' }]
const filter = computed(() => ({ course: course.value === 'all' ? undefined : course.value }))
const { data, status, refresh } = useAdminData<PlatformRpcResults['admin_schedule']>('schedule', () => ({ ...filter.value, week: week.value, scope: scope.value }))
const api = useAdminApi()
const page = ref(1)
const limit = 20
const { data: rawGroups, status: groupStatus, refresh: groupRefresh } = useAsyncData(
  () => 'admin:calendar-groups:' + course.value,
  async (_app, { signal }) => {
    const groups: AdminListedGroup[] = []
    let total = 0
    do {
      const batch = await api<{ items: AdminListedGroup[], total: number }>('groups', {
        query: { ...filter.value, limit: 100, offset: groups.length }, signal,
      })
      total = batch.total
      groups.push(...batch.items)
      if (!batch.items.length) break
    } while (groups.length < total)
    return groups
  },
  { server: false, lazy: true, deep: false },
)
const filtered = computed(() => (rawGroups.value ?? []).filter((group) => {
  if (scope.value === 'upcoming') return group.status !== 'archiviert' && group.starts_on && group.starts_on >= today.value
  if (scope.value === 'ongoing') return group.status !== 'archiviert' && group.starts_on && group.starts_on <= today.value && (!group.ends_on || group.ends_on >= today.value)
  if (scope.value === 'finished') return group.ends_on && group.ends_on < today.value
  return true
}))
const total = computed(() => filtered.value.length)
const items = computed(() => filtered.value.slice((page.value - 1) * limit, page.value * limit))
watch([scope, course], () => {
  page.value = 1
})
watch(total, (count) => {
  page.value = Math.min(page.value, Math.max(1, Math.ceil(count / limit)))
})
const dates = computed(() => data.value
  ? Array.from({ length: 7 }, (_, index) => {
      const day = offset(data.value!.week, index)
      return { day, label: weekdayLabel(index + 1), sessions: data.value!.items.filter(item => item.day === day) }
    })
  : [])
</script>

<template>
  <div>
    <AdminPageHeader
      title="Gruppen & Stundenplan"
      description="Feste Unterrichtszeiten und Teilnehmer an einem Ort."
    >
      <UButton
        icon="i-lucide-plus"
        @click="add = true"
      >
        Gruppe hinzufügen
      </UButton>
    </AdminPageHeader>
    <div class="mb-6 flex flex-wrap gap-3">
      <USelect
        v-model="course"
        :items="courseOptions"
        aria-label="Kurs filtern"
        class="min-w-52"
      />
      <USelect
        v-model="scope"
        :items="scopes"
        aria-label="Gruppen filtern"
        class="min-w-40"
      />
      <UButton
        v-if="courseList.status.value === 'error'"
        variant="outline"
        @click="courseList.refresh()"
      >
        Kursfilter neu laden
      </UButton>
      <AdminPager
        v-model="courseList.page.value"
        :total="courseList.total.value"
        :limit="courseList.limit"
        class="m-0"
      />
    </div>
    <section class="mb-9 border-y bg-card">
      <div class="flex flex-wrap items-center justify-between gap-3 p-4">
        <h2 class="flex flex-wrap items-center gap-2 text-sm font-semibold">
          <UIcon name="i-lucide-calendar-days" /> Wochenplan
          <span
            v-if="dates.length"
            class="text-xs font-normal text-muted-foreground"
          >{{ formatCourseDate(dates[0]!.day) }} – {{ formatCourseDate(dates[6]!.day) }}</span>
        </h2>
        <div class="flex items-center gap-1">
          <UButton
            variant="outline"
            color="neutral"
            @click="week = today"
          >
            Heute
          </UButton>
          <UButton
            variant="ghost"
            color="neutral"
            icon="i-lucide-chevron-left"
            aria-label="Vorherige Woche"
            @click="week = offset(week, -7)"
          />
          <UButton
            variant="ghost"
            color="neutral"
            icon="i-lucide-chevron-right"
            aria-label="Nächste Woche"
            @click="week = offset(week, 7)"
          />
        </div>
      </div>
      <AdminLoad
        :status="status"
        @retry="refresh()"
      >
        <div
          class="overflow-x-auto"
          tabindex="0"
          aria-label="Wochenkalender"
        >
          <div class="grid min-w-[780px] grid-cols-7 divide-x border-t">
            <div
              v-for="day in dates"
              :key="day.day"
              class="min-h-48"
            >
              <div
                class="flex justify-between border-b px-3 py-3 text-xs"
                :class="day.day === today ? 'bg-success-soft text-success' : 'text-muted-foreground'"
              >
                <span>{{ day.label.slice(0, 2) }}</span><span>{{ day.day.slice(8) }}</span>
              </div>
              <div class="space-y-2 p-2">
                <NuxtLink
                  v-for="item in day.sessions"
                  :key="item.id"
                  :to="'/admin/kurse/' + item.course_id + '#gruppe-' + item.group_id"
                  class="block rounded-md border-l-2 bg-surface-soft p-3 text-xs hover:bg-secondary"
                  :class="item.overlap ? 'border-gold' : 'border-success'"
                >
                  <p class="font-semibold tabular-nums">{{ item.starts_at.slice(0, 5) }}{{ item.ends_at ? '–' + item.ends_at.slice(0, 5) : '' }}</p>
                  <p class="mt-1">{{ item.title }}</p><p class="text-muted-foreground">{{ item.name }}</p>
                  <p
                    v-if="item.overlap"
                    class="mt-2 text-gold-foreground"
                  ><UIcon name="i-lucide-triangle-alert" /> Überschneidung</p>
                </NuxtLink>
                <p
                  v-if="!day.sessions.length"
                  class="pt-5 text-center text-xs text-muted-foreground"
                >
                  –
                </p>
              </div>
            </div>
          </div>
        </div>
      </AdminLoad>
    </section>
    <div class="mb-4 flex justify-between gap-3">
      <h2 class="text-lg font-bold">
        Gruppenübersicht
      </h2><span class="text-sm text-muted-foreground">{{ total }} Gruppen</span>
    </div>
    <AdminLoad
      :status="groupStatus"
      :empty="!items.length"
      empty-label="Keine Gruppen für diese Auswahl."
      @retry="groupRefresh()"
    >
      <div class="divide-y border-y bg-card">
        <div
          v-for="group in items"
          :key="group.id"
          class="flex flex-wrap items-center justify-between gap-4 p-4"
        >
          <div>
            <p class="font-semibold">
              {{ group.course_title }}
            </p><p class="mt-1 text-sm text-muted-foreground">
              {{ group.name }} · {{ group.starts_on ? formatCourseDate(group.starts_on) : 'Offen' }}{{ group.ends_on ? ' – ' + formatCourseDate(group.ends_on) : '' }}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <AdminStatus :status="group.status" />
            <UButton
              icon="i-lucide-users"
              variant="ghost"
              @click="selected = group"
            >
              {{ group.confirmed }} / {{ group.capacity ?? '–' }}
            </UButton>
            <UButton
              :to="'/admin/kurse/' + group.course_id + '#gruppe-' + group.id"
              icon="i-lucide-pencil"
              variant="outline"
              aria-label="Gruppe bearbeiten"
            />
          </div>
        </div>
      </div>
      <AdminPager
        v-model="page"
        :total="total"
        :limit="limit"
      />
    </AdminLoad>
    <UModal
      v-model:open="add"
      title="Neue Gruppe planen"
      description="Für welchen Kurs möchtest du eine Gruppe hinzufügen?"
    >
      <template #body>
        <AdminLoad
          :status="courseList.status.value"
          :empty="!courses.length"
          empty-label="Lege zuerst einen Gruppenkurs an."
          @retry="courseList.refresh()"
        >
          <div class="divide-y">
            <UButton
              v-for="entry in courses"
              :key="entry.id"
              :to="{ path: '/admin/kurse/' + entry.id, query: { newGroup: 'true' } }"
              variant="ghost"
              trailing-icon="i-lucide-plus"
              class="w-full justify-between"
              @click="add = false"
            >
              {{ entry.title }}
            </UButton>
          </div>
        </AdminLoad>
        <AdminPager
          v-model="courseList.page.value"
          :total="courseList.total.value"
          :limit="courseList.limit"
        />
        <UButton
          to="/admin/kurse/neu"
          variant="outline"
          icon="i-lucide-plus"
          class="mt-4"
        >
          Neuen Kurs erstellen
        </UButton>
      </template>
    </UModal>
    <AdminParticipants
      v-if="selected"
      :group="selected"
      @close="selected = null"
    />
  </div>
</template>
