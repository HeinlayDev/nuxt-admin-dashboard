// Shape of one product from https://dummyjson.com/products (only the fields we use).
export interface Product {
  id: number
  title: string
  description: string
  category: string
  price: number
  discountPercentage: number
  rating: number
  stock: number
  brand?: string // a few DummyJSON products have no brand
  sku: string
  thumbnail: string
}

export interface ProductListResponse {
  products: Product[]
  total: number
  skip: number
  limit: number
}

export type SortKey = 'title' | 'category' | 'price' | 'rating' | 'stock'
export type SortDir = 'asc' | 'desc'
export type StockStatus = 'in' | 'low' | 'out'
