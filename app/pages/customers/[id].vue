<script setup lang="ts">
import type { Column } from '~/components/DataTable.vue'
import { averageOrderValue, formatDate, initials, orderTotal, withCustomerStats } from '~/utils/orders'
import { formatPrice } from '~/utils/products'

const route = useRoute()
const id = Number(route.params.id)

const { data: customers } = await useCustomers()
const { data: orders } = await useOrders()

const customer = computed(() => withCustomerStats(customers.value, orders.value).find(c => c.id === id))
const theirOrders = computed(() =>
  orders.value.filter(o => o.customerId === id).sort((a, b) => b.date.localeCompare(a.date)),
)

useHead({ title: () => `${customer.value?.name ?? 'Customer'} · Admin` })

const columns: Column[] = [
  { key: 'number', label: 'Order' },
  { key: 'date', label: 'Date' },
  { key: 'total', label: 'Total', numeric: true },
  { key: 'status', label: 'Status' },
]
</script>

<template>
  <div class="page">
    <NuxtLink to="/customers" class="back">← Back to customers</NuxtLink>

    <div v-if="!customer" class="card state-box">Customer not found.</div>

    <template v-else>
      <section class="card profile">
        <span class="avatar big">{{ initials(customer.name) }}</span>
        <div>
          <h1>{{ customer.name }}</h1>
          <p class="muted">{{ customer.email }} · {{ customer.phone }}</p>
          <p class="muted">{{ customer.city }}, {{ customer.country }} · customer since {{ formatDate(customer.joined) }}</p>
        </div>
      </section>

      <section class="stats">
        <StatCard label="Orders" :value="customer.orderCount" />
        <StatCard label="Total spent" :value="formatPrice(customer.totalSpent)" hint="cancelled orders not counted" />
        <StatCard label="Average order" :value="formatPrice(averageOrderValue(theirOrders))" />
        <StatCard label="Last order" :value="customer.lastOrder ? formatDate(customer.lastOrder) : 'None'" />
      </section>

      <section class="card">
        <h2>Order history</h2>
        <div class="spacer" />
        <DataTable :rows="theirOrders" :columns="columns" empty-text="This customer has no orders yet.">
          <template #cell-number="{ row }"><NuxtLink :to="`/orders/${row.id}`">{{ row.number }}</NuxtLink></template>
          <template #cell-date="{ row }">{{ formatDate(row.date) }}</template>
          <template #cell-total="{ row }">{{ formatPrice(orderTotal(row)) }}</template>
          <template #cell-status="{ row }"><StatusBadge :status="row.status" /></template>
        </DataTable>
      </section>
    </template>
  </div>
</template>

<style scoped>
.profile { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
.profile p { margin: 4px 0 0; }
.big { width: 64px; height: 64px; font-size: 22px; }
.spacer { height: 12px; }
</style>
