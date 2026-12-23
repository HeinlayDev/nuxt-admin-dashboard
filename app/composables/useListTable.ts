// Generic table state for any list: search, an optional filter, sorting and paging.
// useProductTable is the product-specific version; new pages use this one.
import { computed, ref, watch, type Ref } from 'vue'
import type { SortDir } from '~/types/product'
import { paginate } from '~/utils/products'

export interface ListTableOptions<T> {
  // Text fields that the search box looks in.
  searchIn: (row: T) => string[]
  // Value used for sorting each sort key.
  sortValue: (row: T, key: string) => string | number
  initialSort: { key: string, dir: SortDir }
  // Optional extra filter, e.g. order status. '' means no filter.
  filterBy?: (row: T, filter: string) => boolean
  pageSize?: number
}

export function useListTable<T>(rows: Ref<T[]>, options: ListTableOptions<T>) {
  const search = ref('')
  const filter = ref('')
  const sortKey = ref(options.initialSort.key)
  const sortDir = ref<SortDir>(options.initialSort.dir)
  const page = ref(1)
  const pageSize = ref(options.pageSize ?? 10)

  const filtered = computed(() => {
    const query = search.value.trim().toLowerCase()
    return rows.value.filter((row) => {
      if (filter.value && options.filterBy && !options.filterBy(row, filter.value)) return false
      if (!query) return true
      return options.searchIn(row).some(text => text.toLowerCase().includes(query))
    })
  })

  const sorted = computed(() => {
    const sign = sortDir.value === 'asc' ? 1 : -1
    return [...filtered.value].sort((a, b) => {
      const x = options.sortValue(a, sortKey.value)
      const y = options.sortValue(b, sortKey.value)
      if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign
      return String(x).localeCompare(String(y)) * sign
    })
  })

  const current = computed(() => paginate(sorted.value, page.value, pageSize.value))

  watch([search, filter, pageSize], () => {
    page.value = 1
  })

  function toggleSort(key: string) {
    if (sortKey.value === key) {
      sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortKey.value = key
      sortDir.value = 'asc'
    }
  }

  return {
    search,
    filter,
    sortKey,
    sortDir,
    page,
    pageSize,
    totalCount: computed(() => filtered.value.length),
    rows: computed(() => current.value.items),
    totalPages: computed(() => current.value.totalPages),
    toggleSort,
  }
}
