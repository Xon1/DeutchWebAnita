<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <div>
    <SitePageIntro
      eyebrow="Rechtliches"
      :title="title"
      hyphenate
    />
    <section class="py-14 md:py-20">
      <div class="container-page max-w-3xl">
        <p class="flex items-start gap-2.5 rounded-xl border border-dashed border-gold/60 bg-gold-soft/60 px-5 py-4 text-sm text-gold-foreground">
          <UIcon
            name="i-lucide-triangle-alert"
            class="mt-0.5 size-4 shrink-0"
          />
          Platzhalter: Dieser Text muss vor der Veröffentlichung durch rechtlich geprüfte Angaben ersetzt werden.
        </p>
        <div class="mt-10 space-y-8 leading-relaxed text-foreground/85 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-foreground [&_p]:mt-2">
          <slot />
        </div>
      </div>
    </section>
  </div>
</template>
