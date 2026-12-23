<script setup lang="ts">
import { formatDate, initials, itemCount, orderSubtotal, orderTotal } from '~/utils/orders'
import { formatPrice } from '~/utils/products'

const route = useRoute()
const id = Number(route.params.id)

const { data: orders } = await useOrders()
const { data: customers } = await useCustomers()

const order = computed(() => orders.value.find(o => o.id === id))
const customer = computed(() => customers.value.find(c => c.id === order.value?.customerId))

useHead({ title: () => `Order ${order.value?.number ?? ''} · Admin` })
</script>

<template>
  <div class="page">
    <NuxtLink to="/orders" class="back">← Back to orders</NuxtLink>

    <div v-if="!order" class="card state-box">Order not found.</div>

    <template v-else>
      <header class="page-head">
        <div>
          <h1>Order {{ order.number }}</h1>
          <p class="muted">Placed {{ formatDate(order.date) }} · {{ itemCount(order) }} items · paid by {{ order.paymentMethod }}</p>
        </div>
        <StatusBadge :status="order.status" />
      </header>

      <section class="card">
        <h2>Progress</h2>
        <div class="spacer" />
        <OrderTimeline :status="order.status" />
      </section>

      <div class="layout">
        <section class="card">
          <h2>Items</h2>
          <table class="items">
            <thead>
              <tr><th>Product</th><th class="num">Price</th><th class="num">Qty</th><th class="num">Total</th></tr>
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
            <div><dt>Subtotal</dt><dd>{{ formatPrice(orderSubtotal(order)) }}</dd></div>
            <div><dt>Shipping</dt><dd>{{ order.shipping ? formatPrice(order.shipping) : 'Free' }}</dd></div>
            <div class="grand"><dt>Total</dt><dd>{{ formatPrice(orderTotal(order)) }}</dd></div>
          </dl>
        </section>

        <section v-if="customer" class="card customer">
          <h2>Customer</h2>
          <div class="who">
            <span class="avatar">{{ initials(customer.name) }}</span>
            <div>
              <NuxtLink :to="`/customers/${customer.id}`" class="name">{{ customer.name }}</NuxtLink>
              <div class="muted small">{{ customer.email }}</div>
            </div>
          </div>
          <dl class="facts">
            <div><dt>Phone</dt><dd>{{ customer.phone }}</dd></div>
            <div><dt>Ships to</dt><dd>{{ customer.city }}, {{ customer.country }}</dd></div>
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
