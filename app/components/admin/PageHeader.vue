<script setup lang="ts">
defineProps<{ title: string, description?: string }>()
</script>

<template>
  <header class="mb-7 flex flex-wrap items-end justify-between gap-4">
    <div class="min-w-0">
      <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">
        {{ title }}
      </h1>
      <p
        v-if="description"
        class="mt-2 text-sm text-muted-foreground"
      >
        {{ description }}
      </p>
    </div>
    <slot />
  </header>
</template>
