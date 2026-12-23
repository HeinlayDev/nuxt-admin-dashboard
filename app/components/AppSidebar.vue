<script setup lang="ts">
import type { IconName } from '~/components/AppIcon.vue'
import { useI18n } from '~/composables/useI18n'
import type { MessageKey } from '~/i18n/messages'

defineProps<{ open?: boolean }>()

const { t } = useI18n()

interface NavLink { to: string, label: MessageKey, icon: IconName }

// Menu sections. Add a page here and in app/pages/ to show it in the sidebar.
// Labels are translation keys (see app/i18n/messages.ts).
const sections: { title: MessageKey, links: NavLink[] }[] = [
  {
    title: 'nav.overview',
    links: [
      { to: '/', label: 'nav.dashboard', icon: 'dashboard' },
      { to: '/analytics', label: 'nav.analytics', icon: 'chart' },
    ],
  },
  {
    title: 'nav.store',
    links: [
      { to: '/orders', label: 'nav.orders', icon: 'cart' },
      { to: '/products', label: 'nav.products', icon: 'box' },
      { to: '/categories', label: 'nav.categories', icon: 'tag' },
      { to: '/customers', label: 'nav.customers', icon: 'users' },
    ],
  },
  {
    title: 'nav.account',
    links: [{ to: '/settings', label: 'nav.settings', icon: 'settings' }],
  },
]
</script>

<template>
  <aside class="sidebar" :class="{ open }">
    <NuxtLink to="/" class="brand">
      <span class="logo">A</span>
      <strong>Admin</strong>
    </NuxtLink>
    <nav :aria-label="t('app.title')">
      <div v-for="section in sections" :key="section.title" class="section">
        <p class="section-title">{{ t(section.title) }}</p>
        <NuxtLink
          v-for="link in section.links"
          :key="link.to"
          :to="link.to"
          class="link"
          :exact-active-class="link.to === '/' ? 'active' : undefined"
          :active-class="link.to === '/' ? undefined : 'active'"
        >
          <AppIcon :name="link.icon" />
          {{ t(link.label) }}
        </NuxtLink>
      </div>
    </nav>
    <p class="note muted">{{ t('app.dataNote') }}</p>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 232px;
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px 14px;
  background: var(--surface);
  border-right: 1px solid var(--border);
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
}
.brand { display: flex; align-items: center; gap: 10px; padding: 0 8px; font-size: 17px; color: var(--ink); text-decoration: none; }
.logo {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--accent);
  color: var(--surface);
  font-weight: 700;
}
nav { display: grid; gap: 18px; }
.section { display: grid; gap: 2px; }
.section-title { margin: 0 0 4px; padding: 0 12px; font-size: 12px; font-weight: 600; color: var(--muted); }
.link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 8px;
  color: var(--ink);
  text-decoration: none;
}
.link:hover { background: var(--bg); }
.link.active { background: var(--accent-soft); color: var(--accent); font-weight: 600; }
.note { margin-top: auto; padding: 0 8px; font-size: 12px; }

@media (max-width: 860px) {
  .sidebar {
    position: fixed;
    z-index: 30;
    transform: translateX(-100%);
    transition: transform 0.2s;
  }
  .sidebar.open { transform: none; box-shadow: var(--shadow-pop); }
}

@media (prefers-reduced-motion: reduce) {
  .sidebar { transition: none; }
}
</style>
