<script setup lang="ts">
import type { PublicCourse } from '#shared/catalog'

const route = useRoute()
const { data, error, status, refresh } = await useFetch<{ course: PublicCourse }>(() => '/api/v1/courses/' + encodeURIComponent(String(route.params.slug)))
const course = computed(() => data.value?.course)

if (import.meta.server && error.value) setResponseStatus(error.value.statusCode === 404 ? 404 : 503)

const title = computed(() => course.value ? `${course.value.title} | Deutsch mit Anita` : 'Kursdetails | Deutsch mit Anita')
const description = computed(() => course.value?.shortDescription ?? 'Kursdetails, Gruppen und Unterrichtszeiten.')

useSeoMeta({
  title: () => title.value,
  description: () => description.value,
  ogTitle: () => title.value,
  ogDescription: () => description.value,
  ogType: 'article',
  twitterCard: 'summary_large_image',
  robots: () => course.value ? undefined : 'noindex',
})
</script>

<template>
  <section>
    <div class="container-page py-10 md:py-16">
      <NuxtLink
        to="/kurse"
        class="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <UIcon
          name="i-lucide-arrow-left"
          class="size-4"
        /> Alle Kurse
      </NuxtLink>
      <p
        v-if="status === 'pending'"
        role="status"
      >
        Kurs wird geladen …
      </p>
      <SiteEmptyState
        v-else-if="error && error.statusCode !== 404"
        title="Kurs konnte nicht geladen werden"
        description="Bitte versuche es erneut."
      >
        <SiteButton @click="refresh()">
          Erneut versuchen
        </SiteButton>
      </SiteEmptyState>
      <CoursesCourseDetail
        v-else-if="course"
        :course="course"
      />
      <SiteEmptyState
        v-else
        title-tag="h1"
        title="Dieser Kurs ist nicht verfügbar"
        description="Der Kurs wurde nicht gefunden oder ist gerade nicht veröffentlicht."
      >
        <SiteButton to="/kurse">
          Alle Kurse ansehen
        </SiteButton>
      </SiteEmptyState>
    </div>
  </section>
</template>
