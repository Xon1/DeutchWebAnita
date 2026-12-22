<script setup lang="ts">
defineProps<{ title: string, description: string, titleTag?: 'h1' | 'h2' | 'h3' }>()
</script>

<template>
  <div class="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
    <span class="grid size-14 place-items-center rounded-2xl bg-surface-soft text-primary">
      <UIcon
        name="i-lucide-book-open"
        class="size-6"
      />
    </span>
    <component
      :is="titleTag ?? 'h3'"
      class="mt-5 font-display text-lg font-bold text-foreground"
    >
      {{ title }}
    </component>
    <p class="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
      {{ description }}
    </p>
    <div
      v-if="$slots.default"
      class="mt-6"
    >
      <slot />
    </div>
  </div>
</template>
