<script setup lang="ts">
const items = [
  {
    icon: 'i-lucide-layout-list',
    title: 'Klar und verständlich lernen',
    text: 'Mein Unterricht ist klar strukturiert. Wir lernen Schritt für Schritt, damit du neue Themen wirklich verstehst und sicher anwenden kannst.',
  },
  {
    icon: 'i-lucide-messages-square',
    title: 'Deutsch aktiv sprechen',
    text: 'Sprache lernt man durch Übung. Mit praktischen Aufgaben und einfachen Gesprächen wirst du sicherer im Sprechen und Verstehen.',
  },
  {
    icon: 'i-lucide-heart-handshake',
    title: 'Persönliche Unterstützung',
    text: 'Ob im Gruppenkurs oder im Einzelunterricht – deine Fragen und dein Lernfortschritt stehen für mich im Mittelpunkt.',
  },
]
</script>

<template>
  <section class="py-20 md:py-28">
    <div class="container-page">
      <SiteReveal>
        <SiteSectionHeading
          align="center"
          eyebrow="Mein Unterricht"
          title="Warum Deutsch mit Anita?"
        />
      </SiteReveal>
      <div class="mt-14 grid gap-6 md:grid-cols-3">
        <SiteReveal
          v-for="(it, i) in items"
          :key="it.title"
          :delay="i * 100"
        >
          <article class="group h-full rounded-2xl border bg-card p-8 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card">
            <div class="flex items-center justify-between">
              <span class="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground transition-transform duration-300 group-hover:scale-105">
                <UIcon
                  :name="it.icon"
                  class="size-5"
                />
              </span>
              <span class="font-display text-sm font-bold text-border">0{{ i + 1 }}</span>
            </div>
            <h3 class="mt-7 font-display text-xl font-bold text-foreground">
              {{ it.title }}
            </h3>
            <p class="mt-3 leading-relaxed text-muted-foreground">
              {{ it.text }}
            </p>
          </article>
        </SiteReveal>
      </div>
    </div>
  </section>
</template>
