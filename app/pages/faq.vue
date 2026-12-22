<script setup lang="ts">
useSeoMeta({
  title: 'Häufige Fragen (FAQ) | Deutsch mit Anita',
  description: 'Antworten zu Vorkenntnissen, Einzelunterricht, Lernmaterial, Bezahlung und Kursdauer.',
  ogTitle: 'Häufige Fragen | Deutsch mit Anita',
  ogDescription: 'Alles Wichtige rund um die Deutschkurse mit Anita.',
  ogType: 'website',
  twitterCard: 'summary',
})
</script>

<template>
  <div>
    <SitePageIntro
      eyebrow="FAQ"
      title="Häufige Fragen"
      description="Hier findest du Antworten auf die wichtigsten Fragen rund um meine Deutschkurse."
    />
    <section class="py-14 md:py-20">
      <div class="container-page grid gap-10 lg:grid-cols-[1fr_20rem]">
        <SiteFaqList />
        <aside class="h-fit rounded-2xl border bg-card p-7 shadow-soft">
          <span class="grid size-11 place-items-center rounded-xl bg-gold-soft text-gold-foreground">
            <UIcon
              name="i-lucide-mail"
              class="size-5"
            />
          </span>
          <h2 class="mt-5 font-display text-lg font-bold text-foreground">
            Noch Fragen?
          </h2>
          <p class="mt-2 text-sm leading-relaxed text-muted-foreground">
            Schreib mir einfach – ich antworte dir gern persönlich.
          </p>
          <SiteButton
            to="/kontakt"
            class="mt-6 w-full"
          >
            Kontakt aufnehmen
          </SiteButton>
        </aside>
      </div>
    </section>
  </div>
</template>
