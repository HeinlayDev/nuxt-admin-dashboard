import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import TablePagination from '~/components/TablePagination.vue'

describe('TablePagination', () => {
  it('shows at most five page numbers around the current page', () => {
    const wrapper = mount(TablePagination, { props: { page: 6, totalPages: 10 } })
    const numbers = wrapper.findAll('button.num').map(b => b.text())
    expect(numbers).toEqual(['4', '5', '6', '7', '8'])
  })

  it('disables Previous on the first page', () => {
    const wrapper = mount(TablePagination, { props: { page: 1, totalPages: 3 } })
    expect(wrapper.get('button').attributes('disabled')).toBeDefined()
  })

  it('asks the parent to change page', async () => {
    const wrapper = mount(TablePagination, { props: { page: 1, totalPages: 3 } })
    await wrapper.findAll('button').at(-1)!.trigger('click') // Next
    expect(wrapper.emitted('update:page')).toEqual([[2]])
  })
})
