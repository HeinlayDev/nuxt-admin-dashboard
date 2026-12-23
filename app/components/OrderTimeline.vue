<script setup lang="ts">
// Shows how far an order has got: Placed → Processing → Shipped → Delivered.
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { MessageKey } from '~/i18n/messages'
import type { OrderStatus } from '~/types/store'

const props = defineProps<{ status: OrderStatus }>()
const { t } = useI18n()

const STEPS: { key: OrderStatus, label: MessageKey }[] = [
  { key: 'pending', label: 'order.stepPlaced' },
  { key: 'processing', label: 'order.stepProcessing' },
  { key: 'shipped', label: 'order.stepShipped' },
  { key: 'delivered', label: 'order.stepDelivered' },
]

const reached = computed(() => STEPS.findIndex(s => s.key === props.status))
</script>

<template>
  <p v-if="status === 'cancelled'" class="cancelled">{{ t('order.wasCancelled') }}</p>
  <ol v-else class="timeline">
    <li v-for="(step, i) in STEPS" :key="step.key" :class="{ done: i <= reached, current: i === reached }">
      <span class="marker" aria-hidden="true" />
      {{ t(step.label) }}
    </li>
  </ol>
</template>

<style scoped>
.timeline { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
li { display: grid; gap: 8px; font-size: 13px; color: var(--muted); }
.marker { height: 6px; border-radius: 3px; background: var(--border); }
.done { color: var(--ink); }
.done .marker { background: var(--good); }
.current { font-weight: 600; }
.cancelled { margin: 0; color: var(--bad); font-weight: 600; }
</style>
