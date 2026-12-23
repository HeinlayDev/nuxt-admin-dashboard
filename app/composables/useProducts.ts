// Data access. Pages call these and never talk to the API directly,
// so swapping DummyJSON for a real backend only touches this file.
import type { Product, ProductListResponse } from '~/types/product'

const FIELDS = 'id,title,description,category,price,discountPercentage,rating,stock,brand,sku,thumbnail'

async function loadSampleProducts(): Promise<Product[]> {
  // Dynamic import: the sample JSON is only downloaded in mock mode.
  const sample = await import('~/data/sample-products.json')
  return sample.default as Product[]
}

export function useProducts() {
  const config = useRuntimeConfig()

  return useAsyncData<Product[]>('products', async () => {
    if (config.public.useMockData) return loadSampleProducts()
    // limit=0 asks DummyJSON for every product (about 200), so the table
    // can search, sort and page on the client without extra requests.
    const res = await $fetch<ProductListResponse>('/products', {
      baseURL: config.public.apiBase,
      query: { limit: 0, select: FIELDS },
    })
    return res.products
  }, { default: () => [] })
}

export function useProduct(id: number) {
  const config = useRuntimeConfig()

  return useAsyncData<Product>(`product-${id}`, async () => {
    if (config.public.useMockData) {
      const product = (await loadSampleProducts()).find(p => p.id === id)
      if (!product) throw createError({ statusCode: 404, statusMessage: 'Product not found' })
      return product
    }
    return $fetch<Product>(`/products/${id}`, { baseURL: config.public.apiBase })
  })
}
