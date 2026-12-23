import type { Product } from '~/types/product'

// Small hand-made list: easy to reason about in assertions.
export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 1,
    title: 'Test Product',
    description: 'A product for tests',
    category: 'laptops',
    price: 100,
    discountPercentage: 0,
    rating: 4,
    stock: 50,
    brand: 'Acme',
    sku: 'LAP-1',
    thumbnail: '',
    ...overrides,
  }
}

export const products: Product[] = [
  makeProduct({ id: 1, title: 'Banana Phone', category: 'smartphones', price: 300, rating: 4.5, stock: 20, brand: 'Fruity', sku: 'SMA-1' }),
  makeProduct({ id: 2, title: 'Apple Laptop', category: 'laptops', price: 1200, rating: 4.8, stock: 5, brand: 'Pome', sku: 'LAP-2' }),
  makeProduct({ id: 3, title: 'Cherry Perfume', category: 'fragrances', price: 50, rating: 3.9, stock: 0, brand: undefined, sku: 'FRA-3' }),
  makeProduct({ id: 4, title: 'Date Tablet', category: 'smartphones', price: 450, rating: 4.1, stock: 12, brand: 'Pome', sku: 'SMA-4' }),
]
