<script setup lang="ts">
defineProps<{ open?: boolean }>()

const links = [
  { to: '/', label: 'Dashboard', icon: '▦' },
  { to: '/products', label: 'Products', icon: '☰' },
]
</script>

<template>
  <aside class="sidebar" :class="{ open }">
    <div class="brand">
      <span class="logo">A</span>
      <strong>Admin</strong>
    </div>
    <nav>
      <NuxtLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="link"
        :exact-active-class="link.to === '/' ? 'active' : undefined"
        :active-class="link.to === '/' ? undefined : 'active'"
      >
        <span aria-hidden="true">{{ link.icon }}</span>
        {{ link.label }}
      </NuxtLink>
    </nav>
    <p class="note muted">Data: DummyJSON</p>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 220px;
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 22px 14px;
  background: var(--surface);
  border-right: 1px solid var(--border);
  position: sticky;
  top: 0;
  height: 100vh;
}
.brand { display: flex; align-items: center; gap: 10px; padding: 0 8px; font-size: 17px; }
.logo {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--accent);
  color: #fff;
  font-weight: 700;
}
nav { display: grid; gap: 4px; }
.link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  color: var(--ink);
  text-decoration: none;
}
.link:hover { background: var(--bg); }
.link.active { background: var(--accent-soft); color: var(--accent); font-weight: 600; }
.note { margin-top: auto; padding: 0 8px; font-size: 13px; }

@media (max-width: 860px) {
  .sidebar {
    position: fixed;
    z-index: 10;
    transform: translateX(-100%);
    transition: transform 0.2s;
  }
  .sidebar.open { transform: none; box-shadow: 0 0 40px rgb(0 0 0 / 25%); }
}

@media (prefers-reduced-motion: reduce) {
  .sidebar { transition: none; }
}
</style>
