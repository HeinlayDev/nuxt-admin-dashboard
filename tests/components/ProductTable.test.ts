import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import ProductTable from '~/components/ProductTable.vue'
import StockBadge from '~/components/StockBadge.vue'
import { products } from '../fixtures'

// In the real app Nuxt provides <NuxtLink>. In tests we swap it for a plain <a>.
const NuxtLink = defineComponent({
  props: { to: { type: String, required: true } },
  setup(props, { slots }) {
    return () => h('a', { href: props.to }, slots.default?.())
  },
})

function mountTable(props = {}) {
  return mount(ProductTable, {
    props: { rows: products, sortKey: 'title', sortDir: 'asc', ...props },
    global: { components: { StockBadge }, stubs: { NuxtLink } },
  })
}

describe('ProductTable', () => {
  it('renders one row per product with a link to its detail page', () => {
    const wrapper = mountTable()
    const rows = wrapper.findAll('tbody tr')
    expect(rows).toHaveLength(4)
    expect(rows[0]!.find('a').attributes('href')).toBe('/products/1')
    expect(rows[0]!.text()).toContain('$300.00')
  })

  it('shows "No brand" when a product has no brand', () => {
    expect(mountTable().text()).toContain('No brand')
  })

  it('marks the sorted column for screen readers', () => {
    const wrapper = mountTable({ sortKey: 'price', sortDir: 'desc' })
    const priceHeader = wrapper.findAll('th')[2]!
    expect(priceHeader.attributes('aria-sort')).toBe('descending')
    expect(wrapper.findAll('th')[0]!.attributes('aria-sort')).toBe('none')
  })

  it('emits the column key when a header is clicked', async () => {
    const wrapper = mountTable()
    await wrapper.findAll('th button')[3]!.trigger('click')
    expect(wrapper.emitted('sort')).toEqual([['rating']])
  })

  it('shows an empty message when there are no rows', () => {
    expect(mountTable({ rows: [] }).text()).toContain('No products match your search.')
  })
})
