<script setup lang="ts">
import type { SprintDetail, SprintPlan } from '#shared/types'

const route = useRoute()
const id = String(route.params.id)

const [sprintRequest, planRequest] = await Promise.all([
  useFetch<SprintDetail>(`/api/sprints/${id}`),
  useFetch<SprintPlan>(`/api/sprints/${id}/plan`),
])
const { data: sprint, error: sprintError } = sprintRequest
const { data: plan, error: planError } = planRequest

const error = computed(() => sprintError.value || planError.value)
function retry() {
  sprintRequest.refresh()
  planRequest.refresh()
}

useHead({ title: () => `Plano · ${sprint.value?.name ?? 'Sprint'}` })

const ready = computed(() => !!sprint.value?.members.length && !!sprint.value?.tasks.length)
const assignedTasks = computed(() => plan.value?.members.flatMap(m => m.tasks) ?? [])

function reasonText(reason: 'too-big' | 'not-selected') {
  if (reason === 'too-big') return 'Maior que a capacidade de qualquer pessoa'
  return plan.value?.provenOptimal ? 'Ficou fora para maximizar o valor' : 'Não entrou na melhor distribuição encontrada'
}
</script>

<template>
  <LoadError v-if="error" :error="error" @retry="retry" />
  <div v-else-if="sprint" class="space-y-8">
    <SprintHeader :sprint-id="sprint.id" :name="sprint.name" />

    <div v-if="!ready" class="panel text-center py-10 space-y-3 px-4">
      <p class="text-muted">
        Para gerar o plano, cadastre
        {{ !sprint.members.length && !sprint.tasks.length ? 'membros e tarefas' : !sprint.members.length ? 'ao menos um membro' : 'ao menos uma tarefa' }}.
      </p>
      <UButton :to="`/sprints/${sprint.id}`" icon="i-lucide-users">Ir para a sprint</UButton>
    </div>

    <USkeleton v-else-if="!plan" class="h-40 w-full" />

    <template v-else>
      <section class="panel p-5 sm:p-6 space-y-4">
        <UBadge v-if="!plan.provenOptimal" color="warning" variant="soft" icon="i-lucide-triangle-alert">
          Não comprovadamente ótimo
        </UBadge>
        <h2 class="text-2xl sm:text-3xl font-semibold">Valor: {{ plan.assigned.value }} de {{ plan.ceiling.value }}</h2>
        <p class="text-muted">
          {{ plan.assigned.effort }} de {{ plan.totalCapacity }} pontos usados.
          {{ plan.assigned.taskCount }} {{ plan.assigned.taskCount === 1 ? 'tarefa' : 'tarefas' }} dentro, {{ plan.outside.length }} fora.
        </p>
        <LoadStrip :capacity="plan.totalCapacity" :tasks="assignedTasks" label="Equipe" />
        <ImpactLegend />
        <div v-if="plan.differs" class="border-l-4 border-inverted pl-3 text-sm space-y-1">
          <p class="font-semibold">Por que não chega a {{ plan.ceiling.value }}?</p>
          <p class="text-muted">
            O teto trata a equipe como uma mochila única, com a soma das capacidades. No plano, cada tarefa é
            indivisível e vai para uma única pessoa.
          </p>
          <p v-if="!plan.provenOptimal" class="text-muted">
            A busca parou no limite de trabalho: esta é a melhor distribuição encontrada.
          </p>
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl font-semibold">Distribuição por pessoa</h2>
        <div class="grid gap-4 md:grid-cols-2">
          <MemberPlanCard v-for="m in plan.members" :key="m.member.id" :plan="m" />
        </div>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl font-semibold">Fora da sprint</h2>
        <p v-if="!plan.outside.length" class="text-sm text-muted">Todas as tarefas entraram.</p>
        <ul v-else class="panel divide-y divide-default px-4">
          <li v-for="o in plan.outside" :key="o.task.id" class="py-3">
            <div class="flex gap-2">
              <span class="flex-1 min-w-0 wrap-anywhere">{{ o.task.title }}</span>
              <span class="text-sm text-muted tabular-nums whitespace-nowrap">{{ o.task.effort }} pts, valor {{ o.task.value }}</span>
            </div>
            <p class="text-xs" :class="o.reason === 'too-big' ? 'text-default font-semibold' : 'text-muted'">{{ reasonText(o.reason) }}</p>
          </li>
        </ul>
      </section>
    </template>
  </div>
  <USkeleton v-else class="h-40 w-full" />
</template>
