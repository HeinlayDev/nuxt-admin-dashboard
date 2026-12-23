import type { Customer, Order } from '~/types/store'

export const customers: Customer[] = [
  { id: 1, name: 'Aung Min', email: 'aung@example.com', phone: '1', city: 'Yangon', country: 'Myanmar', joined: '2025-02-01' },
  { id: 2, name: 'Yuki Tanaka', email: 'yuki@example.com', phone: '2', city: 'Tokyo', country: 'Japan', joined: '2025-03-01' },
  { id: 3, name: 'No Orders', email: 'none@example.com', phone: '3', city: 'Bangkok', country: 'Thailand', joined: '2025-04-01' },
]

export const orders: Order[] = [
  // 2 x 10 + 1 x 5 + 5 shipping = 30
  { id: 1, number: '#1001', customerId: 1, date: '2026-07-03', status: 'delivered', paymentMethod: 'Card', shipping: 5, items: [
    { productId: 1, title: 'Phone', price: 10, quantity: 2 },
    { productId: 2, title: 'Case', price: 5, quantity: 1 },
  ] },
  // 1 x 100 = 100
  { id: 2, number: '#1002', customerId: 2, date: '2026-07-20', status: 'shipped', paymentMethod: 'PayPal', shipping: 0, items: [
    { productId: 3, title: 'Laptop', price: 100, quantity: 1 },
  ] },
  // cancelled: 50, should not count as revenue
  { id: 3, number: '#1003', customerId: 1, date: '2026-08-11', status: 'cancelled', paymentMethod: 'Card', shipping: 0, items: [
    { productId: 3, title: 'Laptop', price: 50, quantity: 1 },
  ] },
  // 3 x 10 = 30
  { id: 4, number: '#1004', customerId: 1, date: '2026-08-30', status: 'pending', paymentMethod: 'Card', shipping: 0, items: [
    { productId: 1, title: 'Phone', price: 10, quantity: 3 },
  ] },
]
