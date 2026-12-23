<script setup lang="ts">
import { formatCategory, formatPrice } from '~/utils/products'

const route = useRoute()
const id = Number(route.params.id)

const { data: product, status, error } = await useProduct(id)

useHead({ title: () => `${product.value?.title ?? 'Product'} · Admin` })

const finalPrice = computed(() =>
  product.value ? product.value.price * (1 - product.value.discountPercentage / 100) : 0,
)
</script>

<template>
  <div class="page">
    <NuxtLink to="/products" class="back">← Back to products</NuxtLink>

    <div v-if="status === 'pending'" class="card state-box">Loading product…</div>
    <div v-else-if="error || !product" class="card state-box">
      <p>Product not found.</p>
    </div>

    <article v-else class="card detail">
      <div class="media">
        <img v-if="product.thumbnail" :src="product.thumbnail" :alt="product.title">
        <span v-else class="placeholder" aria-hidden="true">{{ product.title.charAt(0) }}</span>
      </div>

      <div class="info">
        <p class="muted">{{ formatCategory(product.category) }} · {{ product.brand ?? 'No brand' }}</p>
        <h1>{{ product.title }}</h1>
        <p>{{ product.description }}</p>

        <dl class="facts">
          <div><dt>Price</dt><dd>{{ formatPrice(product.price) }}</dd></div>
          <div><dt>Discount</dt><dd>{{ product.discountPercentage.toFixed(1) }}%</dd></div>
          <div><dt>After discount</dt><dd>{{ formatPrice(finalPrice) }}</dd></div>
          <div><dt>Rating</dt><dd>★ {{ product.rating.toFixed(2) }}</dd></div>
          <div><dt>Stock</dt><dd>{{ product.stock }} <StockBadge :stock="product.stock" /></dd></div>
          <div><dt>SKU</dt><dd>{{ product.sku }}</dd></div>
        </dl>
      </div>
    </article>
  </div>
</template>

<style scoped>
.page { display: grid; gap: 16px; }
.back { text-decoration: none; width: fit-content; }
.detail { display: grid; grid-template-columns: minmax(0, 240px) minmax(0, 1fr); gap: 28px; }
.media { aspect-ratio: 1; border-radius: var(--radius); background: var(--bg); display: grid; place-items: center; overflow: hidden; }
.media img { width: 100%; height: 100%; object-fit: contain; }
.placeholder { font-size: 64px; font-weight: 700; color: var(--accent); }
.info { display: grid; gap: 10px; align-content: start; }
.info p { margin: 0; }
.facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 14px; margin: 12px 0 0; }
dt { font-size: 13px; color: var(--muted); }
dd { margin: 2px 0 0; font-weight: 600; font-variant-numeric: tabular-nums; }

@media (max-width: 640px) {
  .detail { grid-template-columns: minmax(0, 1fr); }
  .media { max-width: 200px; }
}
</style>
