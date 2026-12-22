<script setup lang="ts">
defineProps<{ total: number, limit: number }>()
const page = defineModel<number>({ required: true })
</script>

<template>
  <UPagination
    v-if="total > limit"
    v-model:page="page"
    :total="total"
    :items-per-page="limit"
    class="mt-5"
  />
</template>
