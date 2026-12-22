<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Übersicht | Deutsch mit Anita' })
const { data, status, refresh } = useAdminOverview()
const teacher = await usePublicTeacher()
const cards = computed(() => data.value
  ? [
      { title: 'Veröffentlichte Kurse', count: data.value.publishedCourses, note: data.value.draftCourses + ' Entwürfe', icon: 'i-lucide-book-open', to: '/admin/kurse', tone: 'bg-surface-soft text-primary' },
      { title: 'Kommende Gruppen', count: data.value.upcomingGroups, note: 'Nächste Kursstarts', icon: 'i-lucide-calendar-days', to: '/admin/termine', tone: 'bg-surface-soft text-primary' },
      { title: 'Neue Reservierungen', count: data.value.newRequests, note: 'Warten auf deine Rückmeldung', icon: 'i-lucide-inbox', to: '/admin/anfragen', tone: 'bg-gold-soft text-gold-foreground' },
      { title: 'Bestätigte Teilnehmer', count: data.value.confirmed, note: data.value.totalRequests + ' Reservierungen insgesamt', icon: 'i-lucide-users', to: '/admin/anfragen', tone: 'bg-success-soft text-success' },
    ]
  : [])
const today = useCatalogDate()
const dayLabel = computed(() => new Intl.DateTimeFormat('de-AT', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(today.value)))
</script>

<template>
  <div>
    <p class="mb-3 text-xs text-muted-foreground">
      {{ dayLabel }}
    </p>
    <AdminPageHeader
      :title="'Guten Tag, ' + teacher.teacherName + '.'"
      description="Ein klarer Blick auf deinen Unterricht und deine nächsten Schritte."
    >
      <UButton
        to="/admin/kurse/neu"
        icon="i-lucide-plus"
      >
        Kurs erstellen
      </UButton>
    </AdminPageHeader>
    <AdminLoad
      :status="status"
      @retry="refresh()"
    >
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <NuxtLink
          v-for="card in cards"
          :key="card.title"
          :to="card.to"
          class="rounded-lg border bg-card p-5 hover:border-primary/40"
        >
          <div class="flex items-center justify-between">
            <span
              class="grid size-9 place-items-center rounded-md"
              :class="card.tone"
            ><UIcon
              :name="card.icon"
              class="size-[18px]"
            /></span>
            <UIcon
              name="i-lucide-arrow-up-right"
              class="size-4 text-muted-foreground"
            />
          </div>
          <p class="mt-5 font-display text-4xl font-semibold tabular-nums">{{ String(card.count).padStart(2, '0') }}</p>
          <p class="mt-1 text-xs font-semibold">{{ card.title }}</p>
          <p class="mt-4 border-t pt-3 text-xs text-muted-foreground">{{ card.note }}</p>
        </NuxtLink>
      </div>
      <div
        v-if="data"
        class="mt-10 grid gap-8 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]"
      >
        <section>
          <div class="mb-4 flex items-center justify-between gap-3">
            <h2 class="text-lg font-bold">
              Letzte Reservierungen
            </h2><UButton
              to="/admin/anfragen"
              variant="ghost"
              trailing-icon="i-lucide-arrow-right"
            >
              Alle
            </UButton>
          </div>
          <div class="divide-y border-y bg-card">
            <NuxtLink
              v-for="entry in data.recentRequests"
              :key="entry.id"
              :to="{ path: '/admin/anfragen', query: { id: entry.id } }"
              class="grid items-center gap-2 px-4 py-4 text-sm hover:bg-surface-soft sm:grid-cols-[1fr_1fr_auto]"
            >
              <div><p class="font-semibold">{{ registrationName(entry) }}</p><small class="text-muted-foreground">{{ adminDate(entry.created_at) }}</small></div>
              <div>{{ registrationOffer(entry).title }}<p class="text-xs text-muted-foreground">{{ registrationOffer(entry).group }}</p></div>
              <AdminStatus
                :status="entry.status"
                class="justify-self-start"
              />
            </NuxtLink>
            <p
              v-if="!data.recentRequests.length"
              class="grid min-h-48 place-items-center p-5 text-sm text-muted-foreground"
            >
              Noch keine Reservierungen.
            </p>
          </div>
        </section>
        <section>
          <div class="mb-4 flex items-center justify-between gap-3">
            <h2 class="text-lg font-bold">
              Nächste Kursstarts
            </h2><UIcon
              name="i-lucide-calendar-range"
              class="size-5 text-muted-foreground"
            />
          </div>
          <div class="divide-y border-y bg-card">
            <NuxtLink
              v-for="group in data.nextStarts"
              :key="group.id"
              :to="'/admin/kurse/' + group.course_id + '#gruppe-' + group.id"
              class="flex gap-4 p-4 text-sm hover:bg-surface-soft"
            >
              <time class="border-r pr-3 text-primary">{{ group.starts_on?.split('-').reverse().join('.') }}</time>
              <span><strong>{{ group.title }}</strong><small class="block text-muted-foreground">{{ group.name }}</small></span>
            </NuxtLink>
            <p
              v-if="!data.nextStarts.length"
              class="grid min-h-48 place-items-center p-5 text-sm text-muted-foreground"
            >
              Noch keine kommenden Gruppen.
            </p>
          </div>
          <UButton
            to="/admin/termine"
            variant="ghost"
            trailing-icon="i-lucide-arrow-right"
            class="mt-3"
          >
            Zum Gruppenplan
          </UButton>
        </section>
      </div>
      <section
        v-if="data"
        class="mt-10 border-t pt-6"
      >
        <h2 class="mb-5 text-sm font-semibold">
          Reservierungen nach Kurs
        </h2>
        <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div
            v-for="entry in data.byCourse"
            :key="entry.id"
          >
            <p class="flex justify-between gap-3 text-xs">
              <span>{{ entry.title }}</span><span>{{ entry.confirmed }} / {{ entry.requested }}</span>
            </p>
            <meter
              :max="Math.max(entry.requested, 1)"
              :value="entry.confirmed"
              :aria-label="entry.title + ': Bestätigt / angefragt'"
              class="w-full accent-success"
            />
          </div>
          <p
            v-if="!data.byCourse.length"
            class="text-sm text-muted-foreground"
          >
            Noch keine Kurse angelegt.
          </p>
        </div>
      </section>
    </AdminLoad>
  </div>
</template>
