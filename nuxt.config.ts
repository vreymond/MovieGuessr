import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@nuxt/eslint'],
  compatibilityDate: '2026-12-17',
  devtools: { enabled: false },
  telemetry: false,
  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      title: 'MovieGuessr',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },
  runtimeConfig: {
    // Server only. Filled at runtime by NUXT_TMDB_ACCESS_TOKEN.
    tmdbAccessToken: '',
  },
  css: ['~/assets/css/main.css'],
  nitro: {
    typescript: {
      tsConfig: { include: ['../tests/**/*'] },
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
})
