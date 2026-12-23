import { describe, expect, it } from 'vitest'
import {
  countByCategory,
  countByStockStatus,
  filterProducts,
  formatCategory,
  getCategories,
  getStockStatus,
  paginate,
  sortProducts,
  summarize,
} from '~/utils/products'
import { products } from '../fixtures'

describe('filterProducts', () => {
  it('returns everything when there is no search or category', () => {
    expect(filterProducts(products, { search: '', category: '' })).toHaveLength(4)
  })

  it('searches title, brand and SKU without caring about case', () => {
    expect(filterProducts(products, { search: 'PHONE', category: '' }).map(p => p.id)).toEqual([1])
    expect(filterProducts(products, { search: 'pome', category: '' }).map(p => p.id)).toEqual([2, 4])
    expect(filterProducts(products, { search: 'fra-3', category: '' }).map(p => p.id)).toEqual([3])
  })

  it('combines search with a category', () => {
    const result = filterProducts(products, { search: 'pome', category: 'smartphones' })
    expect(result.map(p => p.id)).toEqual([4])
  })

  it('handles products with no brand', () => {
    expect(() => filterProducts(products, { search: 'x', category: '' })).not.toThrow()
  })
})

describe('sortProducts', () => {
  it('sorts numbers ascending and descending', () => {
    expect(sortProducts(products, 'price', 'asc').map(p => p.price)).toEqual([50, 300, 450, 1200])
    expect(sortProducts(products, 'price', 'desc').map(p => p.price)).toEqual([1200, 450, 300, 50])
  })

  it('sorts text alphabetically', () => {
    expect(sortProducts(products, 'title', 'asc')[0]!.title).toBe('Apple Laptop')
  })

  it('does not change the original array', () => {
    const before = products.map(p => p.id)
    sortProducts(products, 'price', 'desc')
    expect(products.map(p => p.id)).toEqual(before)
  })
})

describe('paginate', () => {
  const items = Array.from({ length: 23 }, (_, i) => i + 1)

  it('returns the right slice and page count', () => {
    const result = paginate(items, 3, 10)
    expect(result.items).toEqual([21, 22, 23])
    expect(result.totalPages).toBe(3)
  })

  it('keeps the page inside the valid range', () => {
    expect(paginate(items, 99, 10).page).toBe(3)
    expect(paginate(items, 0, 10).page).toBe(1)
  })

  it('has one empty page when there are no items', () => {
    expect(paginate([], 1, 10)).toEqual({ items: [], page: 1, totalPages: 1 })
  })
})

describe('stock helpers', () => {
  it('labels stock levels', () => {
    expect(getStockStatus(0)).toBe('out')
    expect(getStockStatus(9)).toBe('low')
    expect(getStockStatus(10)).toBe('in')
  })

  it('counts products per stock status', () => {
    expect(countByStockStatus(products)).toEqual({ in: 2, low: 1, out: 1 })
  })
})

describe('summarize', () => {
  it('calculates the dashboard numbers', () => {
    const s = summarize(products)
    expect(s.totalProducts).toBe(4)
    // 300*20 + 1200*5 + 50*0 + 450*12
    expect(s.inventoryValue).toBe(17400)
    expect(s.averageRating).toBeCloseTo((4.5 + 4.8 + 3.9 + 4.1) / 4)
    expect(s.lowStock).toBe(2)
  })

  it('returns zeros for an empty list', () => {
    expect(summarize([])).toEqual({ totalProducts: 0, inventoryValue: 0, averageRating: 0, lowStock: 0 })
  })
})

describe('category helpers', () => {
  it('counts products per category, biggest first', () => {
    expect(countByCategory(products)).toEqual([
      { label: 'Smartphones', value: 2 },
      { label: 'Fragrances', value: 1 },
      { label: 'Laptops', value: 1 },
    ])
  })

  it('lists unique categories in order', () => {
    expect(getCategories(products)).toEqual(['fragrances', 'laptops', 'smartphones'])
  })

  it('turns a slug into a readable name', () => {
    expect(formatCategory('home-decoration')).toBe('Home Decoration')
  })
})

describe('categoryStats', () => {
  it('sums stock and value for each category', async () => {
    const { categoryStats } = await import('~/utils/products')
    const phones = categoryStats(products).find(c => c.id === 'smartphones')!
    expect(phones).toMatchObject({
      name: 'Smartphones',
      productCount: 2,
      stockUnits: 32, // 20 + 12
      inventoryValue: 300 * 20 + 450 * 12,
      lowStock: 0,
    })
  })
})
