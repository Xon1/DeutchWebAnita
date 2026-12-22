<script setup lang="ts">
import type { CoursePreview } from '#shared/catalog'

defineProps<Pick<CoursePreview, 'level' | 'type'>>()
const badgeClass = 'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors'
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <span
      :class="badgeClass"
      class="border-primary/15 bg-primary/[0.06] tracking-wide text-primary"
    >{{ level === 'Sonstiges' ? 'Alle Niveaus' : level }}</span>
    <span
      :class="[badgeClass, type === 'gruppe' ? 'bg-primary/[0.07] text-primary' : 'bg-gold-soft text-gold-foreground']"
      class="border-transparent"
    >
      <UIcon
        :name="type === 'gruppe' ? 'i-lucide-users' : 'i-lucide-user'"
        class="size-3"
      />
      {{ type === 'gruppe' ? 'Gruppenkurs' : 'Einzelunterricht' }}
    </span>
  </div>
</template>
