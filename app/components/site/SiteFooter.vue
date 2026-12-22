<script setup lang="ts">
import { siteNavigation } from '~/data/landing'

const teacherProfile = await usePublicTeacher()

const pageLinks = siteNavigation.filter(link => link.to !== '/faq')
const legalLinks = [
  { to: '/impressum', label: 'Impressum' },
  { to: '/datenschutz', label: 'Datenschutzerklärung' },
]
const year = useState('copyright-year', () => new Date().getFullYear())
</script>

<template>
  <footer class="border-t bg-card">
    <div class="container-page grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
      <div class="max-w-sm">
        <div class="flex items-center gap-2.5">
          <SiteLogoMark />
          <span class="font-display text-lg font-bold text-primary">{{ teacherProfile.brandName }}</span>
        </div>
        <p class="mt-5 leading-relaxed text-muted-foreground">
          {{ teacherProfile.intro }}
        </p>
        <a
          :href="`mailto:${teacherProfile.email}`"
          class="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          <UIcon
            name="i-lucide-mail"
            class="size-4"
          /> {{ teacherProfile.email }}
        </a>
      </div>
      <nav aria-label="Footer Navigation">
        <p class="eyebrow text-muted-foreground">
          Seiten
        </p>
        <ul class="mt-5 space-y-3">
          <li
            v-for="link in pageLinks"
            :key="link.to"
          >
            <NuxtLink
              :to="link.to"

              class="text-sm text-foreground/80 transition-colors hover:text-primary"
            >
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>
      <nav aria-label="Rechtliches">
        <p class="eyebrow text-muted-foreground">
          Rechtliches
        </p>
        <ul class="mt-5 space-y-3">
          <li
            v-for="link in legalLinks"
            :key="link.to"
          >
            <NuxtLink
              :to="link.to"
              class="text-sm text-foreground/80 transition-colors hover:text-primary"
            >
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </div>
    <div class="border-t">
      <div class="container-page flex flex-col items-center justify-between gap-3 py-6 text-xs text-muted-foreground sm:flex-row">
        <p>© {{ year }} {{ teacherProfile.brandName }}. Alle Rechte vorbehalten.</p>
        <NuxtLink
          to="/admin/login"
          external
          class="transition-colors hover:text-primary"
        >
          Lehrerinnen-Login
        </NuxtLink>
      </div>
    </div>
  </footer>
</template>
