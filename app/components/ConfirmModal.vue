<script setup lang="ts">
defineProps<{ title: string; description: string; loading?: boolean }>()
const emit = defineEmits<{ confirm: [] }>()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <UModal v-model:open="open" :title="title" :description="description" :ui="{ description: 'wrap-anywhere' }">
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" @click="open = false">Cancelar</UButton>
        <UButton color="error" icon="i-lucide-trash-2" :loading="loading" @click="emit('confirm')">Excluir</UButton>
      </div>
    </template>
  </UModal>
</template>
