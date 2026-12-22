<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'admin' })
useSeoMeta({ title: 'Neues Passwort | Deutsch mit Anita', robots: 'noindex' })

const password = ref('')
const repeat = ref('')
const busy = ref(false)
const ready = ref(false)
onMounted(() => {
  ready.value = true
})
const error = ref('')

async function submit() {
  if (busy.value) return
  error.value = ''
  if (password.value !== repeat.value || password.value.length < 12) {
    error.value = 'Mindestens 12 Zeichen. Beide Passwörter müssen übereinstimmen.'
    return
  }
  busy.value = true
  try {
    await $fetch('/api/v1/auth/reset', { method: 'POST', body: { password: password.value } })
    await navigateTo('/admin/login?state=reset')
  }
  catch (failure) {
    if ((failure as { statusCode?: number }).statusCode === 401) await navigateTo('/admin/login?state=expired')
    else error.value = 'Das Passwort konnte nicht geändert werden.'
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-5">
    <div class="w-full max-w-sm">
      <UIcon
        name="i-lucide-key-round"
        class="mb-5 size-7 text-primary"
      />
      <h1 class="text-2xl font-bold">
        Neues Passwort
      </h1>
      <form
        method="post"
        class="mt-6 space-y-4"
        @submit.prevent="submit"
      >
        <div class="space-y-2">
          <label
            for="new-password"
            class="text-sm font-medium"
          >Neues Passwort</label>
          <input
            id="new-password"
            v-model="password"
            type="password"
            autocomplete="new-password"
            required
            minlength="12"
            class="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
          >
        </div>
        <div class="space-y-2">
          <label
            for="repeat-password"
            class="text-sm font-medium"
          >Passwort wiederholen</label>
          <input
            id="repeat-password"
            v-model="repeat"
            type="password"
            autocomplete="new-password"
            required
            minlength="12"
            class="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
          >
        </div>
        <p
          v-if="error"
          role="alert"
          class="text-sm text-red-800"
        >
          {{ error }}
        </p>
        <SiteButton
          type="submit"
          :disabled="busy || !ready"
        >
          Passwort speichern
        </SiteButton>
      </form>
      <NuxtLink
        to="/admin/login"
        class="mt-4 inline-block px-4 text-xs text-primary hover:underline"
      >
        Zur Anmeldung
      </NuxtLink>
    </div>
  </div>
</template>
