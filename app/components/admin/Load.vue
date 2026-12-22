<script setup lang="ts">
defineProps<{ status: string, empty?: boolean, emptyLabel?: string }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <div
    v-if="status === 'pending' || status === 'idle'"
    role="status"
    class="flex items-center gap-2 border-y bg-card p-6 text-sm text-muted-foreground"
  >
    <UIcon
      name="i-lucide-loader-circle"
      class="animate-spin"
    /> Wird geladen …
  </div>
  <div
    v-else-if="status === 'error'"
    role="alert"
    class="space-y-3 border-y bg-card p-6 text-sm"
  >
    <p>Die Daten konnten nicht geladen werden.</p>
    <UButton
      variant="outline"
      @click="$emit('retry')"
    >
      Erneut versuchen
    </UButton>
  </div>
  <div
    v-else-if="empty"
    class="border-y bg-card px-6 py-14 text-center text-sm text-muted-foreground"
  >
    {{ emptyLabel || 'Keine Einträge gefunden.' }}
  </div>
  <slot v-else />
</template>
