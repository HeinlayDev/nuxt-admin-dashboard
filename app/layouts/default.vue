<script setup lang="ts">
const menuOpen = ref(false)
const route = useRoute()
const { locale } = useI18n()

// <html lang="..."> follows the chosen language (screen readers and Japanese fonts use it).
useHead({ htmlAttrs: { lang: locale } })

// Close the mobile menu after navigating.
watch(() => route.fullPath, () => {
  menuOpen.value = false
})
</script>

<template>
  <div class="shell">
    <AppSidebar :open="menuOpen" />
    <div v-if="menuOpen" class="backdrop" @click="menuOpen = false" />
    <div class="content">
      <AppTopbar @toggle-menu="menuOpen = !menuOpen" />
      <main class="main">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.shell { display: flex; min-height: 100vh; }
.content { flex: 1; }
.main { padding: 28px; max-width: 1240px; margin: 0 auto; }
.backdrop { display: none; }

@media (max-width: 860px) {
  .main { padding: 18px 14px; }
  .backdrop { display: block; position: fixed; inset: 0; z-index: 25; background: rgb(0 0 0 / 35%); }
}
</style>
