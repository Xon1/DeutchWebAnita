<script setup lang="ts">
import studyImage from '~/assets/images/study-cards.jpg'

const teacherProfile = await usePublicTeacher()

const timeline = [
  { icon: 'i-lucide-map-pin', title: 'Aufgewachsen im Kosovo', text: 'Ich bin im Kosovo geboren und aufgewachsen. Sprachen haben mich schon immer begeistert.' },
  { icon: 'i-lucide-languages', title: 'Neuanfang in Österreich', text: 'Als ich nach Österreich kam, konnte ich kaum Deutsch. Der Anfang war nicht leicht – im Alltag, beim Einkaufen, bei jedem Gespräch.' },
  { icon: 'i-lucide-footprints', title: 'Jeden Tag ein Stück weiter', text: 'Mit täglicher Übung habe ich Schritt für Schritt Fortschritte gemacht und gemerkt, wie viel Geduld und gute Erklärungen bewirken.' },
  { icon: 'i-lucide-graduation-cap', title: 'Ausbildung DaF/DaZ · 2023', text: 'Im Jahr 2023 habe ich meine Ausbildung in Deutsch als Fremd- und Zweitsprache (DaF/DaZ) abgeschlossen.' },
  { icon: 'i-lucide-heart-handshake', title: 'Heute: Sprachtrainerin', text: 'Heute helfe ich anderen Menschen dabei, Deutsch einfach, verständlich und mit Freude zu lernen.' },
]

const values = [
  { t: 'Verständlich erklärt', d: 'Neue Themen erkläre ich klar und mit Beispielen aus dem Alltag.' },
  { t: 'Praktisch geübt', d: 'Wir sprechen viel – denn Sprache lernt man durch Anwendung.' },
  { t: 'Persönlich begleitet', d: 'Ich nehme mir Zeit für deine Fragen und deinen Lernfortschritt.' },
]

useSeoMeta({
  title: 'Über mich – Deine Sprachtrainerin Anita | Deutsch mit Anita',
  description: 'Anita ist im Kosovo aufgewachsen, hat in Österreich selbst Deutsch gelernt und 2023 ihre Ausbildung in DaF/DaZ abgeschlossen. Heute begleitet sie andere beim Deutschlernen.',
  ogTitle: 'Über mich – Deine Sprachtrainerin Anita',
  ogDescription: 'Persönlich, verständlich und Schritt für Schritt: Anitas Weg zur Sprachtrainerin.',
  ogType: 'profile',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div>
    <section class="relative overflow-hidden">
      <div class="container-page grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div class="motion-safe:animate-in fade-in slide-in-from-bottom-3 duration-700">
          <p class="eyebrow">
            <span
              class="h-px w-6 bg-gold"
              aria-hidden="true"
            /> Über mich
          </p>
          <h1 class="mt-5 text-balance text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-6xl">
            Über mich – Deine Sprachtrainerin {{ teacherProfile.teacherName }}
          </h1>
          <p class="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Hallo! Schön, dass du hier bist. Ich weiß, wie es sich anfühlt, in einem neuen Land eine neue Sprache zu
            lernen – denn ich habe es selbst erlebt. Genau deshalb begleite ich dich heute mit Geduld, klaren
            Erklärungen und viel Praxis.
          </p>
          <div class="mt-9 flex flex-col gap-3 sm:flex-row">
            <SiteButton
              to="/kurse"
              size="xl"
            >
              Kurse entdecken <UIcon name="i-lucide-arrow-right" />
            </SiteButton>
            <SiteButton
              to="/kontakt"
              size="xl"
              variant="outline"
            >
              Schreib mir
            </SiteButton>
          </div>
        </div>
        <div class="relative mx-auto w-full max-w-md">
          <SitePortrait class="aspect-[4/5] w-full shadow-lift rounded-[2.25rem]" />
          <div class="animate-float absolute -left-6 bottom-10 rounded-2xl border bg-card px-4 py-3 shadow-card max-[359px]:-left-4">
            <p class="font-display font-bold text-primary">
              Willkommen!
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="border-y bg-card py-20 md:py-28">
      <div class="container-page grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
        <SiteReveal class="min-w-0">
          <p class="eyebrow">
            <span
              class="h-px w-6 bg-gold"
              aria-hidden="true"
            /> Mein Weg
          </p>
          <h2 class="mt-4 text-3xl font-bold leading-tight wrap-break-word text-foreground sm:text-4xl">
            Vom Deutschlernen zum Deutschunterrichten.
          </h2>
          <div class="mt-8 hidden overflow-hidden rounded-[1.75rem] lg:block">
            <img
              :src="studyImage"
              alt="Lernkarten, Bleistift und Buch auf einem hellen Leinentisch"
              loading="lazy"
              width="1200"
              height="1504"
              class="aspect-[4/5] w-full object-cover"
            >
          </div>
        </SiteReveal>
        <ol class="relative space-y-4 before:absolute before:bottom-6 before:left-[1.4rem] before:top-6 before:w-px before:bg-border">
          <SiteReveal
            v-for="(t, i) in timeline"
            :key="t.title"
            as="li"
            :delay="i * 80"
            class="relative flex gap-5"
          >
            <span class="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border bg-background text-primary shadow-soft">
              <UIcon
                :name="t.icon"
                class="size-[1.1rem]"
              />
            </span>
            <div class="flex-1 rounded-2xl border bg-background p-6">
              <h3 class="font-display text-lg font-bold text-foreground">
                {{ t.title }}
              </h3>
              <p class="mt-2 leading-relaxed text-muted-foreground">
                {{ t.text }}
              </p>
            </div>
          </SiteReveal>
        </ol>
      </div>
    </section>

    <section class="py-20 md:py-28">
      <div class="container-page">
        <SiteReveal>
          <figure class="mx-auto max-w-3xl text-center">
            <UIcon
              name="i-lucide-quote"
              class="mx-auto size-10 text-gold"
            />
            <blockquote class="mt-6 text-balance font-display text-2xl font-semibold leading-snug text-foreground sm:text-3xl">
              „Ich glaube an persönliche Begleitung und an Lernen Schritt für Schritt. Jede Frage ist willkommen – und
              Fehler gehören einfach dazu.“
            </blockquote>
            <figcaption class="mt-6 text-sm font-medium text-muted-foreground">
              {{ teacherProfile.teacherName }}, Sprachtrainerin
            </figcaption>
          </figure>
        </SiteReveal>
        <div class="mt-16 grid gap-5 md:grid-cols-3">
          <SiteReveal
            v-for="(x, i) in values"
            :key="x.t"
            :delay="i * 90"
          >
            <div class="h-full rounded-2xl border bg-card p-7 shadow-soft">
              <span class="font-display text-sm font-bold text-gold">0{{ i + 1 }}</span>
              <h3 class="mt-3 font-display text-lg font-bold text-foreground">
                {{ x.t }}
              </h3>
              <p class="mt-2 leading-relaxed text-muted-foreground">
                {{ x.d }}
              </p>
            </div>
          </SiteReveal>
        </div>
      </div>
    </section>

    <section class="pb-20 md:pb-28">
      <div class="container-page">
        <SiteReveal>
          <div class="flex flex-col items-start justify-between gap-8 rounded-[2rem] bg-ink p-8 text-primary-foreground sm:p-12 md:flex-row md:items-center">
            <div>
              <h2 class="text-3xl font-bold leading-tight sm:text-4xl">
                Lass uns gemeinsam starten.
              </h2>
              <p class="mt-3 max-w-lg text-primary-foreground/75">
                Entdecke meine Kurse und finde das Angebot, das zu dir passt – in der Gruppe oder im Einzelunterricht.
              </p>
            </div>
            <SiteButton
              to="/kurse"
              variant="gold"
              size="xl"
            >
              Kurse entdecken <UIcon name="i-lucide-arrow-right" />
            </SiteButton>
          </div>
        </SiteReveal>
      </div>
    </section>
  </div>
</template>
