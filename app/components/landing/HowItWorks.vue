<script setup lang="ts">
const steps = [
  { icon: 'i-lucide-mouse-pointer-click', title: 'Kurs auswählen', text: 'Entdecke unsere Deutschkurse und finde das passende Angebot.' },
  { icon: 'i-lucide-send', title: 'Anmeldung anfragen', text: 'Wähle bei Gruppenkursen deinen Wunschtermin und sende deine Anfrage.' },
  { icon: 'i-lucide-mail-check', title: 'Persönliche Rückmeldung erhalten', text: 'Ich melde mich bei dir, um die nächsten Schritte zu besprechen.' },
]
</script>

<template>
  <section class="bg-ink py-20 text-primary-foreground md:py-28">
    <div class="container-page">
      <SiteReveal>
        <div class="max-w-2xl">
          <p class="eyebrow text-gold">
            <span
              class="h-px w-6 bg-gold"
              aria-hidden="true"
            /> So funktioniert's
          </p>
          <h2 class="mt-4 text-3xl font-bold leading-tight sm:text-4xl md:text-[2.75rem]">
            In drei Schritten zu deinem Kurs.
          </h2>
        </div>
      </SiteReveal>
      <ol class="mt-14 grid gap-6 md:grid-cols-3">
        <SiteReveal
          v-for="(s, i) in steps"
          :key="s.title"
          as="li"
          :delay="i * 110"
        >
          <div class="relative h-full rounded-2xl border border-primary-foreground/10 bg-primary-foreground/[0.04] p-8">
            <div class="flex items-center gap-4">
              <span class="grid size-12 place-items-center rounded-full bg-gold font-display text-lg font-bold text-gold-foreground">
                {{ i + 1 }}
              </span>
              <UIcon
                :name="s.icon"
                class="size-5 text-primary-foreground/50"
              />
            </div>
            <h3 class="mt-7 font-display text-xl font-bold">
              {{ s.title }}
            </h3>
            <p class="mt-3 leading-relaxed text-primary-foreground/70">
              {{ s.text }}
            </p>
          </div>
        </SiteReveal>
      </ol>
      <SiteReveal :delay="300">
        <p class="mt-10 inline-flex items-start gap-2.5 rounded-xl bg-primary-foreground/[0.06] px-5 py-4 text-sm text-primary-foreground/80">
          <UIcon
            name="i-lucide-info"
            class="mt-0.5 size-4 shrink-0 text-gold"
          />
          Wichtig: Deine Anfrage ist noch keine automatische Platzbestätigung. Wir besprechen alles persönlich.
        </p>
      </SiteReveal>
    </div>
  </section>
</template>
