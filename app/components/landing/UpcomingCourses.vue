<script setup lang="ts">
import { featuredCourses } from '#shared/catalog'

const { data: courses, status, error, refresh } = await usePublicCatalog()
const today = useCatalogDate()
const featured = computed(() => featuredCourses(courses.value, today.value))
</script>

<template>
  <section class="border-y bg-surface-soft py-20 md:py-28">
    <div class="container-page">
      <SiteReveal>
        <SiteSectionHeading
          eyebrow="Aktuelle Kurse"
          title="Finde den passenden Deutschkurs für dich."
          description="Ob du gerade erst anfängst oder deine Kenntnisse vertiefen möchtest – entdecke den Kurs, der zu deinen Zielen passt."
        >
          <template #action>
            <SiteButton
              to="/kurse"
              variant="outline"
              size="lg"
              class="shrink-0"
            >
              Alle Kurse ansehen <UIcon name="i-lucide-arrow-right" />
            </SiteButton>
          </template>
        </SiteSectionHeading>
      </SiteReveal>
      <div class="mt-12">
        <div
          v-if="featured.length"
          class="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
        >
          <SiteReveal
            v-for="({ course, upcoming }, index) in featured"
            :key="course.slug"
            :delay="index * 90"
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
          :title="status === 'pending' ? 'Kurse werden geladen …' : error ? 'Kurse konnten nicht geladen werden' : 'Neue Kurse sind in Vorbereitung'"
          :description="error ? 'Bitte versuche es erneut.' : status === 'pending' ? '' : 'Gerade sind keine Kurse veröffentlicht. Schreib mir gern – ich informiere dich, sobald neue Termine feststehen.'"
        >
          <SiteButton
            v-if="error"
            @click="refresh()"
          >
            Erneut versuchen
          </SiteButton>
          <SiteButton
            v-else-if="status !== 'pending'"
            to="/kontakt"
          >
            Kontakt aufnehmen
          </SiteButton>
        </SiteEmptyState>
      </div>
    </div>
  </section>
</template>
