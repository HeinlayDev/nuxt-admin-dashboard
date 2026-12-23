import { describe, expect, it } from 'vitest'
import {
  averageOrderValue,
  countByOrderStatus,
  formatDate,
  initials,
  itemCount,
  orderSubtotal,
  orderTotal,
  revenueByMonth,
  topProductsByRevenue,
  totalRevenue,
  withCustomerStats,
} from '~/utils/orders'
import { customers, orders } from '../store-fixtures'

describe('order totals', () => {
  it('adds item prices, quantities and shipping', () => {
    expect(orderSubtotal(orders[0]!)).toBe(25)
    expect(orderTotal(orders[0]!)).toBe(30)
    expect(itemCount(orders[0]!)).toBe(3)
  })

  it('leaves cancelled orders out of revenue', () => {
    expect(totalRevenue(orders)).toBe(160) // 30 + 100 + 30
  })

  it('averages only the paid orders', () => {
    expect(averageOrderValue(orders)).toBeCloseTo(160 / 3, 2)
    expect(averageOrderValue([])).toBe(0)
  })
})

describe('order charts', () => {
  it('counts orders in every status, including empty ones', () => {
    expect(countByOrderStatus(orders)).toEqual({ pending: 1, processing: 0, shipped: 1, delivered: 1, cancelled: 1 })
  })

  it('groups revenue by month, oldest first', () => {
    expect(revenueByMonth(orders)).toEqual([
      { label: 'Jul', value: 130 },
      { label: 'Aug', value: 30 },
    ])
  })

  it('ranks products by money earned', () => {
    expect(topProductsByRevenue(orders, 2)).toEqual([
      { label: 'Laptop', value: 100 },
      { label: 'Phone', value: 50 },
    ])
  })
})

describe('withCustomerStats', () => {
  const stats = withCustomerStats(customers, orders)

  it('adds order count, money spent and last order date', () => {
    expect(stats[0]).toMatchObject({ name: 'Aung Min', orderCount: 3, totalSpent: 60, lastOrder: '2026-08-30' })
  })

  it('handles customers with no orders', () => {
    expect(stats[2]).toMatchObject({ orderCount: 0, totalSpent: 0, lastOrder: null })
  })
})

describe('formatting', () => {
  it('makes initials from a name', () => {
    expect(initials('Yuki Tanaka')).toBe('YT')
    expect(initials('Madonna')).toBe('M')
  })

  it('formats a date without shifting the day', () => {
    expect(formatDate('2026-12-05')).toBe('Dec 5, 2026')
  })
})
