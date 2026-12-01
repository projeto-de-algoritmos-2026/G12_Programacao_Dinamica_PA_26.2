<script setup lang="ts">
const props = defineProps<{ sprintId: number; name: string }>()
const route = useRoute()

const links = computed(() => {
  const base = `/sprints/${props.sprintId}`
  return [
    { label: 'Equipe e backlog', to: base },
    { label: 'Plano', to: `${base}/plano` },
  ].map(l => ({ ...l, active: route.path.replace(/\/$/, '') === l.to }))
})
</script>

<template>
  <div class="space-y-4">
    <h1 class="text-3xl sm:text-4xl font-bold wrap-anywhere">{{ name }}</h1>
    <nav class="inline-flex gap-1 rounded-full bg-default p-1" aria-label="Telas da sprint">
      <NuxtLink
        v-for="l in links"
        :key="l.to"
        :to="l.to"
        class="rounded-full px-4 py-1.5 text-sm font-medium"
        :class="l.active ? 'bg-primary text-inverted' : 'text-muted hover:text-default'"
        :aria-current="l.active ? 'page' : undefined"
      >
        {{ l.label }}
      </NuxtLink>
    </nav>
  </div>
</template>
