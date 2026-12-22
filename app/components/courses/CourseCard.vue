<script setup lang="ts">
import { formatCourseDate, groupAvailability, scheduleSummary, type CourseGroup, type CoursePreview } from '#shared/catalog'

const props = defineProps<{ course: CoursePreview, upcoming: CourseGroup[] }>()
const isGroup = computed(() => props.course.type === 'gruppe')
const groups = computed(() => props.upcoming.length ? props.upcoming : props.course.groups)
const availability = computed(() => groupAvailability(groups.value[0]))
const availabilityClasses = {
  gold: { label: 'text-gold-foreground', dot: 'bg-gold' },
  muted: { label: 'text-muted-foreground', dot: 'bg-muted-foreground' },
  success: { label: 'text-success', dot: 'bg-success' },
}

const metadata = computed(() => {
  const { course, upcoming } = props
  const start = upcoming[0]?.startDate
  const items = [{
    icon: 'i-lucide-calendar-days',
    label: isGroup.value ? 'Start' : 'Termine',
    value: isGroup.value ? (start ? formatCourseDate(start) : 'Termin folgt') : 'Nach Vereinbarung',
  }]
  if (course.lessonsPerWeek) {
    items.push({ icon: 'i-lucide-repeat', label: 'Pro Woche', value: `${course.lessonsPerWeek}× Unterricht` })
  }
  if (course.lessonMinutes && !course.lessonsPerWeek) {
    items.push({ icon: 'i-lucide-timer', label: 'Einheit', value: `${course.lessonMinutes} Minuten` })
  }
  if (course.duration) items.push({ icon: 'i-lucide-clock', label: 'Dauer', value: course.duration })
  if (isGroup.value && course.lessonMinutes && course.lessonsPerWeek) {
    items.push({ icon: 'i-lucide-timer', label: 'Einheit', value: `${course.lessonMinutes} Minuten` })
  }
  return items
})
</script>

<template>
  <NuxtLink
    :to="`/kurse/${course.slug}`"
    :aria-label="`${course.title} – Details ansehen`"
    class="group flex h-full flex-col rounded-2xl border bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lift sm:p-7"
  >
    <div class="flex items-start justify-between gap-3">
      <CoursesCourseBadges
        :level="course.level"
        :type="course.type"
      />
      <span class="grid size-9 shrink-0 place-items-center rounded-full border bg-background text-muted-foreground transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
        <UIcon
          name="i-lucide-arrow-up-right"
          class="size-4"
        />
      </span>
    </div>
    <h3 class="mt-6 font-display text-xl font-bold leading-snug text-foreground">
      {{ course.title }}
    </h3>
    <p class="mt-2.5 line-clamp-3 text-[0.9375rem] leading-relaxed text-muted-foreground">
      {{ course.shortDescription }}
    </p>
    <dl class="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-5 text-sm">
      <div
        v-for="item in metadata"
        :key="item.label"
        class="flex items-start gap-2"
      >
        <UIcon
          :name="item.icon"
          class="mt-0.5 size-4 shrink-0 text-gold"
        />
        <div>
          <dt class="text-xs text-muted-foreground">
            {{ item.label }}
          </dt>
          <dd class="font-medium text-foreground">
            {{ item.value }}
          </dd>
        </div>
      </div>
    </dl>
    <div
      v-if="groups.length"
      class="mt-5 space-y-2"
    >
      <div
        v-for="group in groups.slice(0, 2)"
        :key="group.id"
        class="flex items-center justify-between gap-3 rounded-xl bg-surface-soft px-3.5 py-2.5 text-xs"
      >
        <span class="font-semibold text-foreground">{{ group.name }}</span>
        <span class="text-right text-muted-foreground">{{ scheduleSummary(group.sessions) }}</span>
      </div>
      <p
        v-if="groups.length > 2"
        class="text-xs text-muted-foreground"
      >
        + {{ groups.length - 2 }} weitere Gruppe(n)
      </p>
    </div>
    <div class="mt-auto flex items-center justify-between gap-3 pt-6">
      <span class="text-sm font-semibold text-primary">Details ansehen</span>
      <span
        v-if="availability"
        class="inline-flex items-center gap-1.5 text-xs font-medium"
        :class="availabilityClasses[availability.tone].label"
      >
        <span
          class="size-1.5 rounded-full"
          :class="availabilityClasses[availability.tone].dot"
        />
        {{ availability.label }}
      </span>
    </div>
  </NuxtLink>
</template>
