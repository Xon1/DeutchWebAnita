<script setup lang="ts">
defineProps<{
  eyebrow: string
  title: string
  description?: string
  align?: 'center'
}>()
</script>

<template>
  <div :class="['flex flex-col gap-6', align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between']">
    <div :class="['max-w-2xl', align === 'center' && 'mx-auto']">
      <p class="eyebrow">
        <span
          class="h-px w-6 bg-gold"
          aria-hidden="true"
        />
        {{ eyebrow }}
      </p>
      <h2 class="mt-4 text-balance text-3xl font-bold leading-[1.12] text-foreground sm:text-4xl md:text-[2.75rem]">
        {{ title }}
      </h2>
      <p
        v-if="description"
        class="mt-4 text-pretty text-lg leading-relaxed text-muted-foreground"
      >
        {{ description }}
      </p>
    </div>
    <slot name="action" />
  </div>
</template>
