import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { useListTable } from '~/composables/useListTable'
import type { Order } from '~/types/store'
import { orderTotal } from '~/utils/orders'
import { orders } from '../store-fixtures'

function makeTable(pageSize = 10) {
  return useListTable<Order>(ref(orders), {
    searchIn: o => [o.number],
    sortValue: (o, key) => (key === 'total' ? orderTotal(o) : String(o[key as keyof Order])),
    filterBy: (o, status) => o.status === status,
    initialSort: { key: 'date', dir: 'desc' },
    pageSize,
  })
}

describe('useListTable', () => {
  it('starts with the initial sort', () => {
    expect(makeTable().rows.value.map(o => o.number)).toEqual(['#1004', '#1003', '#1002', '#1001'])
  })

  it('sorts numbers by value, not as text', () => {
    const table = makeTable()
    table.toggleSort('total')
    expect(table.rows.value.map(o => orderTotal(o))).toEqual([30, 30, 50, 100])
  })

  it('filters by status and searches', () => {
    const table = makeTable()
    table.filter.value = 'delivered'
    expect(table.rows.value.map(o => o.number)).toEqual(['#1001'])
    table.filter.value = ''
    table.search.value = '1002'
    expect(table.totalCount.value).toBe(1)
  })

  it('pages and resets to page 1 when the filter changes', async () => {
    const table = makeTable(2)
    expect(table.totalPages.value).toBe(2)
    table.page.value = 2
    expect(table.rows.value).toHaveLength(2)
    table.filter.value = 'pending'
    await nextTick()
    expect(table.page.value).toBe(1)
  })
})
