// Orders and customers. DummyJSON has no orders API, so these come from sample data.
export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'

export interface OrderItem {
  productId: number
  title: string
  price: number
  quantity: number
}

export interface Order {
  id: number
  number: string // e.g. '#1001'
  customerId: number
  date: string // 'YYYY-MM-DD'
  status: OrderStatus
  paymentMethod: string
  shipping: number
  items: OrderItem[]
}

export interface Customer {
  id: number
  name: string
  email: string
  phone: string
  city: string
  country: string
  joined: string // 'YYYY-MM-DD'
}
