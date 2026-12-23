// Pure helpers for orders and customers (no Vue, easy to test).
import type { Customer, Order, OrderStatus } from '~/types/store'
import type { ChartItem } from '~/utils/products'

export const ORDER_STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export function orderSubtotal(order: Order): number {
  return order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
}

export function orderTotal(order: Order): number {
  return round2(orderSubtotal(order) + order.shipping)
}

export function itemCount(order: Order): number {
  return order.items.reduce((sum, item) => sum + item.quantity, 0)
}

// Cancelled orders bring in no money.
export function isPaid(order: Order): boolean {
  return order.status !== 'cancelled'
}

export function totalRevenue(orders: Order[]): number {
  return round2(orders.filter(isPaid).reduce((sum, o) => sum + orderTotal(o), 0))
}

export function averageOrderValue(orders: Order[]): number {
  const paid = orders.filter(isPaid)
  return paid.length ? round2(totalRevenue(paid) / paid.length) : 0
}

export function countByOrderStatus(orders: Order[]): Record<OrderStatus, number> {
  const result = { pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 }
  for (const o of orders) result[o.status]++
  return result
}

// Revenue per month, oldest first: [{ label: 'Jul', value: 1234.5 }, ...]
export function revenueByMonth(orders: Order[]): ChartItem[] {
  const totals = new Map<string, number>()
  for (const o of orders.filter(isPaid)) {
    const month = o.date.slice(0, 7) // 'YYYY-MM'
    totals.set(month, (totals.get(month) ?? 0) + orderTotal(o))
  }
  return [...totals]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, value]) => ({ label: monthLabel(month), value: round2(value) }))
}

export function topProductsByRevenue(orders: Order[], limit = 5): ChartItem[] {
  const totals = new Map<string, number>()
  for (const o of orders.filter(isPaid)) {
    for (const item of o.items) {
      totals.set(item.title, (totals.get(item.title) ?? 0) + item.price * item.quantity)
    }
  }
  return [...totals]
    .map(([label, value]) => ({ label, value: round2(value) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
}

export interface CustomerWithStats extends Customer {
  orderCount: number
  totalSpent: number
  lastOrder: string | null
}

export function withCustomerStats(customers: Customer[], orders: Order[]): CustomerWithStats[] {
  return customers.map((c) => {
    const mine = orders.filter(o => o.customerId === c.id)
    const dates = mine.map(o => o.date).sort()
    return {
      ...c,
      orderCount: mine.length,
      totalSpent: totalRevenue(mine),
      lastOrder: dates.at(-1) ?? null,
    }
  })
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join('')
}

// '2026-12-05' -> 'Dec 5, 2026'. Parsed as UTC so the day never shifts with the time zone.
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(`${isoDate}T00:00:00Z`))
}

const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })
function monthLabel(yearMonth: string): string {
  return monthFormat.format(new Date(`${yearMonth}-01T00:00:00Z`))
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}
