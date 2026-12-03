<script setup lang="ts">
import type { Task } from '#shared/types'

const props = defineProps<{ capacity: number; tasks: Task[]; label: string }>()

const used = computed(() => props.tasks.reduce((sum, t) => sum + t.effort, 0))
const free = computed(() => Math.max(0, props.capacity - used.value))
const fits = (effort: number) => effort / props.capacity >= 0.07
</script>

<template>
  <div
    class="flex h-9 gap-0.5 overflow-hidden rounded-lg"
    role="img"
    :aria-label="`${label}: ${used} de ${capacity} pontos usados`"
  >
    <div
      v-for="t in tasks"
      :key="t.id"
      class="grid min-w-0 basis-0 place-items-center text-xs font-semibold tabular-nums"
      :style="{ flexGrow: t.effort, ...impactStyle(t.impact) }"
      :title="`${t.title}: ${t.effort} pts, impacto ${t.impact}`"
    >
      {{ fits(t.effort) ? t.effort : '' }}
    </div>
    <div v-if="free" class="free min-w-0 basis-0" :style="{ flexGrow: free }" :title="`${free} pts livres`" />
  </div>
</template>

<style scoped>
.free {
  background: repeating-linear-gradient(135deg, var(--ui-bg-elevated) 0 5px, var(--ui-border) 5px 7px);
}
</style>
