<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  hint?: string
  tone?: 'default' | 'warn'
}>()
</script>

<template>
  <div class="card stat" :class="tone">
    <span class="label muted">{{ label }}</span>
    <strong class="value">{{ value }}</strong>
    <span v-if="hint" class="hint muted">{{ hint }}</span>
  </div>
</template>

<style scoped>
.stat { display: grid; gap: 6px; }
.label { font-size: 13px; }
.value { font-size: 28px; line-height: 1.1; font-variant-numeric: tabular-nums; }
.hint { font-size: 13px; }
.warn .value { color: var(--warn); }
</style>
