import { fileURLToPath } from 'node:url'
import { defineVitestProject } from '@nuxt/test-utils/config'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// Two kinds of tests, both run by `pnpm test` (Vitest has the same describe / it / expect API as Jest):
// - unit: plain functions, composables and components. Fast, no Nuxt needed.
// - nuxt: whole pages, mounted inside a real Nuxt app (auto-imports, useAsyncData, routing).
export default defineConfig({
  test: {
    projects: [
      {
        plugins: [vue()],
        resolve: {
          alias: { '~': fileURLToPath(new URL('./app', import.meta.url)) },
        },
        test: {
          name: 'unit',
          environment: 'happy-dom',
          include: ['tests/unit/**/*.test.ts', 'tests/components/**/*.test.ts'],
        },
      },
      await defineVitestProject({
        test: {
          name: 'nuxt',
          include: ['tests/nuxt/**/*.test.ts'],
          environment: 'nuxt',
          environmentOptions: {
            nuxt: {
              domEnvironment: 'happy-dom',
              // Page tests use the bundled sample data, so they never call the real API.
              overrides: { runtimeConfig: { public: { useMockData: true } } },
            },
          },
        },
      }),
    ],
  },
})
