// Pure functions: no Vue, no fetching. Easy to unit test and easy to explain.
import type { Product, SortDir, SortKey, StockStatus } from '~/types/product'

export const LOW_STOCK_LIMIT = 10

export interface ProductFilters {
  search: string
  category: string // '' means all categories
}

export function filterProducts(products: Product[], { search, category }: ProductFilters): Product[] {
  const query = search.trim().toLowerCase()
  return products.filter((p) => {
    if (category && p.category !== category) return false
    if (!query) return true
    return [p.title, p.brand ?? '', p.sku].some(text => text.toLowerCase().includes(query))
  })
}

export function sortProducts(products: Product[], key: SortKey, dir: SortDir): Product[] {
  const sign = dir === 'asc' ? 1 : -1
  // Copy first: Array.prototype.sort changes the array it is called on.
  return [...products].sort((a, b) => {
    const x = a[key]
    const y = b[key]
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign
    return String(x).localeCompare(String(y)) * sign
  })
}

export interface Page<T> {
  items: T[]
  page: number
  totalPages: number
}

export function paginate<T>(items: T[], page: number, pageSize: number): Page<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  return { items: items.slice(start, start + pageSize), page: safePage, totalPages }
}

export function getStockStatus(stock: number): StockStatus {
  if (stock <= 0) return 'out'
  if (stock < LOW_STOCK_LIMIT) return 'low'
  return 'in'
}

export interface Summary {
  totalProducts: number
  inventoryValue: number
  averageRating: number
  lowStock: number // low or out of stock
}

export function summarize(products: Product[]): Summary {
  const totalProducts = products.length
  const inventoryValue = products.reduce((sum, p) => sum + p.price * p.stock, 0)
  const averageRating = totalProducts
    ? products.reduce((sum, p) => sum + p.rating, 0) / totalProducts
    : 0
  const lowStock = products.filter(p => getStockStatus(p.stock) !== 'in').length
  return { totalProducts, inventoryValue, averageRating, lowStock }
}

export interface ChartItem {
  label: string
  value: number
}

// nameOf turns a slug into a display name (pass a translated one for other languages).
export function countByCategory(products: Product[], nameOf: (slug: string) => string = formatCategory): ChartItem[] {
  const counts = new Map<string, number>()
  for (const p of products) counts.set(p.category, (counts.get(p.category) ?? 0) + 1)
  return [...counts]
    .map(([category, value]) => ({ label: nameOf(category), value }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
}

export function countByStockStatus(products: Product[]): Record<StockStatus, number> {
  const result: Record<StockStatus, number> = { in: 0, low: 0, out: 0 }
  for (const p of products) result[getStockStatus(p.stock)]++
  return result
}

export function getCategories(products: Product[]): string[] {
  return [...new Set(products.map(p => p.category))].sort()
}

// 'home-decoration' -> 'Home Decoration'
export function formatCategory(slug: string): string {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
export function formatPrice(value: number): string {
  return usd.format(value)
}

export interface CategoryStats {
  id: string // the category slug, e.g. 'home-decoration'
  name: string
  productCount: number
  stockUnits: number
  inventoryValue: number
  averageRating: number
  lowStock: number
}

export function categoryStats(products: Product[], nameOf: (slug: string) => string = formatCategory): CategoryStats[] {
  return getCategories(products).map((slug) => {
    const inCategory = products.filter(p => p.category === slug)
    const s = summarize(inCategory)
    return {
      id: slug,
      name: nameOf(slug),
      productCount: s.totalProducts,
      stockUnits: inCategory.reduce((sum, p) => sum + p.stock, 0),
      inventoryValue: s.inventoryValue,
      averageRating: s.averageRating,
      lowStock: s.lowStock,
    }
  })
}
