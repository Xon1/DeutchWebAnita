<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Anmelden | Deutsch mit Anita', robots: 'noindex' })

const route = useRoute()
const forgot = ref(false)
const email = ref('')
const password = ref('')
const busy = ref(false)
const ready = ref(false)
onMounted(() => {
  ready.value = true
})
const notice = ref('')
const messages: Record<string, string> = {
  expired: 'Bitte melde dich an oder fordere einen neuen Link an.',
  forbidden: 'Dieses Konto ist nicht für die Kursverwaltung freigegeben.',
  unavailable: 'Die Anmeldung ist vorübergehend nicht verfügbar.',
}
const error = ref(typeof route.query.state === 'string' ? messages[route.query.state] ?? '' : '')
if (route.query.state === 'reset') notice.value = 'Dein Passwort wurde aktualisiert.'

function toggle() {
  forgot.value = !forgot.value
  password.value = ''
  error.value = ''
  notice.value = ''
}

async function submit() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  notice.value = ''
  try {
    if (forgot.value) {
      await $fetch('/api/v1/auth/forgot', { method: 'POST', body: { email: email.value } })
      notice.value = 'Wenn ein Konto zu dieser Adresse existiert, erhältst du einen Link per E-Mail.'
    }
    else {
      await $fetch('/api/v1/auth/login', { method: 'POST', body: { email: email.value, password: password.value } })
      await navigateTo('/admin')
    }
  }
  catch (failure) {
    const status = (failure as { statusCode?: number }).statusCode
    if (status === 403) error.value = 'Dieses Konto ist nicht für die Kursverwaltung freigegeben.'
    else if (status === 429) error.value = 'Zu viele Versuche. Bitte warte kurz und versuche es erneut.'
    else if (status === 503) error.value = messages.unavailable!
    else error.value = forgot.value ? 'Bitte überprüfe deine E-Mail-Adresse.' : 'Bitte überprüfe E-Mail-Adresse und Passwort.'
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="grid min-h-screen lg:grid-cols-2">
    <div class="relative hidden overflow-hidden bg-[#182c29] p-12 text-[#e9f1ef] lg:flex lg:flex-col lg:justify-between">
      <div class="dotted-grid absolute inset-0 opacity-20" />
      <NuxtLink
        to="/"
        class="relative inline-flex items-center gap-2.5 self-start"
      >
        <SiteLogoMark />
        <span class="font-display font-bold">Deutsch mit Anita</span>
      </NuxtLink>
      <div class="relative max-w-md">
        <p class="mb-4 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-gold uppercase">
          <UIcon
            name="i-lucide-shield-check"
            class="size-4"
          /> Kursverwaltung
        </p>
        <p class="font-display text-5xl font-bold leading-tight">
          Kurse, Gruppen &amp; Reservierungen.
        </p>
        <p class="mt-5 text-lg leading-relaxed opacity-70">
          Plane Unterrichtszeiten, verwalte Gruppenkapazitäten und bearbeite eingehende Reservierungen zentral an einem Ort.
        </p>
      </div>
      <div class="relative flex gap-2">
        <span
          v-for="level in ['A1', 'A2', 'B1', 'Grammatik']"
          :key="level"
          class="rounded-md border border-white/20 px-3 py-1.5 font-display text-xs font-bold"
        >
          {{ level }}
        </span>
      </div>
    </div>

    <div class="flex items-center justify-center px-5 py-16">
      <div class="w-full max-w-sm">
        <NuxtLink
          to="/"
          class="mb-8 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <UIcon
            name="i-lucide-arrow-left"
            class="size-3.5"
          /> Zur Website
        </NuxtLink>
        <div class="mb-8 flex items-center gap-2.5 lg:hidden">
          <SiteLogoMark /> <span class="font-display font-bold">Deutsch mit Anita</span>
        </div>
        <h1 class="text-3xl font-bold text-foreground">
          {{ forgot ? 'Passwort zurücksetzen' : 'Anmelden' }}
        </h1>
        <p class="mt-2 text-sm text-muted-foreground">
          {{ forgot ? 'Wir senden dir einen Link per E-Mail.' : 'Geschützter Zugang zur Kursverwaltung.' }}
        </p>
        <form
          class="mt-5 space-y-4"
          method="post"
          @submit.prevent="submit"
        >
          <div class="space-y-1.5">
            <label
              for="email"
              class="text-sm font-medium"
            >E-Mail-Adresse</label>
            <input
              id="email"
              v-model.trim="email"
              type="email"
              autocomplete="email"
              required
              class="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
          </div>
          <div
            v-if="!forgot"
            class="space-y-1.5"
          >
            <div class="flex items-center justify-between">
              <label
                for="password"
                class="text-sm font-medium"
              >Passwort</label>
              <button
                type="button"
                :disabled="!ready"
                class="text-xs text-primary hover:underline"
                @click="toggle"
              >
                Passwort vergessen?
              </button>
            </div>
            <input
              id="password"
              v-model="password"
              type="password"
              autocomplete="current-password"
              required
              class="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
          </div>
          <p
            v-if="error"
            role="alert"
            class="rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
          >
            {{ error }}
          </p>
          <p
            v-if="notice"
            role="status"
            class="rounded-md bg-success-soft px-3 py-2.5 text-xs font-medium text-success"
          >
            {{ notice }}
          </p>
          <SiteButton
            type="submit"
            size="lg"
            class="w-full"
            :disabled="busy || !ready"
          >
            {{ forgot ? 'Link senden' : 'Anmelden' }}
            <UIcon
              :name="busy ? 'i-lucide-loader-circle' : 'i-lucide-arrow-right'"
              :class="{ 'animate-spin': busy }"
            />
          </SiteButton>
        </form>
        <div
          v-if="forgot"
          class="mt-6 text-center text-xs text-primary"
        >
          <button
            type="button"
            class="underline underline-offset-4"
            @click="toggle"
          >
            Zurück zur Anmeldung
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
