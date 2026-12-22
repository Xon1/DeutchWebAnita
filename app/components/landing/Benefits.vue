<script setup lang="ts">
import deskImage from '~/assets/images/desk-still-life.jpg'

const items = [
  { icon: 'i-lucide-user-round', title: 'Persönlicher Lernansatz', text: 'Lernen mit individueller Unterstützung.' },
  { icon: 'i-lucide-compass', title: 'Klare Lernstruktur', text: 'Schritt für Schritt Fortschritte machen.' },
  { icon: 'i-lucide-target', title: 'Praxisorientiertes Lernen', text: 'Deutsch im Alltag sicher anwenden.' },
  { icon: 'i-lucide-sparkles', title: 'Eine unterstützende Lernumgebung', text: 'Fragen stellen und ohne Angst vor Fehlern lernen.' },
]
</script>

<template>
  <section class="py-20 md:py-28">
    <div class="container-page grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
      <SiteReveal class="flex flex-col">
        <SiteSectionHeading
          eyebrow="Deine Vorteile"
          title="Lernen, das zu dir passt."
        />
        <div class="relative mt-10 hidden flex-1 overflow-hidden rounded-[1.75rem] lg:block">
          <img
            :src="deskImage"
            alt="Heller Schreibtisch mit Notizbuch, Büchern und Kaffeetasse"
            loading="lazy"
            :width="1600"
            :height="1072"
            class="absolute inset-0 size-full object-cover object-left"
          >
        </div>
      </SiteReveal>
      <div class="grid gap-5 sm:grid-cols-2">
        <SiteReveal
          v-for="(it, i) in items"
          :key="it.title"
          :delay="i * 80"
        >
          <div class="h-full rounded-2xl border bg-card p-7 shadow-soft">
            <span class="grid size-11 place-items-center rounded-xl bg-gold-soft text-gold-foreground">
              <UIcon
                :name="it.icon"
                class="size-5"
              />
            </span>
            <h3 class="mt-6 font-display text-lg font-bold text-foreground">
              {{ it.title }}
            </h3>
            <p class="mt-2 leading-relaxed text-muted-foreground">
              {{ it.text }}
            </p>
          </div>
        </SiteReveal>
        <SiteReveal
          :delay="360"
          class="sm:col-span-2"
        >
          <div class="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed bg-background px-6 py-5 text-sm text-muted-foreground">
            <UIcon
              name="i-lucide-book-open-check"
              class="size-5 text-primary"
            />
            Lernmaterialien bekommst du von mir – du brauchst kein spezielles Buch.
          </div>
        </SiteReveal>
      </div>
    </div>
  </section>
</template>
