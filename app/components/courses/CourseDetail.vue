<script setup lang="ts">
import { upcomingGroups, type PublicCourse } from '#shared/catalog'

const props = defineProps<{ course: PublicCourse, preview?: boolean }>()
const today = useCatalogDate()
const groups = computed(() => {
  const upcoming = upcomingGroups(props.course, today.value)
  return upcoming.length ? upcoming : props.course.groups
})
const paragraphs = computed(() => (props.course.description || props.course.shortDescription).split(/\n{2,}/).filter(Boolean))

const facts = computed(() => {
  const { duration, lessonsPerWeek, lessonMinutes, maxParticipants, type } = props.course
  const facts: { icon: string, label: string, value: string }[] = []
  if (duration) facts.push({ icon: 'i-lucide-clock', label: 'Kursdauer', value: duration })
  if (lessonsPerWeek) facts.push({ icon: 'i-lucide-repeat', label: 'Pro Woche', value: `${lessonsPerWeek} Unterrichtseinheiten` })
  if (lessonMinutes) facts.push({ icon: 'i-lucide-timer', label: 'Einheit', value: `${lessonMinutes} Minuten` })
  if (type === 'gruppe' && maxParticipants) facts.push({ icon: 'i-lucide-users', label: 'Gruppengröße', value: `max. ${maxParticipants} Personen` })
  if (type === 'einzel') facts.push({ icon: 'i-lucide-calendar-check', label: 'Termine', value: 'Nach persönlicher Vereinbarung' })
  return facts
})
</script>

<template>
  <div>
    <CoursesCourseBadges
      :level="course.level"
      :type="course.type"
    />
    <h1 class="mt-5 max-w-3xl text-balance text-4xl font-bold leading-[1.08] text-foreground sm:text-5xl">
      {{ course.title }}
    </h1>
    <p class="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
      {{ course.shortDescription }}
    </p>
    <div class="mt-12 grid gap-10 lg:grid-cols-[1fr_20rem]">
      <div class="space-y-4 text-[1.0625rem] leading-[1.75] text-foreground/85">
        <h2 class="font-display text-xl font-bold text-foreground">
          Was dich erwartet
        </h2>
        <p
          v-for="(paragraph, index) in paragraphs"
          :key="index"
        >
          {{ paragraph }}
        </p>
        <p
          v-if="!paragraphs.length"
          class="text-muted-foreground"
        >
          Noch keine ausführliche Beschreibung.
        </p>
      </div>
      <aside class="h-fit rounded-2xl border bg-card p-6 shadow-soft">
        <h2 class="font-display text-base font-bold text-foreground">
          Auf einen Blick
        </h2>
        <dl class="mt-4 space-y-4">
          <div
            v-for="fact in facts"
            :key="fact.label"
            class="flex gap-3"
          >
            <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-foreground">
              <UIcon
                :name="fact.icon"
                class="size-4"
              />
            </span>
            <div>
              <dt class="text-xs text-muted-foreground">
                {{ fact.label }}
              </dt>
              <dd class="text-sm font-semibold text-foreground">
                {{ fact.value }}
              </dd>
            </div>
          </div>
          <div
            v-if="course.price"
            class="border-t pt-4"
          >
            <dt class="text-xs text-muted-foreground">
              Preis
            </dt>
            <dd class="font-display text-xl font-bold text-primary">
              {{ course.price }}
            </dd>
          </div>
        </dl>
      </aside>
    </div>

    <section
      v-if="course.type === 'gruppe'"
      class="mt-16"
      aria-labelledby="gruppen"
    >
      <h2
        id="gruppen"
        class="font-display text-2xl font-bold text-foreground sm:text-3xl"
      >
        Wähle deine Gruppe
      </h2>
      <p class="mt-3 max-w-2xl text-muted-foreground">
        Jede Gruppe hat einen festen Wochenplan. Du wählst eine Gruppe und besuchst alle Unterrichtstermine dieser Gruppe.
      </p>
      <div
        v-if="groups.length"
        class="mt-8 grid gap-5 md:grid-cols-2"
      >
        <CoursesGroupScheduleCard
          v-for="group in groups"
          :key="group.id"
          :course-slug="course.slug"
          :preview="preview"
          :group="group"
        />
      </div>
      <div
        v-else
        class="mt-8 rounded-2xl border border-dashed bg-card p-8 text-center text-muted-foreground"
      >
        Für diesen Kurs sind gerade keine Gruppen geplant. Schreib mir gern, wenn du Interesse hast.
      </div>
      <p class="mt-6 inline-flex items-start gap-2 text-sm text-muted-foreground">
        <UIcon
          name="i-lucide-info"
          class="mt-0.5 size-4 shrink-0 text-gold"
        />
        Deine Anfrage ist noch keine verbindliche Platzbestätigung. Ich melde mich persönlich bei dir.
      </p>
    </section>

    <section
      v-else
      class="mt-16 overflow-hidden rounded-3xl bg-ink p-8 text-primary-foreground sm:p-12"
      aria-labelledby="einzel"
    >
      <div class="grid items-center gap-8 md:grid-cols-[1fr_auto]">
        <div>
          <UIcon
            name="i-lucide-message-circle"
            class="size-7 text-gold"
          />
          <h2
            id="einzel"
            class="mt-4 font-display text-2xl font-bold sm:text-3xl"
          >
            Termine nach Vereinbarung
          </h2>
          <p class="mt-3 max-w-xl leading-relaxed text-primary-foreground/75">
            {{ course.flexNote || 'Für Einzelunterricht gibt es keine festen Gruppenzeiten.' }} Sende mir eine Anfrage – ich melde mich bei dir und wir finden gemeinsam passende Zeiten.
          </p>
        </div>
        <SiteButton
          v-if="!preview"
          :to="'/anmeldung/' + course.slug"
          variant="gold"
          size="xl"
          class="max-w-full whitespace-normal text-center"
        >
          Einzelunterricht anfragen <UIcon name="i-lucide-arrow-right" />
        </SiteButton>
      </div>
    </section>
  </div>
</template>
