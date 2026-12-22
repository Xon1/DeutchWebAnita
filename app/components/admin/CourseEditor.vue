<script setup lang="ts">
import type { Course } from '#shared/platform-results'
import { courseInput } from '#shared/platform-schema'
import type { PublicCourse } from '#shared/catalog'
import { coursePayload, urlSlug, type AdminListedGroup } from '~/utils/courseEditor'

const props = defineProps<{ courseId?: string }>()
const { data, status, refresh } = useAdminData<Course>(() => 'courses/' + (props.courseId ?? ''), undefined, () => Boolean(props.courseId))
const { items: groups, status: groupStatus, refresh: refreshGroups, total, limit, page } = useAdminList<AdminListedGroup>(() => 'courses/' + props.courseId + '/groups', {}, 20, () => Boolean(props.courseId) && data.value?.type === 'gruppe')
const values = ref(coursePayload())
const notice = ref('')
const validation = ref('')
const preview = ref(false)
const route = useRoute()
let addGroupOnLoad = route.query.newGroup === 'true'
const groupOpen = ref(false)
const editing = ref<AdminListedGroup>()
const { busy, failure, command } = useAdminCommand()

watch(data, (row, previous) => {
  if (!row) return
  if (row.updated_at !== previous?.updated_at) values.value = coursePayload(row)
  if (addGroupOnLoad && row.type === 'gruppe') groupOpen.value = true
  addGroupOnLoad = false
})

function openGroup(group?: AdminListedGroup) {
  editing.value = group
  groupOpen.value = true
}

function candidate(status = values.value.status) {
  const value = values.value
  if (!props.courseId && !value.slug) value.slug = urlSlug(value.title)
  return {
    ...value, status, lessonsPerWeek: value.lessonsPerWeek || null, lessonMinutes: value.lessonMinutes || null,
    defaultGroupCapacity: value.type === 'gruppe' ? value.defaultGroupCapacity || null : null,
    flexNote: value.type === 'einzel' ? value.flexNote : null,
  }
}

async function save(status = values.value.status) {
  notice.value = ''
  validation.value = ''
  const parsed = courseInput.safeParse(candidate(status))
  if (!parsed.success) {
    validation.value = 'Bitte prüfe Titel, URL-Kürzel und die angegebenen Werte.'
    return
  }
  const saved = await command<Course>(props.courseId ? 'courses/' + props.courseId : 'courses', props.courseId ? 'PUT' : 'POST', parsed.data)
  if (!saved) return
  if (!props.courseId) return navigateTo('/admin/kurse/' + saved.result.id)
  data.value = saved.result
  notice.value = 'Kurs gespeichert.'
}

const previewCourse = computed<PublicCourse>(() => ({
  ...values.value, title: values.value.title || 'Kursvorschau', maxParticipants: values.value.defaultGroupCapacity,
  groups: groups.value.filter(group => group.status === 'offen' && group.starts_on).map(group => ({
    id: group.id, name: group.name, startDate: group.starts_on!, endDate: group.ends_on, capacity: group.capacity, confirmed: group.confirmed,
    sessions: group.sessions.map(item => ({ id: item.id, weekday: item.weekday, start: item.starts_at.slice(0, 5), end: item.ends_at?.slice(0, 5) })),
  })),
}))
</script>

<template>
  <div>
    <NuxtLink
      to="/admin/kurse"
      class="mb-5 inline-flex items-center gap-2 text-sm text-primary"
    ><UIcon name="i-lucide-arrow-left" /> Alle Kurse</NuxtLink>
    <AdminPageHeader
      :title="courseId ? 'Kurs bearbeiten' : 'Neuen Kurs erstellen'"
      description="Kursbeschreibung, Gruppen und Veröffentlichung."
    >
      <UButton
        variant="outline"
        icon="i-lucide-eye"
        @click="preview = true"
      >
        Vorschau
      </UButton>
    </AdminPageHeader>
    <AdminLoad
      :status="courseId ? status : 'success'"
      @retry="refresh()"
    >
      <form
        class="grid gap-6 rounded-lg border bg-card p-5 md:p-7"
        novalidate
        @submit.prevent="save()"
      >
        <div class="grid gap-5 sm:grid-cols-2">
          <UFormField
            label="Kurstitel"
            required
          >
            <UInput
              v-model="values.title"
              maxlength="160"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="URL-Kürzel"
            hint="z. B. deutsch-a1"
          >
            <UInput
              v-model="values.slug"
              maxlength="60"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Niveau">
            <USelect
              v-model="values.level"
              :items="[...courseInput.shape.level.options]"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Kursart">
            <USelect
              v-model="values.type"
              :items="[{ value: 'gruppe', label: 'Gruppenkurs' }, { value: 'einzel', label: 'Einzelunterricht' }]"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Kursdauer">
            <UInput
              v-model="values.duration"
              maxlength="80"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Preis">
            <UInput
              v-model="values.price"
              maxlength="120"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Einheiten pro Woche">
            <input
              v-model.number="values.lessonsPerWeek"
              aria-label="Einheiten pro Woche"
              type="number"
              min="1"
              class="admin-input"
            >
          </UFormField>
          <UFormField label="Minuten pro Einheit">
            <input
              v-model.number="values.lessonMinutes"
              aria-label="Minuten pro Einheit"
              type="number"
              min="1"
              class="admin-input"
            >
          </UFormField>
          <UFormField
            v-if="values.type === 'gruppe'"
            label="Standardkapazität für neue Gruppen"
          >
            <input
              v-model.number="values.defaultGroupCapacity"
              aria-label="Standardkapazität für neue Gruppen"
              type="number"
              min="1"
              class="admin-input"
            >
          </UFormField>
          <UFormField
            v-else
            label="Hinweis zur Terminvereinbarung"
          >
            <UInput
              v-model="values.flexNote"
              maxlength="1000"
              class="w-full"
            />
          </UFormField>
        </div>
        <UFormField label="Kurzbeschreibung">
          <UTextarea
            v-model="values.shortDescription"
            maxlength="600"
            class="w-full"
          />
        </UFormField>
        <UFormField label="Ausführliche Beschreibung">
          <UTextarea
            v-model="values.description"
            maxlength="12000"
            :rows="6"
            class="w-full"
          />
        </UFormField>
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
        <div class="flex flex-wrap items-center gap-3">
          <AdminStatus :status="values.status" />
          <UButton
            type="submit"
            icon="i-lucide-save"
            :loading="busy"
          >
            {{ courseId ? 'Änderungen speichern' : 'Entwurf speichern' }}
          </UButton>
          <UButton
            v-if="courseId"
            variant="outline"
            :disabled="busy"
            :icon="values.status === 'veroeffentlicht' ? 'i-lucide-eye-off' : 'i-lucide-eye'"
            @click="save(values.status === 'veroeffentlicht' ? 'entwurf' : 'veroeffentlicht')"
          >
            {{ values.status === 'veroeffentlicht' ? 'Veröffentlichung zurücknehmen' : 'Veröffentlichen' }}
          </UButton>
        </div>
      </form>
      <section
        v-if="courseId && data?.type === 'gruppe'"
        class="mt-8"
      >
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-xl font-bold">
            Gruppen & Unterrichtszeiten
          </h2><UButton
            icon="i-lucide-plus"
            @click="openGroup()"
          >
            Gruppe hinzufügen
          </UButton>
        </div>
        <AdminLoad
          :status="groupStatus"
          :empty="!groups.length"
          empty-label="Noch keine Gruppen für diesen Kurs."
          @retry="refreshGroups()"
        >
          <ul class="divide-y border-y bg-card">
            <li
              v-for="group in groups"
              :id="'gruppe-' + group.id"
              :key="group.id"
              class="flex scroll-mt-20 flex-wrap items-center justify-between gap-4 p-4"
            >
              <div>
                <p class="font-semibold">
                  {{ group.name }}
                </p><p class="text-sm text-muted-foreground">
                  {{ group.starts_on || 'Beginn offen' }} · {{ group.confirmed }} / {{ group.capacity ?? '–' }} Plätze
                </p>
              </div>
              <div class="flex items-center gap-2">
                <AdminStatus :status="group.status" /><UButton
                  icon="i-lucide-pencil"
                  variant="outline"
                  @click="openGroup(group)"
                >
                  Bearbeiten
                </UButton>
              </div>
            </li>
          </ul>
          <AdminPager
            v-model="page"
            :total="total"
            :limit="limit"
          />
        </AdminLoad>
        <AdminGroupEditor
          v-if="groupOpen"
          :course-id="courseId"
          :group="editing"
          @close="groupOpen = false"
          @saved="groupOpen = false; refreshGroups(); refresh()"
        />
      </section>
    </AdminLoad>
    <UModal
      v-model:open="preview"
      title="Kursvorschau"
      :ui="{ content: 'max-w-5xl' }"
    >
      <template #body>
        <CoursesCourseDetail
          :course="previewCourse"
          preview
        />
      </template>
    </UModal>
  </div>
</template>
