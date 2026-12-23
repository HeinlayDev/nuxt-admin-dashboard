<script setup lang="ts">
import type { OrderStatus } from '~/types/store'
import { STATUS_LABELS } from '~/utils/orders'

defineProps<{ status: OrderStatus }>()
</script>

<template>
  <span class="badge" :class="status">{{ STATUS_LABELS[status] }}</span>
</template>

<style scoped>
.badge { display: inline-block; padding: 2px 9px; border-radius: 99px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.pending { color: var(--warn); background: color-mix(in srgb, var(--warn) 16%, transparent); }
.processing { color: var(--info); background: color-mix(in srgb, var(--info) 15%, transparent); }
.shipped { color: var(--accent); background: color-mix(in srgb, var(--accent) 14%, transparent); }
.delivered { color: var(--good); background: color-mix(in srgb, var(--good) 14%, transparent); }
.cancelled { color: var(--muted); background: color-mix(in srgb, var(--muted) 16%, transparent); }
</style>
