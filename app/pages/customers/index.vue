<script setup lang="ts">
import type { Column } from '~/components/DataTable.vue'
import { type CustomerWithStats, formatDate, initials, withCustomerStats } from '~/utils/orders'
import { formatPrice } from '~/utils/products'

useHead({ title: 'Customers · Admin' })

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

const columns: Column[] = [
  { key: 'name', label: 'Customer', sortable: true },
  { key: 'country', label: 'Location', sortable: true },
  { key: 'orderCount', label: 'Orders', numeric: true, sortable: true },
  { key: 'totalSpent', label: 'Total spent', numeric: true, sortable: true },
  { key: 'lastOrder', label: 'Last order', sortable: true },
]
</script>

<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>Customers</h1>
        <p class="muted">{{ table.totalCount.value }} customers · sample data</p>
      </div>
    </header>

    <div class="card">
      <div class="toolbar">
        <input v-model="search" class="field grow" type="search" placeholder="Search by name, email or city" aria-label="Search customers">
      </div>

      <DataTable
        :rows="table.rows.value"
        :columns="columns"
        :sort-key="table.sortKey.value"
        :sort-dir="table.sortDir.value"
        empty-text="No customers match your search."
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
        <template #cell-lastOrder="{ row }">{{ row.lastOrder ? formatDate(row.lastOrder) : 'No orders yet' }}</template>
      </DataTable>

      <div class="table-footer">
        <span class="muted">Page {{ page }} of {{ table.totalPages.value }}</span>
        <TablePagination v-model:page="page" :total-pages="table.totalPages.value" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.who { display: flex; align-items: center; gap: 12px; }
.name { font-weight: 600; text-decoration: none; }
</style>
