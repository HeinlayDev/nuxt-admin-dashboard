<script setup lang="ts">
import type { Column } from '~/components/DataTable.vue'
import type { Order, OrderStatus } from '~/types/store'
import { ORDER_STATUSES, countByOrderStatus, itemCount, orderTotal } from '~/utils/orders'
import { formatPrice } from '~/utils/products'

const { t, date } = useI18n()
useHead(() => ({ title: `${t('orders.title')} · Admin` }))

const route = useRoute()
const { data: orders } = await useOrders()
const { data: customers } = await useCustomers()

const customerName = (id: number) => customers.value.find(c => c.id === id)?.name ?? t('orders.unknownCustomer')

const table = useListTable<Order>(orders, {
  searchIn: o => [o.number, customerName(o.customerId)],
  sortValue: (o, key) => (key === 'total' ? orderTotal(o) : key === 'customer' ? customerName(o.customerId) : String(o[key as keyof Order])),
  filterBy: (o, status) => o.status === status,
  initialSort: { key: 'date', dir: 'desc' },
})
const { search, filter, page } = table

// /orders?status=pending (used by the notifications menu) opens with that tab selected.
if (typeof route.query.status === 'string' && ORDER_STATUSES.includes(route.query.status as OrderStatus)) {
  filter.value = route.query.status
}

const counts = computed(() => countByOrderStatus(orders.value))
const tabs = computed(() => [
  { value: '', label: t('orders.all'), count: orders.value.length },
  ...ORDER_STATUSES.map(s => ({ value: s, label: t(`status.${s}`), count: counts.value[s] })),
])

const columns = computed<Column[]>(() => [
  { key: 'number', label: t('orders.colOrder'), sortable: true },
  { key: 'date', label: t('orders.colDate'), sortable: true },
  { key: 'customer', label: t('orders.colCustomer'), sortable: true },
  { key: 'items', label: t('orders.colItems'), numeric: true },
  { key: 'total', label: t('orders.colTotal'), numeric: true, sortable: true },
  { key: 'status', label: t('orders.colStatus'), sortable: true },
])
</script>

<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>{{ t('orders.title') }}</h1>
        <p class="muted">{{ t('orders.count', { count: table.totalCount.value }) }}</p>
      </div>
    </header>

    <div class="card">
      <div class="tabs" role="tablist" :aria-label="t('orders.filterLabel')">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          role="tab"
          class="tab"
          :class="{ active: filter === tab.value }"
          :aria-selected="filter === tab.value"
          @click="filter = tab.value"
        >
          {{ tab.label }} <span class="count">{{ tab.count }}</span>
        </button>
      </div>

      <div class="toolbar">
        <input v-model="search" class="field grow" type="search" :placeholder="t('orders.searchPlaceholder')" :aria-label="t('orders.searchLabel')">
      </div>

      <DataTable
        :rows="table.rows.value"
        :columns="columns"
        :sort-key="table.sortKey.value"
        :sort-dir="table.sortDir.value"
        :empty-text="t('orders.empty')"
        @sort="table.toggleSort"
      >
        <template #cell-number="{ row }">
          <NuxtLink :to="`/orders/${row.id}`" class="strong-link">{{ row.number }}</NuxtLink>
        </template>
        <template #cell-date="{ row }">{{ date(row.date) }}</template>
        <template #cell-customer="{ row }">
          <NuxtLink :to="`/customers/${row.customerId}`">{{ customerName(row.customerId) }}</NuxtLink>
        </template>
        <template #cell-items="{ row }">{{ itemCount(row) }}</template>
        <template #cell-total="{ row }">{{ formatPrice(orderTotal(row)) }}</template>
        <template #cell-status="{ row }"><StatusBadge :status="row.status" /></template>
      </DataTable>

      <div class="table-footer">
        <span class="muted">{{ t('common.pageOf', { page, total: table.totalPages.value }) }}</span>
        <TablePagination v-model:page="page" :total-pages="table.totalPages.value" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.tabs { display: flex; gap: 4px; overflow-x: auto; border-bottom: 1px solid var(--border); margin: -4px 0 16px; }
.tab {
  padding: 10px 12px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: none;
  color: var(--muted);
  white-space: nowrap;
  cursor: pointer;
}
.tab.active { color: var(--accent); border-bottom-color: var(--accent); font-weight: 600; }
.count { margin-left: 4px; padding: 1px 7px; border-radius: 99px; background: var(--bg); font-size: 12px; }
.strong-link { font-weight: 600; text-decoration: none; }
</style>
