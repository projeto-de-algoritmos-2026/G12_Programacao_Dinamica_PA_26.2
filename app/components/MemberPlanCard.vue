<script setup lang="ts">
import type { MemberPlan } from '#shared/types'

defineProps<{ plan: MemberPlan }>()
</script>

<template>
  <div class="panel min-w-0 p-4 space-y-3">
    <div class="flex items-baseline gap-3">
      <h3 class="text-lg font-semibold flex-1 min-w-0 truncate">{{ plan.member.name }}</h3>
      <span class="text-sm text-muted whitespace-nowrap">valor <strong class="text-default tabular-nums">{{ plan.value }}</strong></span>
    </div>
    <LoadStrip :capacity="plan.member.capacity" :tasks="plan.tasks" :label="plan.member.name" />
    <p class="text-xs text-muted">
      {{ plan.usedPoints }} de {{ plan.member.capacity }} pontos usados, {{ plan.freePoints }} {{ plan.freePoints === 1 ? 'livre' : 'livres' }}
    </p>
    <p v-if="!plan.tasks.length" class="text-sm text-muted">Sem tarefas nesta sprint.</p>
    <ul v-else class="text-sm space-y-1.5">
      <li v-for="t in plan.tasks" :key="t.id" class="flex items-start gap-2">
        <span class="mt-1 size-3 shrink-0 rounded-sm" :style="{ background: impactStyle(t.impact).background }" />
        <span class="flex-1 min-w-0 wrap-anywhere">{{ t.title }}</span>
        <span class="text-muted tabular-nums whitespace-nowrap">{{ t.effort }} pts, valor {{ t.value }}</span>
      </li>
    </ul>
  </div>
</template>
