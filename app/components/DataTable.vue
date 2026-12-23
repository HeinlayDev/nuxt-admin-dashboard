<script setup lang="ts" generic="T extends { id: number | string }">
// Reusable table. Columns are config; any cell can be customised with a slot
// named cell-<key>, e.g. <template #cell-status="{ row }">.
import { useI18n } from '~/composables/useI18n'

export interface Column {
  key: string
  label: string
  numeric?: boolean
  sortable?: boolean
}

defineProps<{
  rows: T[]
  columns: Column[]
  sortKey?: string
  sortDir?: 'asc' | 'desc'
  emptyText?: string
}>()

const emit = defineEmits<{ sort: [key: string] }>()
const { t } = useI18n()

function cellValue(row: T, key: string): unknown {
  return (row as Record<string, unknown>)[key]
}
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
            :aria-sort="col.sortable ? (sortKey === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none') : undefined"
          >
            <button v-if="col.sortable" class="sort" @click="emit('sort', col.key)">
              {{ col.label }}
              <span class="arrow" aria-hidden="true">
                {{ sortKey === col.key ? (sortDir === 'asc' ? '▲' : '▼') : '↕' }}
              </span>
            </button>
            <template v-else>{{ col.label }}</template>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.id">
          <td v-for="col in columns" :key="col.key" :class="{ num: col.numeric }">
            <slot :name="`cell-${col.key}`" :row="row">{{ cellValue(row, col.key) }}</slot>
          </td>
        </tr>
        <tr v-if="!rows.length">
          <td :colspan="columns.length" class="empty muted">{{ emptyText ?? t('common.nothingToShow') }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; min-width: 640px; }
th, td { padding: 12px 14px; border-bottom: 1px solid var(--border); text-align: left; vertical-align: middle; }
th { font-size: 13px; color: var(--muted); font-weight: 600; white-space: nowrap; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
.sort { all: unset; cursor: pointer; display: inline-flex; gap: 6px; align-items: center; }
.sort:focus-visible { outline: 2px solid var(--accent); border-radius: 4px; }
.arrow { font-size: 10px; opacity: 0.7; }
tbody tr:hover { background: var(--bg); }
.empty { text-align: center; padding: 32px; }
</style>
