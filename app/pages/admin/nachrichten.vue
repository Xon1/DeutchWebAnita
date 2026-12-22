<script setup lang="ts">
import type { Contact } from '#shared/platform-results'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Nachrichten | Deutsch mit Anita' })
const search = ref('')
const selected = ref('')
const { items, status, total, page, limit, refresh } = useAdminList<Contact>('contacts', () => ({ search: search.value.trim() }))
const { data: message, status: detailStatus, refresh: refreshDetail } = useAdminData<Contact>(() => 'contacts/' + selected.value, undefined, () => Boolean(selected.value))
const open = computed({
  get: () => Boolean(selected.value),
  set: (value) => {
    if (!value && !busy.value) selected.value = ''
  },
})
const confirmOpen = ref(false)
const notice = ref('')
const { busy, failure, command } = useAdminCommand()

function read(id: string) {
  failure.value = ''
  notice.value = ''
  confirmOpen.value = false
  selected.value = id
}

async function remove() {
  if (selected.value && await command('contacts/' + selected.value, 'DELETE')) {
    selected.value = ''
    await refresh()
  }
}

async function copy(email: string) {
  try {
    await navigator.clipboard.writeText(email)
    notice.value = 'E-Mail-Adresse kopiert.'
  }
  catch {
    notice.value = 'Die E-Mail-Adresse konnte nicht kopiert werden.'
  }
}

const reply = computed(() => message.value
  ? 'mailto:' + message.value.email + '?subject=' + encodeURIComponent('Re: ' + message.value.subject)
  : '')
</script>

<template>
  <div>
    <AdminPageHeader
      title="Nachrichten"
      :description="total + ' Nachrichten in dieser Auswahl'"
    />
    <UInput
      v-model="search"
      aria-label="Nachrichten suchen"
      icon="i-lucide-search"
      placeholder="Name, E-Mail oder Betreff …"
      maxlength="150"
      class="mb-5 w-full sm:max-w-sm"
    />
    <AdminLoad
      :status="status"
      :empty="!items.length"
      empty-label="Keine Nachrichten gefunden."
      @retry="refresh()"
    >
      <div class="overflow-x-auto border-y bg-card">
        <table class="w-full min-w-[35rem] text-left text-sm">
          <thead class="border-b text-xs text-muted-foreground">
            <tr>
              <th class="p-4">
                Absender
              </th><th class="p-4">
                Betreff
              </th><th class="p-4">
                Eingegangen
              </th><th class="p-4 text-right">
                Aktionen
              </th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr
              v-for="entry in items"
              :key="entry.id"
              class="hover:bg-surface-soft"
            >
              <td class="p-4">
                <p class="font-semibold">
                  {{ entry.name }}
                </p><p class="text-xs text-muted-foreground">
                  {{ entry.email }}
                </p>
              </td>
              <td class="p-4">
                <button
                  type="button"
                  class="font-medium hover:underline"
                  @click="read(entry.id)"
                >
                  {{ entry.subject }}
                </button>
              </td>
              <td class="p-4 text-xs text-muted-foreground">
                {{ adminDate(entry.created_at) }}
              </td>
              <td class="p-4 text-right">
                <UButton
                  variant="ghost"
                  aria-label="Nachricht öffnen"
                  trailing-icon="i-lucide-chevron-right"
                  @click="read(entry.id)"
                >
                  Öffnen
                </UButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <AdminPager
        v-model="page"
        :total="total"
        :limit="limit"
      />
    </AdminLoad>
    <USlideover
      v-model:open="open"
      title="Nachricht"
      :description="message?.subject || 'Kontaktnachricht'"
      :ui="{ content: 'max-w-xl' }"
    >
      <template #body>
        <AdminLoad
          :status="detailStatus"
          @retry="refreshDetail()"
        >
          <div
            v-if="message"
            class="space-y-5 text-sm"
          >
            <div>
              <h2 class="text-xl font-bold">
                {{ message.subject }}
              </h2><p class="mt-2 text-muted-foreground">
                {{ message.name }} · {{ adminDate(message.created_at) }}
              </p>
            </div>
            <p class="break-all text-muted-foreground">
              {{ message.email }}
            </p>
            <p class="whitespace-pre-wrap break-words rounded-lg border bg-surface-soft p-4">
              {{ message.message }}
            </p>
            <div class="flex flex-wrap gap-2">
              <UButton
                :to="reply"
                icon="i-lucide-mail"
              >
                Antworten
              </UButton>
              <UButton
                variant="outline"
                icon="i-lucide-copy"
                @click="copy(message.email)"
              >
                E-Mail kopieren
              </UButton>
              <UButton
                variant="ghost"
                color="error"
                icon="i-lucide-trash-2"
                @click="confirmOpen = true"
              >
                Löschen
              </UButton>
            </div>
            <p
              v-if="notice"
              role="status"
            >
              {{ notice }}
            </p>
            <div
              v-if="confirmOpen"
              class="rounded-lg border border-red-200 p-4"
            >
              <p>Nachricht unwiderruflich löschen?</p>
              <div class="mt-3 flex gap-2">
                <UButton
                  color="error"
                  :loading="busy"
                  @click="remove"
                >
                  Nachricht löschen
                </UButton><UButton
                  variant="outline"
                  :disabled="busy"
                  @click="confirmOpen = false"
                >
                  Abbrechen
                </UButton>
              </div>
            </div>
            <p
              v-if="failure"
              role="alert"
              class="text-red-700"
            >
              {{ failure }}
            </p>
          </div>
        </AdminLoad>
      </template>
    </USlideover>
  </div>
</template>
