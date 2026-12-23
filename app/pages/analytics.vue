<script setup lang="ts">
import type { DonutSegment } from '~/components/DonutChart.vue'
import {
  ORDER_STATUSES,
  STATUS_LABELS,
  averageOrderValue,
  countByOrderStatus,
  revenueByMonth,
  topProductsByRevenue,
  totalRevenue,
  withCustomerStats,
} from '~/utils/orders'
import { formatPrice } from '~/utils/products'

useHead({ title: 'Analytics · Admin' })

const { data: orders } = await useOrders()
const { data: customers } = await useCustomers()

const revenue = computed(() => totalRevenue(orders.value))
const aov = computed(() => averageOrderValue(orders.value))
const monthly = computed(() => revenueByMonth(orders.value))
const topProducts = computed(() => topProductsByRevenue(orders.value, 6).map(p => ({ ...p, value: Math.round(p.value) })))
const topCustomers = computed(() =>
  withCustomerStats(customers.value, orders.value).sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 5),
)
const cancelRate = computed(() => {
  const total = orders.value.length
  return total ? (countByOrderStatus(orders.value).cancelled / total) * 100 : 0
})

const STATUS_COLORS = {
  pending: 'var(--warn)',
  processing: 'var(--info)',
  shipped: 'var(--accent)',
  delivered: 'var(--good)',
  cancelled: 'var(--muted)',
} as const

const statusSegments = computed<DonutSegment[]>(() => {
  const counts = countByOrderStatus(orders.value)
  return ORDER_STATUSES.map(s => ({ label: STATUS_LABELS[s], value: counts[s], color: STATUS_COLORS[s] }))
})

const shortPrice = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${Math.round(n)}`)
</script>

<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>Analytics</h1>
        <p class="muted">Sales from July to December 2026 · sample orders</p>
      </div>
    </header>

    <section class="stats">
      <StatCard label="Revenue" :value="formatPrice(revenue)" hint="cancelled orders not counted" />
      <StatCard label="Orders" :value="orders.length" />
      <StatCard label="Average order value" :value="formatPrice(aov)" />
      <StatCard label="Cancelled" :value="`${cancelRate.toFixed(1)}%`" hint="of all orders" />
    </section>

    <section class="card">
      <h2>Revenue by month</h2>
      <p class="muted small sub">Total of paid orders each month</p>
      <ColumnChart :items="monthly" :format="shortPrice" />
    </section>

    <div class="grid-2">
      <section class="card">
        <h2>Orders by status</h2>
        <p class="muted small sub">Where every order is right now</p>
        <DonutChart :segments="statusSegments" center-label="orders" />
      </section>
      <section class="card">
        <h2>Top products by revenue</h2>
        <p class="muted small sub">In US dollars</p>
        <BarChart :items="topProducts" />
      </section>
    </div>

    <section class="card">
      <h2>Top customers</h2>
      <ol class="top">
        <li v-for="c in topCustomers" :key="c.id">
          <NuxtLink :to="`/customers/${c.id}`">{{ c.name }}</NuxtLink>
          <span class="muted">{{ c.orderCount }} orders</span>
          <strong>{{ formatPrice(c.totalSpent) }}</strong>
        </li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.sub { margin: 2px 0 16px; }
.top { margin: 12px 0 0; padding-left: 20px; display: grid; gap: 10px; }
.top li { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 16px; }
.top strong { font-variant-numeric: tabular-nums; min-width: 6em; text-align: right; }
</style>
