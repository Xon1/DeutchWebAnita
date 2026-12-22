<script setup lang="ts">
import { formatCourseDate, groupAvailability, sortSessions, timeRange, weekdayLabel, type CourseGroup } from '#shared/catalog'

const props = defineProps<{ courseSlug: string, group: CourseGroup, preview?: boolean }>()
const sessions = computed(() => sortSessions(props.group.sessions))
const availability = computed(() => groupAvailability(props.group))
const availabilityColors = { success: 'text-success', gold: 'text-gold-foreground', muted: '' }
</script>

<template>
  <article class="flex h-full flex-col rounded-2xl border bg-card p-6 shadow-soft transition-all duration-300 hover:border-primary/25 hover:shadow-card">
    <div class="flex items-start justify-between gap-3">
      <div>
        <h3 class="font-display text-lg font-bold text-foreground">
          {{ group.name || 'Gruppe' }}
        </h3>
        <p class="mt-1.5 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <UIcon
            name="i-lucide-calendar-days"
            class="size-4 text-gold"
          />
          Start: <span class="font-semibold text-foreground">{{ group.startDate ? formatCourseDate(group.startDate) : 'folgt' }}</span>
        </p>
        <p
          v-if="group.endDate"
          class="mt-1 pl-[1.375rem] text-xs text-muted-foreground"
        >
          Ende: {{ formatCourseDate(group.endDate) }}
        </p>
      </div>
    </div>
    <ul class="mt-5 divide-y rounded-xl border bg-background">
      <li
        v-for="(session, index) in sessions"
        :key="session.id ?? index"
        class="flex flex-wrap items-center justify-between gap-x-2 px-4 py-2.5 text-sm"
      >
        <span class="font-medium text-foreground">{{ weekdayLabel(session.weekday) }}</span>
        <span class="tabular-nums text-muted-foreground">{{ timeRange(session) }} Uhr</span>
      </li>
      <li
        v-if="!sessions.length"
        class="px-4 py-3 text-sm text-muted-foreground"
      >
        Noch keine Unterrichtstage
      </li>
    </ul>
    <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      <span v-if="sessions.length">Du besuchst alle {{ sessions.length }} Termine pro Woche.</span>
      <span
        v-if="availability"
        class="inline-flex items-center gap-1"
        :class="availabilityColors[availability.tone]"
      >
        <UIcon
          name="i-lucide-users"
          class="size-3.5"
        /> {{ availability.label }}
      </span>
    </div>
    <div
      v-if="!preview"
      class="mt-auto pt-6"
    >
      <SiteButton
        :to="{ path: '/anmeldung/' + courseSlug, query: { gruppe: group.id } }"
        class="w-full whitespace-normal text-center"
      >
        Diese Gruppe auswählen <UIcon name="i-lucide-arrow-right" />
      </SiteButton>
    </div>
  </article>
</template>
