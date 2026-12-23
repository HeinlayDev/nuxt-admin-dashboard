<script setup lang="ts">
import type { DonutSegment } from '~/components/DonutChart.vue'
import { countByCategory, countByStockStatus, formatPrice, summarize } from '~/utils/products'

useHead({ title: 'Dashboard · Admin' })

const { data: products, status, error, refresh } = await useProducts()

const summary = computed(() => summarize(products.value))
const byCategory = computed(() => countByCategory(products.value).slice(0, 8))

const stockSegments = computed<DonutSegment[]>(() => {
  const counts = countByStockStatus(products.value)
  return [
    { label: 'In stock', value: counts.in, color: 'var(--good)' },
    { label: 'Low stock', value: counts.low, color: 'var(--warn)' },
    { label: 'Out of stock', value: counts.out, color: 'var(--bad)' },
  ]
})

const topRated = computed(() =>
  [...products.value].sort((a, b) => b.rating - a.rating).slice(0, 5),
)
</script>

<template>
  <div class="page">
    <header>
      <h1>Dashboard</h1>
      <p class="muted">Store overview from the product catalogue.</p>
    </header>

    <div v-if="status === 'pending'" class="card state-box">Loading products…</div>
    <div v-else-if="error" class="card state-box">
      <p>Could not load products: {{ error.message }}</p>
      <button class="btn" @click="refresh()">Try again</button>
    </div>

    <template v-else>
      <section class="stats">
        <StatCard label="Products" :value="summary.totalProducts" />
        <StatCard label="Inventory value" :value="formatPrice(summary.inventoryValue)" hint="price × stock" />
        <StatCard label="Average rating" :value="summary.averageRating.toFixed(2)" hint="out of 5" />
        <StatCard
          label="Low or out of stock"
          :value="summary.lowStock"
          hint="under 10 left"
          :tone="summary.lowStock ? 'warn' : 'default'"
        />
      </section>

      <section class="charts">
        <div class="card">
          <h2>Products by category</h2>
          <p class="muted small">Top {{ byCategory.length }} categories</p>
          <BarChart :items="byCategory" />
        </div>
        <div class="card">
          <h2>Stock status</h2>
          <p class="muted small">How many products need restocking</p>
          <DonutChart :segments="stockSegments" center-label="products" />
        </div>
      </section>

      <section class="card">
        <div class="row-head">
          <h2>Top rated</h2>
          <NuxtLink to="/products">View all products →</NuxtLink>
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
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
.charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; }
.small { font-size: 13px; margin: 2px 0 16px; }
.row-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.top { margin: 12px 0 0; padding-left: 20px; display: grid; gap: 8px; }
.top li { display: flex; justify-content: space-between; gap: 12px; }
</style>
