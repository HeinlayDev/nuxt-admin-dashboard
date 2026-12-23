// Table state (search, filter, sort, page) kept apart from the page component.
// Only uses plain Vue, so it can be tested without starting Nuxt.
import { computed, ref, watch, type Ref } from 'vue'
import type { Product, SortDir, SortKey } from '~/types/product'
import { filterProducts, getCategories, paginate, sortProducts } from '~/utils/products'

export function useProductTable(products: Ref<Product[]>, initialPageSize = 10) {
  const search = ref('')
  const category = ref('')
  const sortKey = ref<SortKey>('title')
  const sortDir = ref<SortDir>('asc')
  const page = ref(1)
  const pageSize = ref(initialPageSize)

  const categories = computed(() => getCategories(products.value))

  const filtered = computed(() =>
    filterProducts(products.value, { search: search.value, category: category.value }),
  )
  const sorted = computed(() => sortProducts(filtered.value, sortKey.value, sortDir.value))
  const current = computed(() => paginate(sorted.value, page.value, pageSize.value))

  // A new search or filter should start again from page 1.
  watch([search, category, pageSize], () => {
    page.value = 1
  })

  // Click the same column: flip direction. Click a new column: start ascending.
  function toggleSort(key: SortKey) {
    if (sortKey.value === key) {
      sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortKey.value = key
      sortDir.value = 'asc'
    }
  }

  function resetFilters() {
    search.value = ''
    category.value = ''
  }

  return {
    search,
    category,
    sortKey,
    sortDir,
    page,
    pageSize,
    categories,
    totalCount: computed(() => filtered.value.length),
    rows: computed(() => current.value.items),
    totalPages: computed(() => current.value.totalPages),
    toggleSort,
    resetFilters,
  }
}
