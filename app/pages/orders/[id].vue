<script setup lang="ts">
import { initials, itemCount, orderSubtotal, orderTotal } from '~/utils/orders'
import { type MessageKey, en } from '~/i18n/messages'
import { formatPrice } from '~/utils/products'

const route = useRoute()
const id = Number(route.params.id)

const { data: orders } = await useOrders()
const { data: customers } = await useCustomers()

const order = computed(() => orders.value.find(o => o.id === id))
const customer = computed(() => customers.value.find(c => c.id === order.value?.customerId))

const { t, date } = useI18n()
// Payment methods are stored in English in the sample data; show them in the chosen language.
const paymentLabel = (method: string) => {
  const key = `payment.${method}`
  return key in en ? t(key as MessageKey) : method
}

useHead(() => ({ title: `${t('order.title', { number: order.value?.number ?? '' })} · Admin` }))
</script>

<template>
  <div class="page">
    <NuxtLink to="/orders" class="back">{{ t('order.back') }}</NuxtLink>

    <div v-if="!order" class="card state-box">{{ t('order.notFound') }}</div>

    <template v-else>
      <header class="page-head">
        <div>
          <h1>{{ t('order.title', { number: order.number }) }}</h1>
          <p class="muted">
            {{ t('order.summary', { date: date(order.date), count: itemCount(order), method: paymentLabel(order.paymentMethod) }) }}
          </p>
        </div>
        <StatusBadge :status="order.status" />
      </header>

      <section class="card">
        <h2>{{ t('order.progress') }}</h2>
        <div class="spacer" />
        <OrderTimeline :status="order.status" />
      </section>

      <div class="layout">
        <section class="card">
          <h2>{{ t('order.items') }}</h2>
          <table class="items">
            <thead>
              <tr>
                <th>{{ t('order.colProduct') }}</th>
                <th class="num">{{ t('order.colPrice') }}</th>
                <th class="num">{{ t('order.colQty') }}</th>
                <th class="num">{{ t('order.colTotal') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in order.items" :key="item.productId">
                <td>{{ item.title }}</td>
                <td class="num">{{ formatPrice(item.price) }}</td>
                <td class="num">{{ item.quantity }}</td>
                <td class="num">{{ formatPrice(item.price * item.quantity) }}</td>
              </tr>
            </tbody>
          </table>
          <dl class="totals">
            <div><dt>{{ t('order.subtotal') }}</dt><dd>{{ formatPrice(orderSubtotal(order)) }}</dd></div>
            <div><dt>{{ t('order.shipping') }}</dt><dd>{{ order.shipping ? formatPrice(order.shipping) : t('order.free') }}</dd></div>
            <div class="grand"><dt>{{ t('order.total') }}</dt><dd>{{ formatPrice(orderTotal(order)) }}</dd></div>
          </dl>
        </section>

        <section v-if="customer" class="card customer">
          <h2>{{ t('order.customer') }}</h2>
          <div class="who">
            <span class="avatar">{{ initials(customer.name) }}</span>
            <div>
              <NuxtLink :to="`/customers/${customer.id}`" class="name">{{ customer.name }}</NuxtLink>
              <div class="muted small">{{ customer.email }}</div>
            </div>
          </div>
          <dl class="facts">
            <div><dt>{{ t('order.phone') }}</dt><dd>{{ customer.phone }}</dd></div>
            <div><dt>{{ t('order.shipsTo') }}</dt><dd>{{ customer.city }}, {{ customer.country }}</dd></div>
          </dl>
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
.spacer { height: 14px; }
.layout { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 16px; align-items: start; }
.items { width: 100%; border-collapse: collapse; margin-top: 12px; }
.items th, .items td { padding: 10px 8px; border-bottom: 1px solid var(--border); text-align: left; }
.items th { font-size: 13px; color: var(--muted); font-weight: 600; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
.totals { display: grid; gap: 6px; margin: 14px 0 0 auto; max-width: 260px; }
.totals div { display: flex; justify-content: space-between; gap: 16px; }
.totals dt { color: var(--muted); }
.totals dd { margin: 0; font-variant-numeric: tabular-nums; }
.grand { padding-top: 8px; border-top: 1px solid var(--border); font-weight: 700; }
.grand dt { color: var(--ink); }
.who { display: flex; align-items: center; gap: 12px; margin: 14px 0; }
.name { font-weight: 600; text-decoration: none; }
.facts { display: grid; gap: 10px; margin: 0; }
.facts dt { font-size: 13px; color: var(--muted); }
.facts dd { margin: 2px 0 0; }

@media (max-width: 860px) {
  .layout { grid-template-columns: minmax(0, 1fr); }
}
</style>
