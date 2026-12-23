import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import DataTable from '~/components/DataTable.vue'

const rows = [
  { id: 1, name: 'Alpha', total: 10 },
  { id: 2, name: 'Beta', total: 20 },
]
const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'total', label: 'Total', numeric: true },
]

describe('DataTable', () => {
  it('shows a cell per column, using plain values by default', () => {
    const wrapper = mount(DataTable, { props: { rows, columns } })
    expect(wrapper.findAll('tbody tr')).toHaveLength(2)
    expect(wrapper.find('tbody tr').text()).toContain('Alpha')
    expect(wrapper.findAll('tbody td')[1]!.classes()).toContain('num')
  })

  it('lets a slot draw a cell', () => {
    const wrapper = mount(DataTable, {
      props: { rows, columns },
      slots: { 'cell-total': ({ row }: { row: { total: number } }) => h('b', `$${row.total}`) },
    })
    expect(wrapper.find('tbody b').text()).toBe('$10')
  })

  it('only makes sortable columns clickable, and emits their key', async () => {
    const wrapper = mount(DataTable, { props: { rows, columns, sortKey: 'name', sortDir: 'asc' } })
    const buttons = wrapper.findAll('th button')
    expect(buttons).toHaveLength(1)
    expect(wrapper.find('th').attributes('aria-sort')).toBe('ascending')
    await buttons[0]!.trigger('click')
    expect(wrapper.emitted('sort')).toEqual([['name']])
  })

  it('shows the empty text when there are no rows', () => {
    const wrapper = mount(DataTable, { props: { rows: [], columns, emptyText: 'No orders.' } })
    expect(wrapper.text()).toContain('No orders.')
  })
})
