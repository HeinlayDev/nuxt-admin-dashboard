<script setup lang="ts">
import { computed } from 'vue'
import { getStockStatus } from '~/utils/products'

const props = defineProps<{ stock: number }>()

const LABELS = { in: 'In stock', low: 'Low stock', out: 'Out of stock' } as const
const status = computed(() => getStockStatus(props.stock))
</script>

<template>
  <span class="badge" :class="status">{{ LABELS[status] }}</span>
</template>

<style scoped>
.badge { display: inline-block; padding: 2px 8px; border-radius: 99px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.in { color: var(--good); background: color-mix(in srgb, var(--good) 14%, transparent); }
.low { color: var(--warn); background: color-mix(in srgb, var(--warn) 16%, transparent); }
.out { color: var(--bad); background: color-mix(in srgb, var(--bad) 14%, transparent); }
</style>
