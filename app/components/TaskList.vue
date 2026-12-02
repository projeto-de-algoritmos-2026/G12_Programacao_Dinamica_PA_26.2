<script setup lang="ts">
import type { Task } from '#shared/types'
import { LIMITS } from '#shared/limits'

const props = defineProps<{ sprintId: number; tasks: Task[] }>()
const emit = defineEmits<{ changed: [] }>()
const toast = useToast()

const base = computed(() => `/api/sprints/${props.sprintId}/tasks`)
const total = computed(() => props.tasks.reduce((sum, t) => sum + t.effort, 0))
const full = computed(() => props.tasks.length >= LIMITS.tasksPerSprint)
const busy = ref(false)

const form = reactive({ title: '', effort: 5, impact: 5 })
const formError = ref('')

async function add() {
  busy.value = true
  formError.value = ''
  try {
    await $fetch(base.value, { method: 'POST', body: { ...form } })
    form.title = ''
    emit('changed')
  } catch (err) {
    formError.value = errorMessage(err)
  } finally {
    busy.value = false
  }
}

const editOpen = ref(false)
const edit = reactive({ id: 0, title: '', effort: 1, impact: 1 })
const editError = ref('')

function openEdit(t: Task) {
  Object.assign(edit, t)
  editError.value = ''
  editOpen.value = true
}

async function save() {
  busy.value = true
  const { id, ...body } = edit
  try {
    await $fetch(`${base.value}/${id}`, { method: 'PUT', body })
    editOpen.value = false
    emit('changed')
  } catch (err) {
    editError.value = errorMessage(err)
  } finally {
    busy.value = false
  }
}

async function remove(t: Task) {
  try {
    await $fetch(`${base.value}/${t.id}`, { method: 'DELETE' })
  } catch (err) {
    toast.add({ title: errorMessage(err), color: 'error' })
  }
  emit('changed')
}
</script>

<template>
  <section class="space-y-3">
    <div class="flex flex-wrap items-baseline justify-between gap-x-3">
      <h2 class="text-xl font-semibold">Backlog</h2>
      <p class="text-sm text-muted">
        {{ tasks.length }}/{{ LIMITS.tasksPerSprint }} tarefas · esforço total <strong>{{ total }}</strong> pontos
      </p>
    </div>

    <form class="panel p-4 space-y-2" novalidate @submit.prevent="add">
      <div class="flex flex-wrap items-end gap-2">
        <UFormField label="Título" class="w-full sm:w-auto sm:flex-1">
          <UInput v-model="form.title" :maxlength="LIMITS.titleMax" class="w-full" />
        </UFormField>
        <UFormField label="Esforço (E)" class="w-24">
          <UInput v-model.number="form.effort" type="number" :min="LIMITS.effortMin" :max="LIMITS.effortMax" class="w-full" />
        </UFormField>
        <UFormField label="Impacto (N)" class="w-24">
          <UInput v-model.number="form.impact" type="number" :min="LIMITS.impactMin" :max="LIMITS.impactMax" class="w-full" />
        </UFormField>
        <UButton type="submit" icon="i-lucide-plus" :loading="busy" :disabled="full">Adicionar</UButton>
      </div>
      <p v-if="formError" class="text-sm text-error" role="alert">{{ formError }}</p>
      <p v-if="full" class="text-sm text-muted">Limite de {{ LIMITS.tasksPerSprint }} tarefas atingido.</p>
    </form>

    <p v-if="!tasks.length" class="panel text-sm text-muted text-center py-6">
      Nenhuma tarefa ainda.
    </p>
    <ul v-else class="panel divide-y divide-default">
      <li v-for="t in tasks" :key="t.id" class="flex flex-wrap items-center gap-2 px-4 py-2.5">
        <span class="w-full sm:w-auto sm:flex-1 min-w-0 wrap-anywhere">{{ t.title }}</span>
        <span class="flex flex-1 sm:flex-none gap-1">
          <UBadge color="neutral" variant="soft">E {{ t.effort }}</UBadge>
          <UBadge color="neutral" variant="soft">N {{ t.impact }}</UBadge>
          <UBadge :style="impactStyle(t.impact)">E×N {{ t.effort * t.impact }}</UBadge>
        </span>
        <span class="flex">
          <UButton color="neutral" variant="ghost" icon="i-lucide-pencil" :aria-label="`Editar ${t.title}`" @click="openEdit(t)" />
          <UButton color="error" variant="ghost" icon="i-lucide-trash-2" :aria-label="`Remover ${t.title}`" @click="remove(t)" />
        </span>
      </li>
    </ul>

    <ImpactLegend v-if="tasks.length" />

    <UModal v-model:open="editOpen" title="Editar tarefa">
      <template #body>
        <form class="space-y-3" novalidate @submit.prevent="save">
          <UFormField label="Título">
            <UInput v-model="edit.title" :maxlength="LIMITS.titleMax" class="w-full" />
          </UFormField>
          <UFormField label="Esforço técnico E (pontos)">
            <UInput v-model.number="edit.effort" type="number" :min="LIMITS.effortMin" :max="LIMITS.effortMax" class="w-full" />
          </UFormField>
          <UFormField label="Impacto de negócio N">
            <UInput v-model.number="edit.impact" type="number" :min="LIMITS.impactMin" :max="LIMITS.impactMax" class="w-full" />
          </UFormField>
          <p v-if="editError" class="text-sm text-error" role="alert">{{ editError }}</p>
          <div class="flex justify-end">
            <UButton type="submit" :loading="busy">Salvar</UButton>
          </div>
        </form>
      </template>
    </UModal>
  </section>
</template>
