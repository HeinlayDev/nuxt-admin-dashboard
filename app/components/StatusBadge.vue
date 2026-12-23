<script setup lang="ts">
import { useI18n } from '~/composables/useI18n'
import type { OrderStatus } from '~/types/store'

defineProps<{ status: OrderStatus }>()
const { t } = useI18n()
</script>

<template>
  <span class="badge" :class="status">{{ t(`status.${status}`) }}</span>
</template>

<style scoped>
.badge { display: inline-block; padding: 2px 9px; border-radius: 99px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.pending { color: var(--warn); background: color-mix(in srgb, var(--warn) 16%, transparent); }
.processing { color: var(--info); background: color-mix(in srgb, var(--info) 15%, transparent); }
.shipped { color: var(--accent); background: color-mix(in srgb, var(--accent) 14%, transparent); }
.delivered { color: var(--good); background: color-mix(in srgb, var(--good) 14%, transparent); }
.cancelled { color: var(--muted); background: color-mix(in srgb, var(--muted) 16%, transparent); }
</style>
