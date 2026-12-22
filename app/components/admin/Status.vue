<script setup lang="ts">
const props = defineProps<{ status: string }>()
const tone = computed(() => {
  if (['bestaetigt', 'veroeffentlicht', 'offen'].includes(props.status)) return 'bg-success-soft text-success'
  if (['neu', 'in_bearbeitung'].includes(props.status)) return 'bg-gold-soft text-gold-foreground'
  return 'bg-surface-soft text-muted-foreground'
})
</script>

<template>
  <span
    class="inline-flex whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-semibold"
    :class="tone"
  >{{ adminStatuses[status] ?? status }}</span>
</template>
