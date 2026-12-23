<script setup lang="ts">
import { getStockStatus } from '~/utils/products'

const emit = defineEmits<{ 'toggle-menu': [] }>()

const route = useRoute()
const { data: products } = await useProducts()
const { data: orders } = await useOrders()
const { toggle: toggleTheme } = useTheme()
const profile = useProfile()
const { t, locale, toggleLocale } = useI18n()

// ---- Search: sends you to /search?q=... ----
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
function submitSearch() {
  const q = query.value.trim()
  if (q) navigateTo({ path: '/search', query: { q } })
}

// ---- Notifications: low stock products and orders waiting to be processed ----
const notifications = computed(() => {
  const stock = products.value
    .filter(p => getStockStatus(p.stock) !== 'in')
    .slice(0, 4)
    .map(p => ({
      id: `p${p.id}`,
      text: p.stock === 0
        ? t('top.outOfStock', { title: p.title })
        : t('top.onlyLeft', { title: p.title, count: p.stock }),
      to: `/products/${p.id}`,
    }))
  const pending = orders.value.filter(o => o.status === 'pending')
  const orderNote = pending.length
    ? [{ id: 'pending', text: t('top.pendingOrders', { count: pending.length }), to: '/orders?status=pending' }]
    : []
  return [...orderNote, ...stock]
})

// ---- Dropdowns: only one open at a time, closed by outside click or Escape ----
const openMenu = ref<'notifications' | 'user' | null>(null)
const root = ref<HTMLElement | null>(null)

function toggleMenu(name: 'notifications' | 'user') {
  openMenu.value = openMenu.value === name ? null : name
}
function onDocumentClick(event: MouseEvent) {
  if (root.value && !root.value.contains(event.target as Node)) openMenu.value = null
}
function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') openMenu.value = null
}
onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKey)
})
watch(() => route.fullPath, () => {
  openMenu.value = null
})
</script>

<template>
  <header ref="root" class="topbar">
    <button class="icon-btn menu" :aria-label="t('top.openMenu')" @click="emit('toggle-menu')">
      <AppIcon name="menu" />
    </button>

    <form class="search" role="search" @submit.prevent="submitSearch">
      <AppIcon name="search" class="search-icon" />
      <input v-model="query" type="search" :placeholder="t('top.searchPlaceholder')" :aria-label="t('top.searchLabel')">
    </form>

    <div class="actions">
      <button class="lang-btn" :aria-label="t('top.switchLanguage')" @click="toggleLocale()">
        {{ locale === 'en' ? '日本語' : 'EN' }}
      </button>

      <button class="icon-btn" :aria-label="t('top.switchTheme')" @click="toggleTheme()">
        <AppIcon name="moon" class="only-light" />
        <AppIcon name="sun" class="only-dark" />
      </button>

      <div class="menu-wrap">
        <button
          class="icon-btn"
          :aria-label="t('top.notifications')"
          :aria-expanded="openMenu === 'notifications'"
          @click="toggleMenu('notifications')"
        >
          <AppIcon name="bell" />
          <span v-if="notifications.length" class="dot">{{ notifications.length }}</span>
        </button>
        <div v-if="openMenu === 'notifications'" class="dropdown wide">
          <p class="dropdown-title">{{ t('top.notifications') }}</p>
          <NuxtLink v-for="n in notifications" :key="n.id" :to="n.to" class="dropdown-item">
            <AppIcon name="alert" :size="16" />
            <span>{{ n.text }}</span>
          </NuxtLink>
          <p v-if="!notifications.length" class="muted empty">{{ t('top.allCaughtUp') }}</p>
        </div>
      </div>

      <div class="menu-wrap">
        <button class="user-btn" :aria-expanded="openMenu === 'user'" :aria-label="t('top.accountMenu')" @click="toggleMenu('user')">
          <span class="avatar">{{ profile.initials }}</span>
          <span class="user-name">{{ profile.name }}</span>
          <AppIcon name="chevron" :size="16" />
        </button>
        <div v-if="openMenu === 'user'" class="dropdown">
          <div class="dropdown-head">
            <strong>{{ profile.name }}</strong>
            <span class="muted small">{{ profile.email }}</span>
          </div>
          <NuxtLink to="/settings" class="dropdown-item"><AppIcon name="settings" :size="16" /> {{ t('nav.settings') }}</NuxtLink>
          <button class="dropdown-item" @click="toggleTheme()"><AppIcon name="moon" :size="16" /> {{ t('top.themeItem') }}</button>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 28px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}
.menu { display: none; }
.search { position: relative; flex: 1; max-width: 460px; }
.search input {
  width: 100%;
  height: 40px;
  padding: 0 12px 0 38px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
}
.search-icon { position: absolute; left: 12px; top: 11px; color: var(--muted); }
.actions { display: flex; align-items: center; gap: 6px; margin-left: auto; }
.icon-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
}
.lang-btn {
  height: 34px;
  padding: 0 0.7rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: transparent;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
}
.icon-btn:hover, .user-btn:hover, .lang-btn:hover { background: var(--bg); }
.dot {
  position: absolute;
  top: 4px;
  right: 3px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 9px;
  background: var(--bad);
  color: var(--surface);
  font-size: 11px;
  font-weight: 700;
  line-height: 17px;
}
.user-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 8px 0 4px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
}
.user-name { font-weight: 600; }
.menu-wrap { position: relative; }
.dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  width: 230px;
  padding: 6px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-pop);
}
.dropdown.wide { width: 320px; }
.dropdown-title { margin: 6px 10px 8px; font-weight: 600; }
.dropdown-head { display: grid; padding: 8px 10px 10px; border-bottom: 1px solid var(--border); margin-bottom: 4px; }
.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 10px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--ink);
  font-size: 14px;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}
.dropdown-item:hover { background: var(--bg); }
.empty { margin: 8px 10px 12px; }
.only-dark { display: none; }
:root[data-theme='dark'] .only-dark { display: block; }
:root[data-theme='dark'] .only-light { display: none; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) .only-dark { display: block; }
  :root:not([data-theme='light']) .only-light { display: none; }
}

@media (max-width: 860px) {
  .topbar { padding: 8px 12px; }
  .menu { display: grid; }
  .user-name, .user-btn > svg { display: none; }
  .dropdown.wide { width: min(320px, calc(100vw - 24px)); right: -48px; }
}
</style>
