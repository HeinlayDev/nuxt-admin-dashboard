// Orders and customers always come from the bundled sample data,
// because DummyJSON has no orders API. Swap these for real API calls later.
import type { Customer, Order } from '~/types/store'

export function useOrders() {
  return useAsyncData<Order[]>('orders', async () => {
    const data = await import('~/data/sample-orders.json')
    return data.default as Order[]
  }, { default: () => [] })
}

export function useCustomers() {
  return useAsyncData<Customer[]>('customers', async () => {
    const data = await import('~/data/sample-customers.json')
    return data.default as Customer[]
  }, { default: () => [] })
}
