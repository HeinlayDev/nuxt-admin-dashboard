<script setup lang="ts">
import type { Column } from '~/components/DataTable.vue'
import type { Order, OrderStatus } from '~/types/store'
import { ORDER_STATUSES, STATUS_LABELS, countByOrderStatus, formatDate, itemCount, orderTotal } from '~/utils/orders'
import { formatPrice } from '~/utils/products'

useHead({ title: 'Orders · Admin' })

const route = useRoute()
const { data: orders } = await useOrders()
const { data: customers } = await useCustomers()

const customerName = (id: number) => customers.value.find(c => c.id === id)?.name ?? 'Unknown customer'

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
  { value: '', label: 'All', count: orders.value.length },
  ...ORDER_STATUSES.map(s => ({ value: s, label: STATUS_LABELS[s], count: counts.value[s] })),
])

const columns: Column[] = [
  { key: 'number', label: 'Order', sortable: true },
  { key: 'date', label: 'Date', sortable: true },
  { key: 'customer', label: 'Customer', sortable: true },
  { key: 'items', label: 'Items', numeric: true },
  { key: 'total', label: 'Total', numeric: true, sortable: true },
  { key: 'status', label: 'Status', sortable: true },
]
</script>

<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>Orders</h1>
        <p class="muted">{{ table.totalCount.value }} orders · sample data</p>
      </div>
    </header>

    <div class="card">
      <div class="tabs" role="tablist" aria-label="Filter by status">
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
        <input v-model="search" class="field grow" type="search" placeholder="Search by order number or customer" aria-label="Search orders">
      </div>

      <DataTable
        :rows="table.rows.value"
        :columns="columns"
        :sort-key="table.sortKey.value"
        :sort-dir="table.sortDir.value"
        empty-text="No orders match your search."
        @sort="table.toggleSort"
      >
        <template #cell-number="{ row }">
          <NuxtLink :to="`/orders/${row.id}`" class="strong-link">{{ row.number }}</NuxtLink>
        </template>
        <template #cell-date="{ row }">{{ formatDate(row.date) }}</template>
        <template #cell-customer="{ row }">
          <NuxtLink :to="`/customers/${row.customerId}`">{{ customerName(row.customerId) }}</NuxtLink>
        </template>
        <template #cell-items="{ row }">{{ itemCount(row) }}</template>
        <template #cell-total="{ row }">{{ formatPrice(orderTotal(row)) }}</template>
        <template #cell-status="{ row }"><StatusBadge :status="row.status" /></template>
      </DataTable>

      <div class="table-footer">
        <span class="muted">Page {{ page }} of {{ table.totalPages.value }}</span>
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
