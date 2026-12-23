<script setup lang="ts">
import type { Column } from '~/components/DataTable.vue'
import { averageOrderValue, initials, orderTotal, withCustomerStats } from '~/utils/orders'
import { formatPrice } from '~/utils/products'

const route = useRoute()
const id = Number(route.params.id)

const { data: customers } = await useCustomers()
const { data: orders } = await useOrders()

const customer = computed(() => withCustomerStats(customers.value, orders.value).find(c => c.id === id))
const theirOrders = computed(() =>
  orders.value.filter(o => o.customerId === id).sort((a, b) => b.date.localeCompare(a.date)),
)

const { t, date } = useI18n()
useHead(() => ({ title: `${customer.value?.name ?? t('order.customer')} · Admin` }))

const columns = computed<Column[]>(() => [
  { key: 'number', label: t('orders.colOrder') },
  { key: 'date', label: t('orders.colDate') },
  { key: 'total', label: t('orders.colTotal'), numeric: true },
  { key: 'status', label: t('orders.colStatus') },
])
</script>

<template>
  <div class="page">
    <NuxtLink to="/customers" class="back">{{ t('customer.back') }}</NuxtLink>

    <div v-if="!customer" class="card state-box">{{ t('customer.notFound') }}</div>

    <template v-else>
      <section class="card profile">
        <span class="avatar big">{{ initials(customer.name) }}</span>
        <div>
          <h1>{{ customer.name }}</h1>
          <p class="muted">{{ customer.email }} · {{ customer.phone }}</p>
          <p class="muted">{{ customer.city }}, {{ customer.country }} · {{ t('customer.since', { date: date(customer.joined) }) }}</p>
        </div>
      </section>

      <section class="stats">
        <StatCard :label="t('customer.orders')" :value="customer.orderCount" />
        <StatCard :label="t('customer.totalSpent')" :value="formatPrice(customer.totalSpent)" :hint="t('common.notCountingCancelled')" />
        <StatCard :label="t('customer.averageOrder')" :value="formatPrice(averageOrderValue(theirOrders))" />
        <StatCard :label="t('customer.lastOrder')" :value="customer.lastOrder ? date(customer.lastOrder) : t('customer.none')" />
      </section>

      <section class="card">
        <h2>{{ t('customer.history') }}</h2>
        <div class="spacer" />
        <DataTable :rows="theirOrders" :columns="columns" :empty-text="t('customer.noHistory')">
          <template #cell-number="{ row }"><NuxtLink :to="`/orders/${row.id}`">{{ row.number }}</NuxtLink></template>
          <template #cell-date="{ row }">{{ date(row.date) }}</template>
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
