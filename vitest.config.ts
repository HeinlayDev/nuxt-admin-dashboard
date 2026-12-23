import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// Unit tests run with Vitest (same describe / it / expect API as Jest).
// We test plain functions, the table composable and components on their own,
// so Nuxt itself does not need to start. `~` points to app/ like in Nuxt.
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '~': fileURLToPath(new URL('./app', import.meta.url)) },
  },
  test: {
    environment: 'happy-dom',
    include: ['tests/**/*.test.ts'],
  },
})
