<script setup lang="ts">
import { FAQ } from '~/data/landing'

const props = defineProps<{ limit?: number }>()
const items = computed(() => FAQ.slice(0, props.limit ?? FAQ.length).map(({ q, a }, index) => ({
  label: q,
  content: a,
  value: `item-${index}`,
})))
</script>

<template>
  <UAccordion
    :items="items"
    default-value="item-0"
    collapsible
    class="divide-y divide-border rounded-2xl border bg-card px-2 shadow-soft sm:px-4"
    :ui="{
      item: 'border-0',
      trigger: 'cursor-pointer justify-between gap-6 px-3 py-5 text-left font-display text-base font-semibold text-foreground data-[state=open]:text-primary sm:text-lg',
      label: 'min-w-0',
      trailingIcon: 'size-4 shrink-0 text-muted-foreground transition-transform duration-200',
      body: 'px-3 pb-6 text-[0.9375rem] leading-relaxed text-muted-foreground',
    }"
  />
</template>
