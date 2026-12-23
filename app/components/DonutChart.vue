<script setup lang="ts">
// Donut chart drawn with SVG circles. Each segment is one circle whose
// stroke-dasharray shows only its share of the ring.
import { computed } from 'vue'

export interface DonutSegment {
  label: string
  value: number
  color: string // any CSS colour, e.g. 'var(--good)'
}

const props = defineProps<{ segments: DonutSegment[], centerLabel?: string }>()

const RADIUS = 40
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const total = computed(() => props.segments.reduce((sum, s) => sum + s.value, 0))

const arcs = computed(() => {
  let offset = 0
  return props.segments.map((s) => {
    const length = total.value ? (s.value / total.value) * CIRCUMFERENCE : 0
    const arc = { ...s, dash: `${length} ${CIRCUMFERENCE - length}`, offset: -offset }
    offset += length
    return arc
  })
})
</script>

<template>
  <div class="donut">
    <svg viewBox="0 0 100 100" role="img" :aria-label="segments.map(s => `${s.label}: ${s.value}`).join(', ')">
      <circle cx="50" cy="50" :r="RADIUS" class="ring" />
      <circle
        v-for="arc in arcs"
        :key="arc.label"
        cx="50"
        cy="50"
        :r="RADIUS"
        fill="none"
        stroke-width="14"
        :stroke="arc.color"
        :stroke-dasharray="arc.dash"
        :stroke-dashoffset="arc.offset"
        transform="rotate(-90 50 50)"
      />
      <text x="50" y="49" class="total">{{ total }}</text>
      <text x="50" y="62" class="caption">{{ centerLabel }}</text>
    </svg>
    <ul class="legend">
      <li v-for="s in segments" :key="s.label">
        <span class="dot" :style="{ background: s.color }" />
        {{ s.label }}
        <strong>{{ s.value }}</strong>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.donut { display: flex; flex-wrap: wrap; align-items: center; gap: 24px; }
svg { width: 160px; height: 160px; flex: none; }
.ring { fill: none; stroke: var(--bg); stroke-width: 14; }
.total { text-anchor: middle; font-size: 18px; font-weight: 700; fill: var(--ink); }
.caption { text-anchor: middle; font-size: 8px; fill: var(--muted); }
.legend { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; font-size: 14px; }
.legend li { display: flex; align-items: center; gap: 8px; }
.legend strong { margin-left: auto; padding-left: 16px; font-variant-numeric: tabular-nums; }
.dot { width: 10px; height: 10px; border-radius: 50%; }
</style>
