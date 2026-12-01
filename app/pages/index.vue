<script setup lang="ts">
import type { SprintSummary } from '#shared/types'
import { LIMITS } from '#shared/limits'

useHead({ title: 'Sprints · Distribuidor de Sprint' })

const toast = useToast()
const { data, status, error, refresh } = await useFetch<SprintSummary[]>('/api/sprints')

const busy = ref(false)
const newName = ref('')
const createError = ref('')

async function create() {
  busy.value = true
  createError.value = ''
  try {
    const sprint = await $fetch<SprintSummary>('/api/sprints', { method: 'POST', body: { name: newName.value } })
    newName.value = ''
    await navigateTo(`/sprints/${sprint.id}`)
  } catch (err) {
    createError.value = errorMessage(err)
  } finally {
    busy.value = false
  }
}

const renaming = ref<SprintSummary | null>(null)
const renameOpen = ref(false)
const renameName = ref('')
const renameError = ref('')

function openRename(sprint: SprintSummary) {
  renaming.value = sprint
  renameName.value = sprint.name
  renameError.value = ''
  renameOpen.value = true
}

async function rename() {
  if (!renaming.value) return
  busy.value = true
  try {
    await $fetch(`/api/sprints/${renaming.value.id}`, { method: 'PATCH', body: { name: renameName.value } })
    renameOpen.value = false
    await refresh()
  } catch (err) {
    renameError.value = errorMessage(err)
  } finally {
    busy.value = false
  }
}

const removing = ref<SprintSummary | null>(null)
const removeOpen = ref(false)

function openRemove(sprint: SprintSummary) {
  removing.value = sprint
  removeOpen.value = true
}

async function remove() {
  if (!removing.value) return
  busy.value = true
  try {
    await $fetch(`/api/sprints/${removing.value.id}`, { method: 'DELETE' })
  } catch (err) {
    toast.add({ title: errorMessage(err), color: 'error' })
  } finally {
    removeOpen.value = false
    busy.value = false
    await refresh()
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-3xl sm:text-4xl font-bold">Sprints</h1>
      <p class="text-muted">Monte a equipe e o backlog e descubra o que fazer para maximizar o impacto.</p>
    </div>

    <form class="max-w-xl space-y-2" @submit.prevent="create">
      <div class="flex gap-2">
        <UInput
          v-model="newName"
          placeholder="Nome da nova sprint"
          aria-label="Nome da nova sprint"
          :maxlength="LIMITS.nameMax"
          class="flex-1"
        />
        <UButton type="submit" icon="i-lucide-plus" :loading="busy">Criar</UButton>
      </div>
      <p v-if="createError" class="text-sm text-error" role="alert">{{ createError }}</p>
    </form>

    <div v-if="status === 'pending' && !data" class="space-y-2">
      <USkeleton v-for="i in 3" :key="i" class="h-16 w-full" />
    </div>

    <LoadError v-else-if="error" :error="error" @retry="refresh()" />

    <p v-else-if="!data?.length" class="panel text-center text-muted py-10">
      Nenhuma sprint ainda. Crie a primeira acima.
    </p>

    <ul v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="s in data" :key="s.id" class="panel min-w-0 flex flex-col">
        <NuxtLink :to="`/sprints/${s.id}`" class="flex-1 p-5 space-y-3 rounded-t-[1.25rem] hover:bg-elevated">
          <h2 class="text-xl font-semibold wrap-anywhere">{{ s.name }}</h2>
          <p class="text-sm text-muted">
            {{ s.memberCount }} {{ s.memberCount === 1 ? 'membro' : 'membros' }},
            {{ s.taskCount }} {{ s.taskCount === 1 ? 'tarefa' : 'tarefas' }}
          </p>
          <p class="text-sm">Capacidade {{ s.totalCapacity }}, esforço no backlog {{ s.totalEffort }}</p>
        </NuxtLink>
        <div class="flex justify-end gap-1 px-3 pb-3">
          <UButton color="neutral" variant="ghost" icon="i-lucide-pencil" :aria-label="`Renomear ${s.name}`" @click="openRename(s)" />
          <UButton color="error" variant="ghost" icon="i-lucide-trash-2" :aria-label="`Excluir ${s.name}`" @click="openRemove(s)" />
        </div>
      </li>
    </ul>

    <UModal v-model:open="renameOpen" title="Renomear sprint">
      <template #body>
        <form class="space-y-3" @submit.prevent="rename">
          <UFormField label="Nome" :error="renameError || undefined">
            <UInput v-model="renameName" :maxlength="LIMITS.nameMax" class="w-full" />
          </UFormField>
          <div class="flex justify-end">
            <UButton type="submit" :loading="busy">Salvar</UButton>
          </div>
        </form>
      </template>
    </UModal>

    <ConfirmModal
      v-model:open="removeOpen"
      title="Excluir sprint"
      :description="`Excluir “${removing?.name}” também remove os membros e as tarefas dela.`"
      :loading="busy"
      @confirm="remove"
    />
  </div>
</template>
