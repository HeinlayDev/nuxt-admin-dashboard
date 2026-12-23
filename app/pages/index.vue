<script setup lang="ts">
import type { DonutSegment } from '~/components/DonutChart.vue'
import { orderTotal, totalRevenue } from '~/utils/orders'
import { countByCategory, countByStockStatus, formatPrice, summarize } from '~/utils/products'

const { t, date, categoryName } = useI18n()
useHead(() => ({ title: `${t('dash.title')} · Admin` }))

const { data: products, status, error, refresh } = await useProducts()
const { data: orders } = await useOrders()
const { data: customers } = await useCustomers()

const revenue = computed(() => totalRevenue(orders.value))
const openOrders = computed(() => orders.value.filter(o => ['pending', 'processing'].includes(o.status)).length)
const recentOrders = computed(() => [...orders.value].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6))
const customerName = (id: number) => customers.value.find(c => c.id === id)?.name ?? t('orders.unknownCustomer')

const summary = computed(() => summarize(products.value))
const byCategory = computed(() => countByCategory(products.value, categoryName).slice(0, 8))

const stockSegments = computed<DonutSegment[]>(() => {
  const counts = countByStockStatus(products.value)
  return [
    { label: t('stock.in'), value: counts.in, color: 'var(--good)' },
    { label: t('stock.low'), value: counts.low, color: 'var(--warn)' },
    { label: t('stock.out'), value: counts.out, color: 'var(--bad)' },
  ]
})

const topRated = computed(() =>
  [...products.value].sort((a, b) => b.rating - a.rating).slice(0, 5),
)
</script>

<template>
  <div class="page">
    <header>
      <h1>{{ t('dash.title') }}</h1>
      <p class="muted">{{ t('dash.subtitle') }}</p>
    </header>

    <div v-if="status === 'pending'" class="card state-box">{{ t('common.loadingProducts') }}</div>
    <div v-else-if="error" class="card state-box">
      <p>{{ t('common.couldNotLoad', { message: error.message }) }}</p>
      <button class="btn" @click="refresh()">{{ t('common.tryAgain') }}</button>
    </div>

    <template v-else>
      <section class="stats">
        <StatCard :label="t('dash.revenue')" :value="formatPrice(revenue)" :hint="t('dash.revenueHint')" />
        <StatCard :label="t('dash.openOrders')" :value="openOrders" :hint="t('dash.openOrdersHint')" />
        <StatCard :label="t('dash.orders')" :value="orders.length" />
        <StatCard :label="t('dash.customers')" :value="customers.length" />
        <StatCard :label="t('dash.products')" :value="summary.totalProducts" />
        <StatCard :label="t('dash.inventoryValue')" :value="formatPrice(summary.inventoryValue)" :hint="t('dash.inventoryHint')" />
        <StatCard :label="t('dash.averageRating')" :value="summary.averageRating.toFixed(2)" :hint="t('dash.outOf5')" />
        <StatCard
          :label="t('dash.lowStock')"
          :value="summary.lowStock"
          :hint="t('dash.lowStockHint')"
          :tone="summary.lowStock ? 'warn' : 'default'"
        />
      </section>

      <section class="charts">
        <div class="card">
          <h2>{{ t('dash.byCategory') }}</h2>
          <p class="muted small">{{ t('dash.topCategories', { count: byCategory.length }) }}</p>
          <BarChart :items="byCategory" />
        </div>
        <div class="card">
          <h2>{{ t('dash.stockStatus') }}</h2>
          <p class="muted small">{{ t('dash.stockStatusHint') }}</p>
          <DonutChart :segments="stockSegments" :center-label="t('dash.productsUnit')" />
        </div>
      </section>

      <section class="card">
        <div class="row-head">
          <h2>{{ t('dash.recentOrders') }}</h2>
          <NuxtLink to="/orders">{{ t('dash.viewAllOrders') }}</NuxtLink>
        </div>
        <ul class="recent">
          <li v-for="o in recentOrders" :key="o.id">
            <NuxtLink :to="`/orders/${o.id}`" class="num-link">{{ o.number }}</NuxtLink>
            <span>{{ customerName(o.customerId) }}</span>
            <span class="muted">{{ date(o.date) }}</span>
            <strong>{{ formatPrice(orderTotal(o)) }}</strong>
            <StatusBadge :status="o.status" />
          </li>
        </ul>
      </section>

      <section class="card">
        <div class="row-head">
          <h2>{{ t('dash.topRated') }}</h2>
          <NuxtLink to="/products">{{ t('dash.viewAllProducts') }}</NuxtLink>
        </div>
        <ol class="top">
          <li v-for="p in topRated" :key="p.id">
            <NuxtLink :to="`/products/${p.id}`">{{ p.title }}</NuxtLink>
            <span class="muted">★ {{ p.rating.toFixed(2) }}</span>
          </li>
        </ol>
      </section>
    </template>
  </div>
</template>

<style scoped>
.page { display: grid; gap: 20px; }
header p { margin: 4px 0 0; }
.stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
@media (max-width: 1000px) { .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; }
.small { font-size: 13px; margin: 2px 0 16px; }
.row-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.top { margin: 12px 0 0; padding-left: 20px; display: grid; gap: 8px; }
.top li { display: flex; justify-content: space-between; gap: 12px; }
.recent { list-style: none; margin: 12px 0 0; padding: 0; }
.recent li {
  display: grid;
  grid-template-columns: 5em minmax(0, 1.4fr) minmax(0, 1fr) 7em 6.5em;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
}
.recent li:last-child { border-bottom: 0; }
.recent strong { text-align: right; font-variant-numeric: tabular-nums; }
.num-link { font-weight: 600; text-decoration: none; }
@media (max-width: 640px) {
  .recent li { grid-template-columns: 5em minmax(0, 1fr) auto; }
  .recent li > .muted, .recent li > strong { display: none; }
}
</style>
