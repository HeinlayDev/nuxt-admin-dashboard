import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import StatCard from '~/components/StatCard.vue'

describe('StatCard', () => {
  it('shows the label, value and hint', () => {
    const wrapper = mount(StatCard, { props: { label: 'Products', value: 194, hint: 'from the API' } })
    expect(wrapper.text()).toContain('Products')
    expect(wrapper.text()).toContain('194')
    expect(wrapper.text()).toContain('from the API')
  })

  it('leaves out the hint when none is given', () => {
    const wrapper = mount(StatCard, { props: { label: 'Products', value: 1 } })
    expect(wrapper.find('.hint').exists()).toBe(false)
  })
})
