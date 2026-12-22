<script setup lang="ts">
import { siteNavigation } from '~/data/landing'

const teacherProfile = await usePublicTeacher()

const scrolled = ref(false)
const open = ref(false)
const route = useRoute()

function isActive(to: string) {
  return route.path === to || (to !== '/' && route.path.startsWith(to + '/'))
}
let desktop: MediaQueryList | undefined

function updateScroll() {
  scrolled.value = window.scrollY > 8
}

function closeOnDesktop(event: MediaQueryListEvent) {
  if (event.matches) open.value = false
}

onMounted(() => {
  updateScroll()
  window.addEventListener('scroll', updateScroll, { passive: true })
  desktop = window.matchMedia('(min-width: 64rem)')
  desktop.addEventListener('change', closeOnDesktop)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateScroll)
  desktop?.removeEventListener('change', closeOnDesktop)
})
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b transition-all duration-300"
    :class="scrolled ? 'border-border/80 bg-background/85 backdrop-blur-xl' : 'border-transparent bg-background'"
  >
    <div class="container-page flex h-[4.5rem] items-center justify-between gap-6">
      <NuxtLink
        to="/"
        class="group inline-flex items-center gap-2.5"
        aria-label="Deutsch mit Anita – Startseite"
      >
        <SiteLogoMark />
        <span class="flex flex-col leading-none">
          <span class="font-display text-[1.05rem] font-bold tracking-tight text-primary">{{ teacherProfile.brandName }}</span>
          <span class="mt-1 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-muted-foreground">Deutsch lernen</span>
        </span>
      </NuxtLink>

      <nav
        aria-label="Hauptnavigation"
        class="hidden items-center gap-1 lg:flex"
      >
        <NuxtLink
          v-for="item in siteNavigation"
          :key="item.to"
          :to="item.to"

          :aria-current="route.path === item.to ? 'page' : undefined"
          :class="isActive(item.to) ? 'bg-surface-soft text-primary' : 'text-muted-foreground'"
          class="rounded-full px-4 py-2 text-sm font-medium transition-colors hover:text-primary"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="hidden lg:block">
        <SiteButton to="/kurse">
          Kurs entdecken <UIcon name="i-lucide-arrow-right" />
        </SiteButton>
      </div>

      <USlideover
        v-model:open="open"
        title="Menü"
        :close="false"
        :transition="false"
        :ui="{
          overlay: 'bg-black/80 motion-safe:data-[state=open]:animate-in motion-safe:data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0',
          content: 'w-[86vw] max-w-sm border-l border-border bg-background ring-0 motion-safe:data-[state=open]:animate-in motion-safe:data-[state=closed]:animate-out data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right data-[state=open]:duration-500 data-[state=closed]:duration-300',
        }"
      >
        <SiteButton
          variant="outline"
          size="icon"
          class="lg:hidden"
          aria-label="Menü öffnen"
        >
          <UIcon name="i-lucide-menu" />
        </SiteButton>

        <template #content>
          <div class="overflow-y-auto">
            <div class="border-b px-6 py-5">
              <h2 class="font-display text-lg font-semibold text-primary">
                Menü
              </h2>
            </div>
            <button
              type="button"
              aria-label="Menü schließen"
              class="absolute right-4 top-4 cursor-pointer rounded-sm bg-secondary opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              @click="open = false"
            >
              <UIcon
                name="i-lucide-x"
                class="block size-4"
              />
            </button>
            <nav
              aria-label="Mobile Navigation"
              class="flex flex-col gap-1 p-4"
            >
              <NuxtLink
                v-for="item in siteNavigation"
                :key="item.to"
                :to="item.to"

                :aria-current="route.path === item.to ? 'page' : undefined"
                :class="isActive(item.to) ? 'bg-surface-soft text-primary' : 'text-foreground'"
                class="flex items-center justify-between rounded-xl px-4 py-3.5 font-display text-lg font-semibold transition-colors hover:bg-surface-soft"
                @click="open = false"
              >
                {{ item.label }}
                <UIcon
                  name="i-lucide-arrow-right"
                  class="size-4 text-muted-foreground"
                />
              </NuxtLink>
            </nav>
            <div class="space-y-3 border-t p-6">
              <SiteButton
                to="/kurse"
                size="lg"
                class="w-full"
                @click="open = false"
              >
                Kurs entdecken
              </SiteButton>
              <p class="text-center text-sm text-muted-foreground">
                {{ teacherProfile.email }}
              </p>
            </div>
          </div>
        </template>
      </USlideover>
    </div>
  </header>
</template>
