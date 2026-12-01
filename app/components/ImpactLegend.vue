<template>
  <ul class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
    <li v-for="b in IMPACT_BANDS" :key="b.key" class="flex items-center gap-1.5">
      <span class="size-3 rounded-sm" :style="{ background: `var(--impact-${b.key})` }" />
      {{ b.label }}
    </li>
  </ul>
</template>
