import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import ColumnChart from '~/components/ColumnChart.vue'
import OrderTimeline from '~/components/OrderTimeline.vue'
import StatusBadge from '~/components/StatusBadge.vue'
import { useI18n } from '~/composables/useI18n'

afterEach(() => useI18n().setLocale('en'))

describe('StatusBadge', () => {
  it('shows a readable label and a class for the colour', () => {
    const wrapper = mount(StatusBadge, { props: { status: 'processing' } })
    expect(wrapper.text()).toBe('Processing')
    expect(wrapper.classes()).toContain('processing')
  })
})

describe('Japanese labels', () => {
  it('shows the status and timeline in Japanese, and updates when the language changes', async () => {
    useI18n().setLocale('ja')
    const badge = mount(StatusBadge, { props: { status: 'delivered' } })
    expect(badge.text()).toBe('配達完了')
    const timeline = mount(OrderTimeline, { props: { status: 'cancelled' } })
    expect(timeline.text()).toContain('この注文はキャンセルされました。')
    useI18n().setLocale('en')
    await badge.vm.$nextTick()
    expect(badge.text()).toBe('Delivered')
  })
})

describe('OrderTimeline', () => {
  it('marks every step up to the current one as done', () => {
    const wrapper = mount(OrderTimeline, { props: { status: 'shipped' } })
    const steps = wrapper.findAll('li')
    expect(steps.map(s => s.classes().includes('done'))).toEqual([true, true, true, false])
    expect(steps[2]!.classes()).toContain('current')
  })

  it('shows a message instead of steps for a cancelled order', () => {
    const wrapper = mount(OrderTimeline, { props: { status: 'cancelled' } })
    expect(wrapper.find('li').exists()).toBe(false)
    expect(wrapper.text()).toContain('cancelled')
  })
})

describe('ColumnChart', () => {
  it('sizes each column against the biggest value', () => {
    const wrapper = mount(ColumnChart, {
      props: { items: [{ label: 'Jul', value: 50 }, { label: 'Aug', value: 100 }], format: (n: number) => `$${n}` },
    })
    const bars = wrapper.findAll('.bar')
    expect(bars[0]!.attributes('style')).toContain('height: 50%')
    expect(bars[1]!.attributes('style')).toContain('height: 100%')
    expect(wrapper.text()).toContain('$100')
  })
})
