<script setup lang="ts">
import type { PlatformRpcResults } from '#shared/platform-results'

const props = defineProps<{ collapsed?: boolean, stats?: PlatformRpcResults['admin_overview'] | null }>()
defineEmits<{ navigate: [] }>()
const profile = await usePublicTeacher()
const route = useRoute()
const busy = ref(false)
const error = ref('')
const nav = [
  { to: '/admin', label: 'Übersicht', icon: 'i-lucide-layout-dashboard' },
  { to: '/admin/kurse', label: 'Kurse', icon: 'i-lucide-book-open' },
  { to: '/admin/termine', label: 'Gruppen & Stundenplan', icon: 'i-lucide-calendar-range' },
  { to: '/admin/anfragen', label: 'Reservierungen', icon: 'i-lucide-inbox' },
  { to: '/admin/nachrichten', label: 'Nachrichten', icon: 'i-lucide-message-square' },
  { to: '/admin/einstellungen', label: 'Einstellungen', icon: 'i-lucide-settings' },
]
const count = (to: string) => to === '/admin/anfragen' ? props.stats?.newRequests : to === '/admin/nachrichten' ? props.stats?.contacts : undefined
const active = (to: string) => route.path === to || (to !== '/admin' && route.path.startsWith(to + '/'))

async function logout() {
  busy.value = true
  error.value = ''
  try {
    await $fetch('/api/v1/auth/logout', { method: 'POST' })
    clearNuxtData(key => key.startsWith('admin:'))
    await navigateTo('/admin/login', { replace: true })
  }
  catch { error.value = 'Abmelden fehlgeschlagen.' }
  finally { busy.value = false }
}
</script>

<template>
  <div class="admin-sidebar flex min-h-full flex-col">
    <NuxtLink
      to="/admin"
      class="flex h-24 items-center gap-3 px-6"
      :class="{ 'justify-center px-2': collapsed }"
      @click="$emit('navigate')"
    >
      <SiteLogoMark class="size-10 shrink-0" />
      <span
        v-if="!collapsed"
        class="font-display text-base font-bold"
      >{{ profile.brandName }}<span class="text-gold">.</span></span>
    </NuxtLink>
    <nav
      aria-label="Dashboard Navigation"
      class="flex-1 space-y-1 px-3"
    >
      <NuxtLink
        v-for="item in nav"
        :key="item.to"
        :to="item.to"
        :aria-label="item.label"
        :title="collapsed ? item.label : undefined"
        :aria-current="active(item.to) ? 'page' : undefined"
        class="relative flex h-11 items-center gap-3 rounded-md px-3 text-[13px] font-medium text-white/70 hover:bg-white/10 hover:text-white"
        :class="[active(item.to) && 'bg-white/10 text-white', collapsed && 'justify-center px-0']"
        @click="$emit('navigate')"
      >
        <UIcon
          :name="item.icon"
          class="size-[18px] shrink-0"
        />
        <span
          v-if="!collapsed"
          class="flex-1"
        >{{ item.label }}</span>
        <span
          v-if="count(item.to)"
          class="rounded bg-gold px-1.5 py-0.5 text-[10px] font-bold text-gold-foreground"
          :class="{ 'absolute right-0 top-0': collapsed }"
        >{{ count(item.to) }}</span>
      </NuxtLink>
    </nav>
    <div class="border-t border-white/15 p-3">
      <NuxtLink
        to="/"
        class="mb-3 flex items-center gap-3 rounded-md px-3 py-2 text-xs text-white/70 hover:bg-white/10"
        title="Website ansehen"
        :aria-label="'Website ansehen'"
        @click="$emit('navigate')"
      >
        <UIcon
          name="i-lucide-arrow-up-right"
          class="size-4"
        /><span v-if="!collapsed">Website ansehen</span>
      </NuxtLink>
      <div
        v-if="!collapsed"
        class="mb-2 flex items-center gap-3 px-2"
      >
        <span class="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-gold-soft text-sm font-semibold text-gold-foreground">
          <img
            v-if="profile.photoUrl"
            :src="profile.photoUrl"
            alt=""
            class="size-full object-cover"
          >
          <template v-else>{{ profile.teacherName.charAt(0) }}</template>
        </span>
        <span class="min-w-0 text-sm font-semibold">{{ profile.teacherName }}<small class="block font-normal text-white/65">Administrator</small></span>
      </div>
      <UButton
        icon="i-lucide-log-out"
        color="neutral"
        variant="ghost"
        aria-label="Abmelden"
        :loading="busy"
        class="text-white hover:bg-white/10 hover:text-white"
        @click="logout"
      >
        <span v-if="!collapsed">Abmelden</span>
      </UButton>
      <p
        v-if="error"
        role="alert"
        class="p-2 text-xs text-white"
      >
        {{ error }}
      </p>
    </div>
  </div>
</template>
