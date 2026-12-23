<script setup lang="ts">
import type { DonutSegment } from '~/components/DonutChart.vue'
import {
  ORDER_STATUSES,
  averageOrderValue,
  countByOrderStatus,
  revenueByMonth,
  topProductsByRevenue,
  totalRevenue,
  withCustomerStats,
} from '~/utils/orders'
import { formatPrice } from '~/utils/products'

const { t, locale } = useI18n()
useHead(() => ({ title: `${t('analytics.title')} · Admin` }))

const { data: orders } = await useOrders()
const { data: customers } = await useCustomers()

const revenue = computed(() => totalRevenue(orders.value))
const aov = computed(() => averageOrderValue(orders.value))
const monthly = computed(() => revenueByMonth(orders.value, intlLocale(locale.value)))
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
  return ORDER_STATUSES.map(s => ({ label: t(`status.${s}`), value: counts[s], color: STATUS_COLORS[s] }))
})

const shortPrice = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${Math.round(n)}`)
</script>

<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>{{ t('analytics.title') }}</h1>
        <p class="muted">{{ t('analytics.subtitle') }}</p>
      </div>
    </header>

    <section class="stats">
      <StatCard :label="t('analytics.revenue')" :value="formatPrice(revenue)" :hint="t('common.notCountingCancelled')" />
      <StatCard :label="t('analytics.orders')" :value="orders.length" />
      <StatCard :label="t('analytics.aov')" :value="formatPrice(aov)" />
      <StatCard :label="t('analytics.cancelled')" :value="`${cancelRate.toFixed(1)}%`" :hint="t('analytics.ofAllOrders')" />
    </section>

    <section class="card">
      <h2>{{ t('analytics.byMonth') }}</h2>
      <p class="muted small sub">{{ t('analytics.byMonthHint') }}</p>
      <ColumnChart :items="monthly" :format="shortPrice" />
    </section>

    <div class="grid-2">
      <section class="card">
        <h2>{{ t('analytics.byStatus') }}</h2>
        <p class="muted small sub">{{ t('analytics.byStatusHint') }}</p>
        <DonutChart :segments="statusSegments" :center-label="t('analytics.ordersUnit')" />
      </section>
      <section class="card">
        <h2>{{ t('analytics.topProducts') }}</h2>
        <p class="muted small sub">{{ t('analytics.inUsd') }}</p>
        <BarChart :items="topProducts" />
      </section>
    </div>

    <section class="card">
      <h2>{{ t('analytics.topCustomers') }}</h2>
      <ol class="top">
        <li v-for="c in topCustomers" :key="c.id">
          <NuxtLink :to="`/customers/${c.id}`">{{ c.name }}</NuxtLink>
          <span class="muted">{{ t('analytics.orderCount', { count: c.orderCount }) }}</span>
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
