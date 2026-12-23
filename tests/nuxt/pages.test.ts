// Page tests: each page is mounted inside a real Nuxt app with sample data.
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import AnalyticsPage from '~/pages/analytics.vue'
import CategoriesPage from '~/pages/categories.vue'
import CustomerPage from '~/pages/customers/[id].vue'
import CustomersPage from '~/pages/customers/index.vue'
import OrderPage from '~/pages/orders/[id].vue'
import OrdersPage from '~/pages/orders/index.vue'
import SearchPage from '~/pages/search.vue'
import SettingsPage from '~/pages/settings.vue'

describe('Orders page', () => {
  it('lists 10 orders per page with status badges', async () => {
    const page = await mountSuspended(OrdersPage, { route: '/orders' })
    expect(page.find('h1').text()).toBe('Orders')
    expect(page.findAll('tbody tr')).toHaveLength(10)
    expect(page.findAll('tbody .badge')).toHaveLength(10)
  })

  it('filters by status when a tab is clicked', async () => {
    const page = await mountSuspended(OrdersPage, { route: '/orders' })
    const cancelledTab = page.findAll('[role="tab"]').find(t => t.text().startsWith('Cancelled'))!
    await cancelledTab.trigger('click')
    const badges = page.findAll('tbody .badge').map(b => b.text())
    expect(badges.length).toBeGreaterThan(0)
    expect(new Set(badges)).toEqual(new Set(['Cancelled']))
  })

  it('opens on the tab named in the address', async () => {
    const page = await mountSuspended(OrdersPage, { route: '/orders?status=pending' })
    expect(page.find('[aria-selected="true"]').text()).toContain('Pending')
  })
})

describe('Order detail page', () => {
  it('shows the items, the total and the customer', async () => {
    const page = await mountSuspended(OrderPage, { route: '/orders/1' })
    expect(page.find('h1').text()).toBe('Order #1001')
    expect(page.findAll('.items tbody tr').length).toBeGreaterThan(0)
    expect(page.text()).toContain('Total')
    expect(page.find('.customer .name').exists()).toBe(true)
  })

  it('says so when the order does not exist', async () => {
    const page = await mountSuspended(OrderPage, { route: '/orders/9999' })
    expect(page.text()).toContain('Order not found.')
  })
})

describe('Customers pages', () => {
  it('lists customers with how much they spent', async () => {
    const page = await mountSuspended(CustomersPage, { route: '/customers' })
    expect(page.findAll('tbody tr')).toHaveLength(10)
    expect(page.find('tbody').text()).toMatch(/\$[\d,]+\.\d{2}/)
  })

  it('searches by name', async () => {
    const page = await mountSuspended(CustomersPage, { route: '/customers' })
    await page.find('input[type="search"]').setValue('yuki')
    expect(page.findAll('tbody tr')).toHaveLength(1)
    expect(page.find('tbody').text()).toContain('Yuki Tanaka')
  })

  it('shows one customer with their order history', async () => {
    const page = await mountSuspended(CustomerPage, { route: '/customers/1' })
    expect(page.find('h1').text()).toBe('Aung Min')
    expect(page.findAll('.stat')).toHaveLength(4)
  })
})

describe('Categories page', () => {
  it('shows one row per category, linked to the filtered product list', async () => {
    const page = await mountSuspended(CategoriesPage, { route: '/categories' })
    const rows = page.findAll('tbody tr')
    expect(rows).toHaveLength(7)
    expect(rows[0]!.find('a').attributes('href')).toContain('/products?category=')
  })
})

describe('Analytics page', () => {
  it('shows the stat cards and one column per month', async () => {
    const page = await mountSuspended(AnalyticsPage, { route: '/analytics' })
    expect(page.findAll('.stat')).toHaveLength(4)
    expect(page.findAll('.columns .col')).toHaveLength(6) // July to December
  })
})

describe('Search page', () => {
  it('finds customers, orders and products', async () => {
    const page = await mountSuspended(SearchPage, { route: '/search?q=aung' })
    expect(page.text()).toContain('Aung Min')
    expect(page.text()).toMatch(/\d+ results for/)
  })
})

describe('Settings page', () => {
  it('refuses an invalid email', async () => {
    const page = await mountSuspended(SettingsPage, { route: '/settings' })
    await page.find('#profile-email').setValue('not-an-email')
    await page.find('form').trigger('submit')
    expect(page.find('[role="alert"]').text()).toContain('valid email')
  })

  it('saves a valid profile', async () => {
    const page = await mountSuspended(SettingsPage, { route: '/settings' })
    await page.find('#profile-name').setValue('Hein Thant')
    await page.find('#profile-email').setValue('hein@example.com')
    await page.find('form').trigger('submit')
    expect(page.find('[role="status"]').text()).toBe('Saved')
  })
})
