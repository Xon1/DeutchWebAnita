<script setup lang="ts">
defineProps<{ eyebrow: string, title: string, description?: string, hyphenate?: boolean }>()
</script>

<template>
  <section class="relative overflow-hidden border-b bg-card">
    <div class="dotted-grid pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 opacity-60 [mask-image:linear-gradient(to_left,black,transparent)] md:block" />
    <div class="container-page relative py-16 md:py-24">
      <p class="eyebrow">
        <span
          class="h-px w-6 bg-gold"
          aria-hidden="true"
        /> {{ eyebrow }}
      </p>
      <h1
        class="mt-4 max-w-3xl text-balance text-4xl font-bold leading-[1.08] wrap-break-word text-foreground sm:text-5xl md:text-[3.5rem]"
        :class="{ 'hyphens-auto': hyphenate }"
      >
        {{ title }}
      </h1>
      <p
        v-if="description"
        class="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground"
      >
        {{ description }}
      </p>
    </div>
  </section>
</template>
