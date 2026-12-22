<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin', key: route => route.path })
useSeoMeta({ title: 'Kurs bearbeiten | Deutsch mit Anita' })
const route = useRoute()
</script>

<template>
  <AdminCourseEditor :course-id="String(route.params.id)" />
</template>
