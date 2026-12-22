<script setup lang="ts">
import { courseFilters, sortCourses } from '#shared/catalog'

useSeoMeta({
  title: 'Deutschkurse – A1, A2, Grammatik & Einzelunterricht | Deutsch mit Anita',
  description: 'Alle Deutschkurse von Anita im Überblick: Gruppenkurse mit festen Wochenterminen und flexibler Einzelunterricht.',
  ogTitle: 'Alle Deutschkurse | Deutsch mit Anita',
  ogDescription: 'Gruppenkurse A1, A2, Grammatik und Einzelunterricht – finde deinen Kurs.',
  ogType: 'website',
  twitterCard: 'summary_large_image',
})

const { data: courses, status, error, refresh } = await usePublicCatalog()
const today = useCatalogDate()
const active = ref('alle')

const filters = computed(() => courseFilters(courses.value))
const current = computed(() => filters.value.find(filter => filter.id === active.value) ?? filters.value[0]!)
const visible = computed(() => sortCourses(courses.value.filter(current.value.matches), today.value))

function moveFilter(event: KeyboardEvent) {
  const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
  if (!keys.includes(event.key)) return
  event.preventDefault()
  const index = filters.value.indexOf(current.value)
  const last = filters.value.length - 1
  const next = { ArrowLeft: index === 0 ? last : index - 1, ArrowRight: index === last ? 0 : index + 1, Home: 0, End: last }[event.key]!
  const filter = filters.value[next]
  if (!filter) return
  active.value = filter.id
  document.getElementById(`course-filter-${filter.id}`)?.focus()
}
</script>

<template>
  <div>
    <SitePageIntro
      eyebrow="Kurse"
      title="Finde den passenden Deutschkurs für dich."
      description="Gruppenkurse mit festen Wochenterminen oder flexibler Einzelunterricht – wähle das Angebot, das zu deinem Alltag und deinen Zielen passt."
    />
    <section class="py-12 md:py-16">
      <div class="container-page">
        <div
          v-if="filters.length > 1"
          role="tablist"
          aria-label="Kurse filtern"
          class="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2"
          @keydown="moveFilter"
        >
          <button
            v-for="filter in filters"
            :id="`course-filter-${filter.id}`"
            :key="filter.id"
            type="button"
            role="tab"
            aria-controls="course-results"
            :tabindex="current.id === filter.id ? 0 : -1"
            :aria-selected="current.id === filter.id"
            :class="current.id === filter.id ? 'border-primary bg-primary text-primary-foreground shadow-soft' : 'bg-card text-muted-foreground hover:border-primary/30 hover:text-primary'"
            class="shrink-0 cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
            @click="active = filter.id"
          >
            {{ filter.label }}
            <span
              :class="current.id === filter.id ? 'text-primary-foreground/70' : 'text-muted-foreground/70'"
              class="ml-2 text-xs"
            >{{ filter.count }}</span>
          </button>
        </div>

        <div
          id="course-results"
          class="mt-8"
          :role="filters.length > 1 ? 'tabpanel' : undefined"
          :aria-labelledby="filters.length > 1 ? `course-filter-${current.id}` : undefined"
        >
          <div
            v-if="visible.length"
            class="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
          >
            <SiteReveal
              v-for="({ course, upcoming }, index) in visible"
              :key="course.slug"
              :delay="(index % 3) * 80"
              class="h-full"
            >
              <CoursesCourseCard
                :course="course"
                :upcoming="upcoming"
              />
            </SiteReveal>
          </div>
          <SiteEmptyState
            v-else
            :title="status === 'pending' ? 'Kurse werden geladen …' : error ? 'Kurse konnten nicht geladen werden' : courses.length ? 'Kein Kurs in dieser Auswahl' : 'Neue Kurse sind in Vorbereitung'"
            :description="error ? 'Bitte versuche es erneut.' : status === 'pending' ? '' : courses.length ? 'Probiere einen anderen Filter oder sieh dir alle Kurse an.' : 'Gerade sind keine Kurse veröffentlicht. Schreib mir gern – ich melde mich, sobald neue Termine feststehen.'"
          >
            <SiteButton
              v-if="error"
              @click="refresh()"
            >
              Erneut versuchen
            </SiteButton>
            <SiteButton
              v-else-if="courses.length"
              variant="outline"
              @click="active = 'alle'"
            >
              Alle Kurse anzeigen
            </SiteButton>
            <SiteButton
              v-else
              to="/kontakt"
            >
              Kontakt aufnehmen
            </SiteButton>
          </SiteEmptyState>
        </div>
      </div>
    </section>
    <SiteFinalCta />
  </div>
</template>
