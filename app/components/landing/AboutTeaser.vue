<script setup lang="ts">
const teacherProfile = await usePublicTeacher()
</script>

<template>
  <section class="py-8 md:py-12">
    <div class="container-page">
      <div class="grid items-center gap-12 overflow-hidden rounded-[2rem] border bg-card p-6 shadow-soft sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:p-14">
        <SiteReveal class="relative">
          <SitePortrait class="aspect-[4/5] w-full rounded-[1.75rem]" />
          <div class="absolute -bottom-4 right-6 rounded-2xl bg-ink px-5 py-4 text-primary-foreground shadow-lift">
            <p class="text-xs uppercase tracking-[0.14em] text-primary-foreground/60">
              Ausbildung
            </p>
            <p class="mt-1 font-display font-bold">
              DaF/DaZ · 2023
            </p>
          </div>
        </SiteReveal>
        <SiteReveal :delay="120">
          <p class="eyebrow">
            <span
              class="h-px w-6 bg-gold"
              aria-hidden="true"
            /> Über mich
          </p>
          <h2 class="mt-4 text-4xl font-bold leading-tight text-foreground sm:text-5xl">
            Hallo, ich bin {{ teacherProfile.teacherName }}.
          </h2>
          <div class="mt-7 space-y-4 text-[1.0625rem] leading-[1.75] text-foreground/80">
            <p>Ich bin Sprachtrainerin und liebe es, Menschen beim Deutschlernen zu begleiten.</p>
            <p>
              Ich bin im Kosovo geboren und aufgewachsen. Als ich nach Österreich kam, konnte ich kaum Deutsch. Ich
              weiß deshalb aus eigener Erfahrung, wie herausfordernd es ist, eine neue Sprache zu lernen.
            </p>
            <p>
              Mit täglicher Übung habe ich Schritt für Schritt Fortschritte gemacht. Im Jahr 2023 absolvierte ich
              meine Ausbildung in Deutsch als Fremd- und Zweitsprache (DaF/DaZ).
            </p>
            <p>Heute helfe ich anderen Menschen dabei, Deutsch einfach, verständlich und mit Freude zu lernen.</p>
          </div>
          <SiteButton
            to="/ueber-mich"
            size="lg"
            class="mt-9"
          >
            Mehr über Anita erfahren <UIcon
              name="i-lucide-arrow-right"
              class="size-4"
            />
          </SiteButton>
        </SiteReveal>
      </div>
    </div>
  </section>
</template>
