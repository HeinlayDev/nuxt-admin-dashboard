<script setup lang="ts">
import { useProductTable } from '~/composables/useProductTable'

const { t, categoryName } = useI18n()
useHead(() => ({ title: `${t('products.title')} · Admin` }))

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
      <h1>{{ t('products.title') }}</h1>
      <p class="muted">{{ t('products.count', { shown: table.totalCount.value, total: products.length }) }}</p>
    </header>

    <div class="card">
      <div class="toolbar">
        <input
          v-model="search"
          class="field search"
          type="search"
          :placeholder="t('products.searchPlaceholder')"
          :aria-label="t('products.searchLabel')"
        >
        <select v-model="category" class="field" :aria-label="t('products.categoryLabel')">
          <option value="">{{ t('products.allCategories') }}</option>
          <option v-for="c in table.categories.value" :key="c" :value="c">{{ categoryName(c) }}</option>
        </select>
        <select v-model.number="pageSize" class="field" :aria-label="t('products.rowsLabel')">
          <option v-for="n in [10, 20, 50]" :key="n" :value="n">{{ t('products.rows', { count: n }) }}</option>
        </select>
        <button v-if="search || category" class="btn" @click="table.resetFilters()">{{ t('common.clear') }}</button>
      </div>

      <div v-if="status === 'pending'" class="state-box">{{ t('common.loadingProducts') }}</div>
      <div v-else-if="error" class="state-box">
        <p>{{ t('common.couldNotLoad', { message: error.message }) }}</p>
        <button class="btn" @click="refresh()">{{ t('common.tryAgain') }}</button>
      </div>
      <template v-else>
        <ProductTable
          :rows="table.rows.value"
          :sort-key="table.sortKey.value"
          :sort-dir="table.sortDir.value"
          @sort="table.toggleSort"
        />
        <div class="footer">
          <span class="muted">{{ t('common.pageOf', { page, total: table.totalPages.value }) }}</span>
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
