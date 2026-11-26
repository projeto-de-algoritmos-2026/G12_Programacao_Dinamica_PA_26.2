export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },
  modules: ['@nuxt/ui'],
  css: ['~/assets/css/main.css'],
  ui: { fonts: false },
  colorMode: { preference: 'light', fallback: 'light', storageKey: 'sprint-color-mode' },
  typescript: { strict: true },
  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      title: 'Distribuidor de Sprint',
    },
  },
  nitro: {
    externals: { external: ['better-sqlite3'] },
  },
})
