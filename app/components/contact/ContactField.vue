<script setup lang="ts">
const props = defineProps<{
  id: string
  label: string
  error?: string
  type?: 'text' | 'email' | 'tel' | 'textarea'
  autocomplete?: 'name' | 'email' | 'tel' | 'given-name' | 'family-name'
  required?: boolean
}>()
const value = defineModel<string>({ required: true })

const commonClasses = 'flex w-full rounded-md border border-input bg-transparent px-3 text-base shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm'
const inputAttributes = computed(() => ({
  'id': props.id,
  'aria-required': props.required || undefined,
  'aria-invalid': props.error ? true : undefined,
  'aria-describedby': props.error ? `${props.id}-error` : undefined,
}))
</script>

<template>
  <div class="space-y-2">
    <label
      :for="id"
      class="text-sm font-medium leading-none"
    >{{ label }}</label>
    <textarea
      v-if="type === 'textarea'"
      v-bind="inputAttributes"
      v-model="value"
      :class="commonClasses"
      rows="6"
      class="min-h-[60px] py-2"
    />
    <input
      v-else
      v-bind="inputAttributes"
      v-model="value"
      :type="type || 'text'"
      :autocomplete="autocomplete"
      :class="commonClasses"
      class="h-9 py-1 transition-colors"
    >
    <p
      v-if="error"
      :id="`${id}-error`"
      class="text-sm text-error"
    >
      {{ error }}
    </p>
  </div>
</template>
