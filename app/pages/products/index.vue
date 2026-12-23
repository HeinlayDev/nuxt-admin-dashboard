<script setup lang="ts">
import { useProductTable } from '~/composables/useProductTable'
import { formatCategory } from '~/utils/products'

useHead({ title: 'Products · Admin' })

const { data: products, status, error, refresh } = await useProducts()
const table = useProductTable(products)
// Destructure the refs so the template can use them directly (v-model needs refs).
const { search, category, pageSize, page } = table

// /products?category=laptops (from the Categories page) or ?q=... opens pre-filtered.
const route = useRoute()
if (typeof route.query.category === 'string') category.value = route.query.category
if (typeof route.query.q === 'string') search.value = route.query.q
</script>

<template>
  <div class="page">
    <header>
      <h1>Products</h1>
      <p class="muted">{{ table.totalCount.value }} of {{ products.length }} products</p>
    </header>

    <div class="card">
      <div class="toolbar">
        <input
          v-model="search"
          class="field search"
          type="search"
          placeholder="Search by name, brand or SKU"
          aria-label="Search products"
        >
        <select v-model="category" class="field" aria-label="Filter by category">
          <option value="">All categories</option>
          <option v-for="c in table.categories.value" :key="c" :value="c">{{ formatCategory(c) }}</option>
        </select>
        <select v-model.number="pageSize" class="field" aria-label="Rows per page">
          <option :value="10">10 rows</option>
          <option :value="20">20 rows</option>
          <option :value="50">50 rows</option>
        </select>
        <button v-if="search || category" class="btn" @click="table.resetFilters()">Clear</button>
      </div>

      <div v-if="status === 'pending'" class="state-box">Loading products…</div>
      <div v-else-if="error" class="state-box">
        <p>Could not load products: {{ error.message }}</p>
        <button class="btn" @click="refresh()">Try again</button>
      </div>
      <template v-else>
        <ProductTable
          :rows="table.rows.value"
          :sort-key="table.sortKey.value"
          :sort-dir="table.sortDir.value"
          @sort="table.toggleSort"
        />
        <div class="footer">
          <span class="muted">Page {{ page }} of {{ table.totalPages.value }}</span>
          <TablePagination v-model:page="page" :total-pages="table.totalPages.value" />
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.page { display: grid; gap: 20px; }
header p { margin: 4px 0 0; }
.toolbar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }
.search { flex: 1 1 260px; }
.footer { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 16px; }
</style>
