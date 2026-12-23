<script setup lang="ts">
import { orderTotal } from '~/utils/orders'
import { filterProducts, formatPrice } from '~/utils/products'

const route = useRoute()
const q = computed(() => (typeof route.query.q === 'string' ? route.query.q.trim() : ''))

const { t, date, categoryName } = useI18n()
useHead(() => ({ title: `${t('search.title')}: ${q.value} · Admin` }))

const { data: products } = await useProducts()
const { data: orders } = await useOrders()
const { data: customers } = await useCustomers()

const LIMIT = 8
const has = (text: string) => text.toLowerCase().includes(q.value.toLowerCase())

const productHits = computed(() => (q.value ? filterProducts(products.value, { search: q.value, category: '' }).slice(0, LIMIT) : []))
const customerHits = computed(() => (q.value ? customers.value.filter(c => has(c.name) || has(c.email)).slice(0, LIMIT) : []))
const orderHits = computed(() => {
  if (!q.value) return []
  const customerIds = new Set(customerHits.value.map(c => c.id))
  return orders.value.filter(o => has(o.number) || customerIds.has(o.customerId)).slice(0, LIMIT)
})
const total = computed(() => productHits.value.length + customerHits.value.length + orderHits.value.length)
</script>

<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>{{ t('search.title') }}</h1>
        <p class="muted">{{ q ? t('search.results', { count: total, q }) : t('search.typeAbove') }}</p>
      </div>
    </header>

    <section v-if="productHits.length" class="card">
      <h2>{{ t('search.products') }}</h2>
      <ul class="hits">
        <li v-for="p in productHits" :key="p.id">
          <NuxtLink :to="`/products/${p.id}`">{{ p.title }}</NuxtLink>
          <span class="muted">{{ categoryName(p.category) }} · {{ formatPrice(p.price) }}</span>
        </li>
      </ul>
    </section>

    <section v-if="orderHits.length" class="card">
      <h2>{{ t('search.orders') }}</h2>
      <ul class="hits">
        <li v-for="o in orderHits" :key="o.id">
          <NuxtLink :to="`/orders/${o.id}`">{{ o.number }}</NuxtLink>
          <span class="muted">{{ date(o.date) }} · {{ formatPrice(orderTotal(o)) }}</span>
          <StatusBadge :status="o.status" />
        </li>
      </ul>
    </section>

    <section v-if="customerHits.length" class="card">
      <h2>{{ t('search.customers') }}</h2>
      <ul class="hits">
        <li v-for="c in customerHits" :key="c.id">
          <NuxtLink :to="`/customers/${c.id}`">{{ c.name }}</NuxtLink>
          <span class="muted">{{ c.email }}</span>
        </li>
      </ul>
    </section>

    <div v-if="q && !total" class="card state-box">{{ t('search.nothing') }}</div>
  </div>
</template>

<style scoped>
.hits { list-style: none; margin: 12px 0 0; padding: 0; display: grid; gap: 4px; }
.hits li { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; padding: 8px 0; border-bottom: 1px solid var(--border); }
.hits li:last-child { border-bottom: 0; }
.hits a { font-weight: 600; text-decoration: none; }
</style>
