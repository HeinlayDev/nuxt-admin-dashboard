<script setup lang="ts">
// Horizontal bar chart made with plain HTML + CSS widths. No chart library needed.
import { computed } from 'vue'
import type { ChartItem } from '~/utils/products'

const props = defineProps<{ items: ChartItem[] }>()

const max = computed(() => Math.max(1, ...props.items.map(i => i.value)))
</script>

<template>
  <ul class="bars">
    <li v-for="item in items" :key="item.label" class="row">
      <span class="name">{{ item.label }}</span>
      <span class="track">
        <span class="fill" :style="{ width: `${(item.value / max) * 100}%` }" />
      </span>
      <span class="num">{{ item.value }}</span>
    </li>
  </ul>
</template>

<style scoped>
.bars { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.row { display: grid; grid-template-columns: minmax(0, 9em) minmax(0, 1fr) 2.5em; align-items: center; gap: 10px; }
.name { font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.track { height: 10px; border-radius: 5px; background: var(--bg); overflow: hidden; }
.fill { display: block; height: 100%; border-radius: 5px; background: var(--accent); }
.num { text-align: right; font-variant-numeric: tabular-nums; font-size: 13px; }
</style>
