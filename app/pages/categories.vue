<script setup lang="ts">
import type { Column } from '~/components/DataTable.vue'
import { type CategoryStats, categoryStats, formatPrice } from '~/utils/products'

useHead({ title: 'Categories · Admin' })

const { data: products, status } = await useProducts()
const rows = computed(() => categoryStats(products.value))

const table = useListTable<CategoryStats>(rows, {
  searchIn: c => [c.name],
  sortValue: (c, key) => {
    const value = c[key as keyof CategoryStats]
    return typeof value === 'number' ? value : String(value)
  },
  initialSort: { key: 'productCount', dir: 'desc' },
  pageSize: 50,
})
const { search } = table

const columns: Column[] = [
  { key: 'name', label: 'Category', sortable: true },
  { key: 'productCount', label: 'Products', numeric: true, sortable: true },
  { key: 'stockUnits', label: 'Units in stock', numeric: true, sortable: true },
  { key: 'inventoryValue', label: 'Inventory value', numeric: true, sortable: true },
  { key: 'averageRating', label: 'Avg rating', numeric: true, sortable: true },
  { key: 'lowStock', label: 'Low stock', numeric: true, sortable: true },
]
</script>

<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>Categories</h1>
        <p class="muted">Stock and value for each product category</p>
      </div>
    </header>

    <div class="card">
      <div class="toolbar">
        <input v-model="search" class="field grow" type="search" placeholder="Search categories" aria-label="Search categories">
      </div>
      <div v-if="status === 'pending'" class="state-box">Loading categories…</div>
      <DataTable
        v-else
        :rows="table.rows.value"
        :columns="columns"
        :sort-key="table.sortKey.value"
        :sort-dir="table.sortDir.value"
        empty-text="No categories match your search."
        @sort="table.toggleSort"
      >
        <template #cell-name="{ row }">
          <NuxtLink :to="{ path: '/products', query: { category: row.id } }" class="name">{{ row.name }}</NuxtLink>
        </template>
        <template #cell-inventoryValue="{ row }">{{ formatPrice(row.inventoryValue) }}</template>
        <template #cell-averageRating="{ row }">★ {{ row.averageRating.toFixed(2) }}</template>
        <template #cell-lowStock="{ row }">
          <span :class="{ warn: row.lowStock > 0 }">{{ row.lowStock }}</span>
        </template>
      </DataTable>
    </div>
  </div>
</template>

<style scoped>
.name { font-weight: 600; text-decoration: none; }
.warn { color: var(--warn); font-weight: 600; }
</style>
