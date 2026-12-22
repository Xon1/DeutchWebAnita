<script setup lang="ts">
const teacherProfile = await usePublicTeacher()

useSeoMeta({
  title: 'Kontakt | Deutsch mit Anita',
  description: 'Fragen zu den Deutschkursen? Schreib Anita eine Nachricht an deutschmitanita@outlook.com.',
  ogTitle: 'Kontakt | Deutsch mit Anita',
  ogDescription: 'Lass uns gemeinsam Deutsch lernen – ich freue mich auf deine Nachricht.',
  ogType: 'website',
  twitterCard: 'summary',
})

const route = useRoute()
const { data: courses } = await usePublicCatalog()
const subject = computed(() => {
  const course = courses.value.find(course => course.slug === route.query.kurs)
  if (!course) return ''
  const group = course.groups.find(group => group.id === route.query.gruppe)
  return [course.title, group?.name].filter(Boolean).join(' · ')
})
</script>

<template>
  <section class="container-page grid gap-12 py-14 md:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
    <div>
      <p class="eyebrow">
        <span
          class="h-px w-6 bg-gold"
          aria-hidden="true"
        /> Kontakt
      </p>
      <h1 class="mt-5 text-balance text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-5xl">
        Lass uns gemeinsam Deutsch lernen.
      </h1>
      <p class="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
        Hast du Fragen zu meinen Kursen oder möchtest du mehr erfahren? Ich freue mich auf deine Nachricht.
      </p>
      <a
        :href="`mailto:${teacherProfile.email}`"
        class="group mt-10 flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card"
      >
        <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
          <UIcon
            name="i-lucide-mail"
            class="size-5"
          />
        </span>
        <span>
          <span class="block text-xs text-muted-foreground">E-Mail</span>
          <span class="block break-all font-display text-lg font-bold text-primary group-hover:underline">{{ teacherProfile.email }}</span>
        </span>
      </a>
      <div class="mt-4 flex items-center gap-4 rounded-2xl border border-dashed p-5">
        <UIcon
          name="i-lucide-message-circle-heart"
          class="size-5 shrink-0 text-gold"
        />
        <p class="text-sm text-muted-foreground">
          Ich antworte so schnell wie möglich – meistens innerhalb von ein bis zwei Werktagen.
        </p>
      </div>
    </div>
    <ContactForm
      :subject="subject"
      :email="teacherProfile.email"
    />
  </section>
</template>
