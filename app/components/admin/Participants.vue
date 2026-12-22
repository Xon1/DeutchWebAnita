<script setup lang="ts">
import type { Registration } from '#shared/platform-results'
import type { AdminListedGroup } from '~/utils/courseEditor'

const props = defineProps<{ group: AdminListedGroup }>()
const emit = defineEmits<{ close: [] }>()
const tab = ref('participants')
const path = computed(() => tab.value === 'all' ? 'requests' : 'groups/' + props.group.id + '/' + tab.value)
const query = computed(() => tab.value === 'all' ? { group: props.group.id } : {})
const { items, status, page, total, limit, refresh } = useAdminList<Registration>(path, query, 10)
</script>

<template>
  <UModal
    :open="true"
    :title="group.name"
    :description="group.course_title + ' · Teilnehmer & Reservierungen'"
    @update:open="value => !value && emit('close')"
  >
    <template #body>
      <div class="mb-4 flex flex-wrap gap-2">
        <UButton
          v-for="item in [{ id: 'participants', title: 'Bestätigt' }, { id: 'waitlist', title: 'Warteliste' }, { id: 'all', title: 'Alle' }]"
          :key="item.id"
          :variant="item.id === tab ? 'solid' : 'outline'"
          @click="tab = item.id"
        >
          {{ item.title }}
        </UButton>
      </div>
      <AdminLoad
        :status="status"
        :empty="!items.length"
        empty-label="Keine passenden Reservierungen."
        @retry="refresh()"
      >
        <ul class="divide-y">
          <li
            v-for="entry in items"
            :key="entry.id"
            class="flex items-start justify-between gap-2 py-3"
          >
            <NuxtLink
              :to="{ path: '/admin/anfragen', query: { id: entry.id } }"
              class="min-w-0 hover:underline"
            ><strong>{{ registrationName(entry) }}</strong><small class="block break-all text-muted-foreground">{{ entry.email }}</small></NuxtLink>
            <AdminStatus :status="entry.status" />
          </li>
        </ul>
        <AdminPager
          v-model="page"
          :total="total"
          :limit="limit"
        />
      </AdminLoad>
    </template>
  </UModal>
</template>
