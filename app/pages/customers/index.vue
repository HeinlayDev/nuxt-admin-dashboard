<script setup lang="ts">
import type { Column } from '~/components/DataTable.vue'
import { type CustomerWithStats, initials, withCustomerStats } from '~/utils/orders'
import { formatPrice } from '~/utils/products'

const { t, date } = useI18n()
useHead(() => ({ title: `${t('customers.title')} · Admin` }))

const { data: customers } = await useCustomers()
const { data: orders } = await useOrders()

const rows = computed(() => withCustomerStats(customers.value, orders.value))

const table = useListTable<CustomerWithStats>(rows, {
  searchIn: c => [c.name, c.email, c.city, c.country],
  sortValue: (c, key) => {
    const value = c[key as keyof CustomerWithStats]
    return typeof value === 'number' ? value : String(value ?? '')
  },
  initialSort: { key: 'totalSpent', dir: 'desc' },
})
const { search, page } = table

const columns = computed<Column[]>(() => [
  { key: 'name', label: t('customers.colCustomer'), sortable: true },
  { key: 'country', label: t('customers.colLocation'), sortable: true },
  { key: 'orderCount', label: t('customers.colOrders'), numeric: true, sortable: true },
  { key: 'totalSpent', label: t('customers.colSpent'), numeric: true, sortable: true },
  { key: 'lastOrder', label: t('customers.colLastOrder'), sortable: true },
])
</script>

<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>{{ t('customers.title') }}</h1>
        <p class="muted">{{ t('customers.count', { count: table.totalCount.value }) }}</p>
      </div>
    </header>

    <div class="card">
      <div class="toolbar">
        <input v-model="search" class="field grow" type="search" :placeholder="t('customers.searchPlaceholder')" :aria-label="t('customers.searchLabel')">
      </div>

      <DataTable
        :rows="table.rows.value"
        :columns="columns"
        :sort-key="table.sortKey.value"
        :sort-dir="table.sortDir.value"
        :empty-text="t('customers.empty')"
        @sort="table.toggleSort"
      >
        <template #cell-name="{ row }">
          <div class="who">
            <span class="avatar">{{ initials(row.name) }}</span>
            <div>
              <NuxtLink :to="`/customers/${row.id}`" class="name">{{ row.name }}</NuxtLink>
              <div class="muted small">{{ row.email }}</div>
            </div>
          </div>
        </template>
        <template #cell-country="{ row }">{{ row.city }}, {{ row.country }}</template>
        <template #cell-totalSpent="{ row }">{{ formatPrice(row.totalSpent) }}</template>
        <template #cell-lastOrder="{ row }">{{ row.lastOrder ? date(row.lastOrder) : t('customers.noOrders') }}</template>
      </DataTable>

      <div class="table-footer">
        <span class="muted">{{ t('common.pageOf', { page, total: table.totalPages.value }) }}</span>
        <TablePagination v-model:page="page" :total-pages="table.totalPages.value" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.who { display: flex; align-items: center; gap: 12px; }
.name { font-weight: 600; text-decoration: none; }
</style>
