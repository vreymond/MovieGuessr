import tailwindcss from '@tailwindcss/vite'

const description = 'Un film au hasard à faire deviner à vos amis, par le mime ou autrement.'

/** A page that loads anything from another site needs a change here. */
const contentSecurityPolicy = [
  `default-src 'self'`,
  // Nuxt writes its configuration in inline scripts, and prerendered pages cannot carry a nonce.
  `script-src 'self' 'unsafe-inline'`,
  `style-src 'self' 'unsafe-inline'`,
  `img-src 'self' data: https://image.tmdb.org`,
  `object-src 'none'`,
  `base-uri 'none'`,
  `form-action 'self'`,
  `frame-ancestors 'none'`,
].join('; ')

export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@vite-pwa/nuxt'],
  // Folders only sort the components: <RoundTimer> keeps its name wherever its file is.
  components: [{ path: '~/components', pathPrefix: false }],
  // Same content for everyone: built once, so that the service worker can serve them offline.
  routeRules: {
    '/': { prerender: true },
    '/game': { prerender: true },
  },
  // The development server needs more permissions, so the headers only exist in production.
  $production: {
    routeRules: {
      '/**': {
        headers: {
          'Content-Security-Policy': contentSecurityPolicy,
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'DENY',
        },
      },
    },
  },
  compatibilityDate: '2026-12-17',
  devtools: { enabled: false },
  telemetry: false,
  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      title: 'MovieGuessr',
      meta: [
        { name: 'description', content: description },
        { name: 'theme-color', content: '#f8eed6' },
      ],
      link: [
        { rel: 'manifest', href: '/manifest.webmanifest' },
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
  // Each group of tests is checked with the types of the code it covers.
  typescript: {
    tsConfig: { include: ['../tests/app/**/*'] },
  },
  nitro: {
    typescript: {
      tsConfig: { include: ['../tests/server/**/*', '../tests/shared/**/*'] },
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  pwa: {
    // The home page offers the update: reloading by itself would interrupt a round.
    registerType: 'prompt',
    manifest: {
      id: '/',
      name: 'MovieGuessr',
      short_name: 'MovieGuessr',
      description,
      lang: 'fr',
      start_url: '/',
      display: 'standalone',
      theme_color: '#f8eed6',
      background_color: '#3a0d18',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    generateSW: {
      globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      // The home page and the game are precached, to resume a game without a connection.
      // Other pages and API responses always come from the network, or show a static message.
      navigateFallback: null,
      runtimeCaching: [
        {
          urlPattern: ({ request }) => request.mode === 'navigate',
          handler: 'NetworkOnly',
          // public/offline/index.html, under the address used by the PWA module.
          options: { precacheFallback: { fallbackURL: '/offline' } },
        },
      ],
    },
  },
})
