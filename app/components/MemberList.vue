<script setup lang="ts">
import type { Member } from '#shared/types'
import { LIMITS } from '#shared/limits'

const props = defineProps<{ sprintId: number; members: Member[] }>()
const emit = defineEmits<{ changed: [] }>()
const toast = useToast()

const base = computed(() => `/api/sprints/${props.sprintId}/members`)
const total = computed(() => props.members.reduce((sum, m) => sum + m.capacity, 0))
const full = computed(() => props.members.length >= LIMITS.membersPerSprint)
const busy = ref(false)

const form = reactive({ name: '', capacity: 8 })
const formError = ref('')

async function add() {
  busy.value = true
  formError.value = ''
  try {
    await $fetch(base.value, { method: 'POST', body: { ...form } })
    form.name = ''
    emit('changed')
  } catch (err) {
    formError.value = errorMessage(err)
  } finally {
    busy.value = false
  }
}

const editOpen = ref(false)
const edit = reactive({ id: 0, name: '', capacity: 1 })
const editError = ref('')

function openEdit(m: Member) {
  Object.assign(edit, m)
  editError.value = ''
  editOpen.value = true
}

async function save() {
  busy.value = true
  try {
    await $fetch(`${base.value}/${edit.id}`, { method: 'PUT', body: { name: edit.name, capacity: edit.capacity } })
    editOpen.value = false
    emit('changed')
  } catch (err) {
    editError.value = errorMessage(err)
  } finally {
    busy.value = false
  }
}

async function remove(m: Member) {
  try {
    await $fetch(`${base.value}/${m.id}`, { method: 'DELETE' })
  } catch (err) {
    toast.add({ title: errorMessage(err), color: 'error' })
  }
  emit('changed')
}
</script>

<template>
  <section class="space-y-3">
    <div class="flex flex-wrap items-baseline justify-between gap-x-3">
      <h2 class="text-xl font-semibold">Equipe</h2>
      <p class="text-sm text-muted">
        {{ members.length }}/{{ LIMITS.membersPerSprint }} membros · capacidade total <strong>{{ total }}</strong> pontos
      </p>
    </div>

    <form class="panel p-4 space-y-2" novalidate @submit.prevent="add">
      <div class="flex flex-wrap items-end gap-2">
        <UFormField label="Nome" class="flex-1 min-w-40">
          <UInput v-model="form.name" :maxlength="LIMITS.nameMax" class="w-full" />
        </UFormField>
        <UFormField label="Capacidade" class="w-24">
          <UInput v-model.number="form.capacity" type="number" :min="LIMITS.capacityMin" :max="LIMITS.capacityMax" class="w-full" />
        </UFormField>
        <UButton type="submit" icon="i-lucide-user-plus" :loading="busy" :disabled="full">Adicionar</UButton>
      </div>
      <p v-if="formError" class="text-sm text-error" role="alert">{{ formError }}</p>
      <p v-if="full" class="text-sm text-muted">Limite de {{ LIMITS.membersPerSprint }} membros atingido.</p>
    </form>

    <p v-if="!members.length" class="panel text-sm text-muted text-center py-6">
      Nenhum membro ainda.
    </p>
    <ul v-else class="panel divide-y divide-default">
      <li v-for="m in members" :key="m.id" class="flex items-center gap-2 px-4 py-2.5">
        <span class="flex-1 min-w-0 truncate">{{ m.name }}</span>
        <UBadge color="neutral" variant="soft">{{ m.capacity }} pts</UBadge>
        <UButton color="neutral" variant="ghost" icon="i-lucide-pencil" :aria-label="`Editar ${m.name}`" @click="openEdit(m)" />
        <UButton color="error" variant="ghost" icon="i-lucide-trash-2" :aria-label="`Remover ${m.name}`" @click="remove(m)" />
      </li>
    </ul>

    <UModal v-model:open="editOpen" title="Editar membro">
      <template #body>
        <form class="space-y-3" novalidate @submit.prevent="save">
          <UFormField label="Nome">
            <UInput v-model="edit.name" :maxlength="LIMITS.nameMax" class="w-full" />
          </UFormField>
          <UFormField label="Capacidade (pontos)">
            <UInput v-model.number="edit.capacity" type="number" :min="LIMITS.capacityMin" :max="LIMITS.capacityMax" class="w-full" />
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
