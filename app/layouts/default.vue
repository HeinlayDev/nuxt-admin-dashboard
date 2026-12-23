<script setup lang="ts">
const menuOpen = ref(false)
const route = useRoute()

// Close the mobile menu after navigating.
watch(() => route.fullPath, () => {
  menuOpen.value = false
})
</script>

<template>
  <div class="shell">
    <AppSidebar :open="menuOpen" />
    <div class="content">
      <header class="topbar">
        <button class="btn menu" aria-label="Toggle menu" @click="menuOpen = !menuOpen">☰</button>
        <span class="muted">Admin Dashboard</span>
      </header>
      <main class="main">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.shell { display: flex; min-height: 100vh; }
.content { flex: 1; }
.topbar { display: none; }
.main { padding: 28px; max-width: 1200px; margin: 0 auto; }

@media (max-width: 860px) {
  .topbar {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 16px;
    border-bottom: 1px solid var(--border);
    background: var(--surface);
  }
  .main { padding: 18px 14px; }
}
</style>
