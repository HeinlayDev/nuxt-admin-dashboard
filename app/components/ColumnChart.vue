<script setup lang="ts">
// Vertical column chart in HTML + CSS (heights in %). Good for values over time.
import { computed } from 'vue'
import type { ChartItem } from '~/utils/products'

const props = defineProps<{
  items: ChartItem[]
  format?: (value: number) => string
}>()

const max = computed(() => Math.max(1, ...props.items.map(i => i.value)))
const show = (value: number) => (props.format ? props.format(value) : String(value))
</script>

<template>
  <div class="columns" role="img" :aria-label="items.map(i => `${i.label}: ${show(i.value)}`).join(', ')">
    <div v-for="item in items" :key="item.label" class="col">
      <span class="value">{{ show(item.value) }}</span>
      <span class="bar-area">
        <span class="bar" :style="{ height: `${(item.value / max) * 100}%` }" />
      </span>
      <span class="label">{{ item.label }}</span>
    </div>
  </div>
</template>

<style scoped>
.columns { display: grid; grid-auto-columns: minmax(0, 1fr); grid-auto-flow: column; gap: 10px; height: 230px; }
.col { display: grid; grid-template-rows: auto 1fr auto; gap: 6px; text-align: center; }
.value { font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bar-area { display: flex; align-items: flex-end; background: var(--bg); border-radius: 6px; overflow: hidden; }
.bar { width: 100%; background: var(--accent); border-radius: 6px 6px 0 0; min-height: 2px; }
.label { font-size: 13px; }
</style>
