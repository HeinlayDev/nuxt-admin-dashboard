<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

const props = defineProps<{ page: number, totalPages: number }>()
const emit = defineEmits<{ 'update:page': [page: number] }>()
const { t } = useI18n()

// Show at most 5 page numbers around the current page.
const pages = computed(() => {
  const start = Math.max(1, Math.min(props.page - 2, props.totalPages - 4))
  const end = Math.min(props.totalPages, start + 4)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

function go(target: number) {
  if (target >= 1 && target <= props.totalPages && target !== props.page) emit('update:page', target)
}
</script>

<template>
  <nav class="pager" :aria-label="t('common.pageOf', { page, total: totalPages })">
    <button class="btn" :disabled="page <= 1" @click="go(page - 1)">{{ t('common.previous') }}</button>
    <button
      v-for="n in pages"
      :key="n"
      class="btn num"
      :class="{ current: n === page }"
      :aria-current="n === page ? 'page' : undefined"
      @click="go(n)"
    >
      {{ n }}
    </button>
    <button class="btn" :disabled="page >= totalPages" @click="go(page + 1)">{{ t('common.next') }}</button>
  </nav>
</template>

<style scoped>
.pager { display: flex; flex-wrap: wrap; gap: 6px; }
.num { min-width: 36px; padding: 0 8px; }
.current { background: var(--accent); border-color: var(--accent); color: #fff; }
</style>
