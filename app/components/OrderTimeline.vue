<script setup lang="ts">
// Shows how far an order has got: Placed → Processing → Shipped → Delivered.
import { computed } from 'vue'
import type { OrderStatus } from '~/types/store'

const props = defineProps<{ status: OrderStatus }>()

const STEPS: { key: OrderStatus, label: string }[] = [
  { key: 'pending', label: 'Placed' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
]

const reached = computed(() => STEPS.findIndex(s => s.key === props.status))
</script>

<template>
  <p v-if="status === 'cancelled'" class="cancelled">This order was cancelled.</p>
  <ol v-else class="timeline">
    <li v-for="(step, i) in STEPS" :key="step.key" :class="{ done: i <= reached, current: i === reached }">
      <span class="marker" aria-hidden="true" />
      {{ step.label }}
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
