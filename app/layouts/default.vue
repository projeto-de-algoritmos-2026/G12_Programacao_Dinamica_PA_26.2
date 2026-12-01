<template>
  <div class="min-h-dvh flex flex-col">
    <header class="bg-default border-b border-default">
      <div class="mx-auto max-w-6xl px-4 py-4 flex items-center gap-3">
        <NuxtLink to="/" class="font-display font-bold text-xl flex items-center gap-2.5 mr-auto min-w-0">
          <UIcon name="i-lucide-backpack" class="size-7 shrink-0" />
          <span class="truncate">Distribuidor de Sprint</span>
        </NuxtLink>
        <NuxtLink to="/" class="hidden sm:inline text-sm font-medium text-muted hover:text-default">Sprints</NuxtLink>
        <UColorModeButton />
      </div>
    </header>

    <main class="flex-1 mx-auto w-full max-w-6xl px-4 py-8">
      <slot />
    </main>

    <footer class="text-center text-xs text-muted py-6 px-4">
      Mochila 0/1 resolvida com programação dinâmica: recursão com memoização
    </footer>
  </div>
</template>
