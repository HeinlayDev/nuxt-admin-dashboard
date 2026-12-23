<script setup lang="ts">
// Presentational table: gets rows and sort state as props, tells the parent
// which column was clicked. It holds no state of its own.
import { useI18n } from '~/composables/useI18n'
import type { MessageKey } from '~/i18n/messages'
import type { Product, SortDir, SortKey } from '~/types/product'
import { formatPrice } from '~/utils/products'

defineProps<{
  rows: Product[]
  sortKey: SortKey
  sortDir: SortDir
}>()

const emit = defineEmits<{ sort: [key: SortKey] }>()
const { t, categoryName } = useI18n()

const columns: { key: SortKey, label: MessageKey, numeric?: boolean }[] = [
  { key: 'title', label: 'products.colProduct' },
  { key: 'category', label: 'products.colCategory' },
  { key: 'price', label: 'products.colPrice', numeric: true },
  { key: 'rating', label: 'products.colRating', numeric: true },
  { key: 'stock', label: 'products.colStock', numeric: true },
]
</script>

<template>
  <div class="wrap">
    <table>
      <thead>
        <tr>
          <th
            v-for="col in columns"
            :key="col.key"
            :class="{ num: col.numeric }"
            :aria-sort="sortKey === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'"
          >
            <button class="sort" @click="emit('sort', col.key)">
              {{ t(col.label) }}
              <span class="arrow" aria-hidden="true">
                {{ sortKey === col.key ? (sortDir === 'asc' ? '▲' : '▼') : '↕' }}
              </span>
            </button>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in rows" :key="p.id">
          <td>
            <NuxtLink :to="`/products/${p.id}`" class="title">{{ p.title }}</NuxtLink>
            <div class="sub muted">{{ p.brand ?? t('common.noBrand') }} · {{ p.sku }}</div>
          </td>
          <td>{{ categoryName(p.category) }}</td>
          <td class="num">{{ formatPrice(p.price) }}</td>
          <td class="num">★ {{ p.rating.toFixed(1) }}</td>
          <td class="num">
            <span class="stock">{{ p.stock }}</span>
            <StockBadge :stock="p.stock" />
          </td>
        </tr>
        <tr v-if="!rows.length">
          <td :colspan="columns.length" class="empty muted">{{ t('products.empty') }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; min-width: 640px; }
th, td { padding: 12px 14px; border-bottom: 1px solid var(--border); text-align: left; vertical-align: middle; }
th { font-size: 13px; color: var(--muted); font-weight: 600; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
.sort { all: unset; cursor: pointer; display: inline-flex; gap: 6px; align-items: center; }
.sort:focus-visible { outline: 2px solid var(--accent); border-radius: 4px; }
.arrow { font-size: 10px; opacity: 0.7; }
.title { font-weight: 600; text-decoration: none; }
.title:hover { text-decoration: underline; }
.sub { font-size: 12px; }
.stock { margin-right: 8px; }
tbody tr:hover { background: var(--bg); }
.empty { text-align: center; padding: 32px; }
</style>
