// https://nuxt.com/docs/api/configuration/nuxt-config

// `pnpm build:demo` sets this. It makes a static, offline copy of the app
// (sample data, hash URLs, relative asset paths) that can be hosted from any folder.
// Normal `pnpm dev` / `pnpm build` ignore it.
const isDemo = process.env.NUXT_STATIC_DEMO === '1'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],

  ssr: !isDemo,

  app: {
    head: {
      title: 'Admin Dashboard',
      htmlAttrs: { lang: 'en' },
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
    },
  },

  router: { options: { hashMode: isDemo } },

  // Values here can be overridden with env vars, e.g.
  // NUXT_PUBLIC_USE_MOCK_DATA=true pnpm dev  -> works offline with sample data
  runtimeConfig: {
    public: {
      apiBase: 'https://dummyjson.com',
      useMockData: isDemo,
    },
  },

  experimental: { appManifest: !isDemo },
})
