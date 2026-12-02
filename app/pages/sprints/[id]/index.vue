<script setup lang="ts">
import type { SprintDetail } from '#shared/types'

const route = useRoute()
const { data, error, refresh } = await useFetch<SprintDetail>(`/api/sprints/${route.params.id}`)

useHead({ title: () => `${data.value?.name ?? 'Sprint'} · Distribuidor de Sprint` })
</script>

<template>
  <LoadError v-if="error" :error="error" @retry="refresh()" />
  <div v-else-if="data" class="space-y-8">
    <SprintHeader :sprint-id="data.id" :name="data.name" />
    <div class="grid gap-8 lg:grid-cols-[2fr_3fr] items-start">
      <MemberList class="min-w-0" :sprint-id="data.id" :members="data.members" @changed="refresh()" />
      <TaskList class="min-w-0" :sprint-id="data.id" :tasks="data.tasks" @changed="refresh()" />
    </div>
  </div>
  <USkeleton v-else class="h-40 w-full" />
</template>
