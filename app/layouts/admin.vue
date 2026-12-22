<script setup lang="ts">
const collapsed = ref(false)
const open = ref(false)
const { data: stats, refresh } = useAdminOverview()
const route = useRoute()
const sectionNames: Record<string, string> = { kurse: 'Kurse', termine: 'Gruppen & Stundenplan', anfragen: 'Reservierungen', nachrichten: 'Nachrichten', einstellungen: 'Einstellungen' }
const title = computed(() => sectionNames[route.path.split('/')[2] ?? ''] ?? 'Übersicht')
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  timer = setInterval(() => {
    if (!document.hidden) void refresh()
  }, 30000)
})
onBeforeUnmount(() => clearInterval(timer))
useSeoMeta({ robots: 'noindex, nofollow' })
</script>

<template>
  <div
    class="min-h-screen bg-background text-foreground lg:grid"
    :class="collapsed ? 'lg:grid-cols-[4.5rem_minmax(0,1fr)]' : 'lg:grid-cols-[15.75rem_minmax(0,1fr)]'"
  >
    <aside class="admin-sidebar sticky top-0 hidden h-screen overflow-y-auto lg:block">
      <AdminSidebar
        :stats="stats"
        :collapsed="collapsed"
      />
    </aside>
    <div class="min-w-0">
      <header class="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b bg-card px-4 sm:px-8">
        <div class="flex min-w-0 items-center gap-3">
          <USlideover
            v-model:open="open"
            side="left"
            title="Dashboard Navigation"
            :ui="{ content: 'max-w-72', body: 'p-0 sm:p-0' }"
          >
            <UButton
              icon="i-lucide-menu"
              variant="ghost"
              color="neutral"
              aria-label="Menü öffnen"
              class="lg:hidden"
            />
            <template #body>
              <AdminSidebar
                :stats="stats"
                @navigate="open = false"
              />
            </template>
          </USlideover>
          <UButton
            :icon="collapsed ? 'i-lucide-panel-left-open' : 'i-lucide-panel-left-close'"
            variant="ghost"
            color="neutral"
            aria-label="Sidebar umschalten"
            class="hidden lg:inline-flex"
            @click="collapsed = !collapsed"
          />
          <span class="hidden text-sm text-muted-foreground sm:inline">Kursverwaltung</span><UIcon
            name="i-lucide-chevron-right"
            class="hidden size-4 text-muted-foreground sm:inline"
          />
          <span class="truncate text-sm font-semibold">{{ title }}</span>
        </div>
        <UButton
          to="/admin/anfragen"
          icon="i-lucide-bell"
          variant="ghost"
          color="neutral"
          aria-label="Neue Reservierungen"
        >
          <span
            v-if="stats?.newRequests"
            class="rounded-full bg-gold px-1.5 text-xs text-gold-foreground"
          >{{ stats.newRequests }}</span>
        </UButton>
      </header>
      <main class="mx-auto max-w-[100rem] px-4 py-7 sm:px-8 lg:py-10">
        <slot />
      </main>
    </div>
  </div>
</template>
