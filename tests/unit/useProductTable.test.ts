import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { useProductTable } from '~/composables/useProductTable'
import { makeProduct, products } from '../fixtures'

describe('useProductTable', () => {
  it('starts sorted by title, ascending', () => {
    const table = useProductTable(ref(products))
    expect(table.rows.value.map(p => p.title)).toEqual([
      'Apple Laptop',
      'Banana Phone',
      'Cherry Perfume',
      'Date Tablet',
    ])
  })

  it('flips direction when the same column is clicked again', () => {
    const table = useProductTable(ref(products))
    table.toggleSort('price')
    expect(table.sortDir.value).toBe('asc')
    table.toggleSort('price')
    expect(table.sortDir.value).toBe('desc')
    expect(table.rows.value[0]!.price).toBe(1200)
  })

  it('filters by search and category', () => {
    const table = useProductTable(ref(products))
    table.category.value = 'smartphones'
    expect(table.totalCount.value).toBe(2)
    table.search.value = 'date'
    expect(table.rows.value.map(p => p.id)).toEqual([4])
    table.resetFilters()
    expect(table.totalCount.value).toBe(4)
  })

  it('pages through rows and goes back to page 1 after a new search', async () => {
    const many = Array.from({ length: 25 }, (_, i) => makeProduct({ id: i + 1, title: `Item ${String(i + 1).padStart(2, '0')}` }))
    const table = useProductTable(ref(many), 10)
    expect(table.totalPages.value).toBe(3)

    table.page.value = 3
    expect(table.rows.value).toHaveLength(5)

    table.search.value = 'item'
    await nextTick() // let the watcher run
    expect(table.page.value).toBe(1)
  })

  it('updates when the product list changes (for example after fetching)', () => {
    const list = ref([] as typeof products)
    const table = useProductTable(list)
    expect(table.totalCount.value).toBe(0)
    list.value = products
    expect(table.totalCount.value).toBe(4)
    expect(table.categories.value).toContain('laptops')
  })
})
