<script setup lang="ts">
const props = defineProps<{ error: unknown }>()
const emit = defineEmits<{ retry: [] }>()
const notFound = computed(() => errorStatus(props.error) === 404)
</script>

<template>
  <div v-if="notFound" class="panel text-center py-10 space-y-3">
    <UIcon name="i-lucide-search-x" class="size-8 text-muted" />
    <p class="font-semibold">Sprint não encontrada</p>
    <UButton to="/" icon="i-lucide-arrow-left" color="neutral" variant="outline">Voltar à lista</UButton>
  </div>
  <UAlert
    v-else
    color="error"
    variant="soft"
    icon="i-lucide-circle-x"
    :title="errorMessage(error)"
    :actions="[{ label: 'Tentar de novo', onClick: () => emit('retry') }]"
  />
</template>
