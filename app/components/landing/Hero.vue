<script setup lang="ts">
const trust = [
  { icon: 'i-lucide-heart-handshake', label: 'Persönliche Betreuung' },
  { icon: 'i-lucide-messages-square', label: 'Praxisnaher Unterricht' },
  { icon: 'i-lucide-gauge', label: 'Lernen in deinem Tempo' },
]

const levels = ['A1', 'A2', 'B1']
</script>

<template>
  <section class="relative overflow-hidden">
    <div class="dotted-grid pointer-events-none absolute -right-20 top-10 h-[28rem] w-[28rem] opacity-70 [mask-image:radial-gradient(circle,black,transparent_70%)]" />
    <div class="container-page relative grid items-center gap-14 pb-20 pt-10 md:pt-16 lg:grid-cols-[1.08fr_1fr] lg:gap-16 lg:pb-28">
      <div class="min-w-0 motion-reduce:animate-none animate-in fade-in slide-in-from-bottom-3 duration-700 lg:min-w-auto">
        <span class="inline-flex items-center gap-2 rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold text-primary shadow-soft">
          <span class="size-1.5 rounded-full bg-gold" /> Deutsch lernen mit Anita
        </span>
        <h1 class="mt-7 text-balance text-[clamp(1.875rem,9.8vw,2.75rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-6xl lg:text-[clamp(3rem,5.2vw,4.25rem)]">
          Dein Start in die
          <span class="relative whitespace-nowrap text-primary">
            <svg
              viewBox="0 0 300 12"
              class="absolute -bottom-2 left-0 h-3 w-full text-gold"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M2 9c60-6 140-8 296-3"
                stroke="currentColor"
                stroke-width="3.5"
                fill="none"
                stroke-linecap="round"
              />
            </svg>{{ 'deutsche Sprache' }}</span>.
        </h1>
        <p class="mt-8 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
          Möchtest du Deutsch lernen? Dann bist du hier genau richtig. Ich begleite dich Schritt für Schritt – mit
          verständlichen Erklärungen, praktischen Übungen und persönlicher Unterstützung.
        </p>
        <div class="mt-9 flex flex-col gap-3 sm:flex-row">
          <SiteButton
            to="/kurse"
            size="xl"
          >
            Kurse entdecken <UIcon
              name="i-lucide-arrow-right"
              class="size-4"
            />
          </SiteButton>
          <SiteButton
            to="/ueber-mich"
            size="xl"
            variant="outline"
          >
            Mehr über mich
          </SiteButton>
        </div>
        <ul class="mt-12 grid gap-4 border-t pt-8 sm:grid-cols-3">
          <li
            v-for="t in trust"
            :key="t.label"
            class="flex items-center gap-3"
          >
            <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-foreground">
              <UIcon
                :name="t.icon"
                class="size-[1.1rem]"
              />
            </span>
            <span class="text-sm font-medium leading-snug text-foreground">{{ t.label }}</span>
          </li>
        </ul>
      </div>

      <div class="relative mx-auto w-full max-w-md animate-in fade-in zoom-in-95 duration-1000 motion-reduce:animate-none lg:max-w-none">
        <div
          class="absolute -inset-4 -z-10 rotate-3 rounded-[2.5rem] border bg-card/60"
          aria-hidden="true"
        />
        <SitePortrait class="aspect-[4/5] w-full shadow-lift rounded-[2.25rem]" />

        <div class="animate-float absolute -left-4 top-10 rounded-2xl border bg-card px-4 py-3 shadow-card sm:-left-10">
          <p class="font-display text-lg font-bold text-primary">
            Hallo!
          </p>
          <p class="text-xs text-muted-foreground">
            Schön, dass du da bist.
          </p>
        </div>
        <div class="animate-float absolute -right-3 top-1/2 flex items-center gap-2 rounded-2xl border bg-card px-4 py-3 shadow-card [animation-delay:1.5s] sm:-right-8">
          <span class="grid size-8 place-items-center rounded-full bg-success-soft text-success">
            <UIcon
              name="i-lucide-smile"
              class="size-4"
            />
          </span>
          <p class="font-display font-bold text-foreground">
            Sehr gut!
          </p>
        </div>
        <div class="animate-float absolute -bottom-5 left-8 flex gap-2 rounded-2xl border bg-card p-2.5 shadow-card [animation-delay:3s]">
          <span
            v-for="(level, index) in levels"
            :key="level"
            :class="index === 0 ? 'rounded-lg bg-primary px-2.5 py-1 font-display text-xs font-bold text-primary-foreground' : 'rounded-lg bg-surface-soft px-2.5 py-1 font-display text-xs font-bold text-primary'"
          >
            {{ level }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
