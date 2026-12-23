# Nuxt Admin Dashboard

A small admin dashboard built with **Nuxt 4, Vue 3 and TypeScript**, using the free
[DummyJSON](https://dummyjson.com/docs/products) products API (no API key needed).

- **Dashboard**: stat cards (products, inventory value, average rating, low stock),
  a products-by-category bar chart, a stock-status donut chart and a top-rated list.
- **Products**: table with search (name, brand, SKU), category filter, sortable columns,
  rows-per-page and pagination.
- **Product detail**: price, discount, rating, stock and SKU for one product.
- Responsive layout with a sidebar (collapses into a menu on phones) and automatic dark mode.
- Unit tests for the logic, the table composable and the components.

Charts are plain HTML/CSS and SVG, with no chart library, so every line can be explained.

## Getting started

```bash
pnpm install
pnpm dev            # http://localhost:3000, data from dummyjson.com
```

Offline, or if the API is down, use the bundled sample data:

```bash
NUXT_PUBLIC_USE_MOCK_DATA=true pnpm dev
```

| Script | What it does |
| --- | --- |
| `pnpm dev` | Dev server with hot reload |
| `pnpm build` / `pnpm preview` | Production build and local preview |
| `pnpm generate` | Static site in `.output/public` |
| `pnpm test` | Run all unit tests once (`pnpm test:watch` to keep watching) |
| `pnpm typecheck` | TypeScript check with vue-tsc |
| `pnpm build:demo` | Offline static demo (sample data, hash URLs, relative paths) |

## Project structure

```
app/
  assets/css/main.css        design tokens (colours, radius) + base styles
  components/                StatCard, BarChart, DonutChart, ProductTable,
                             TablePagination, StockBadge, AppSidebar
  composables/
    useProducts.ts           data access: API or sample data (only file that fetches)
    useProductTable.ts       search / filter / sort / page state for the table
  data/sample-products.json  offline sample data (made by scripts/make-sample-data.py)
  layouts/default.vue        sidebar + main area
  pages/
    index.vue                dashboard
    products/index.vue       product table
    products/[id].vue        product detail
  types/product.ts           Product type and friends
  utils/products.ts          pure functions: filter, sort, paginate, summarize, format
tests/
  unit/                      utils + composable tests
  components/                component tests with @vue/test-utils
```

## How it fits together

1. `useProducts()` loads every product once (`/products?limit=0`) with `useAsyncData`,
   so the page works with SSR and the data is cached.
2. `useProductTable(products)` keeps the table state in refs and builds
   `filtered → sorted → paged` rows with `computed`. Changing the search or filter
   resets to page 1.
3. Components only receive props and emit events (`ProductTable` emits `sort`,
   `TablePagination` emits `update:page`), so they are easy to test and reuse.
4. All number crunching lives in `utils/products.ts` as pure functions.

## Testing: why Vitest and not Jest

The tests use **Vitest**, which has the same `describe / it / expect` API as Jest,
so Jest knowledge carries over directly. Nuxt is built on Vite, and Vitest reuses the
same config and understands `.vue` files, TypeScript and ES modules without extra setup.
Jest would need Babel or ts-jest plus a Vue transformer to do the same, and those lag
behind Vue 3.5 and Nuxt 4. Vitest is also what the Nuxt team recommends.

```bash
pnpm test
```

## Ideas to extend it

- Add create / edit / delete with DummyJSON's `POST /products/add`, `PUT` and `DELETE`
  (DummyJSON simulates them and does not really save).
- Move search, filter and page into the URL query so a filtered view can be shared.
- Add a users or orders page (`/users`, `/carts`) and a login page (`/auth/login`).
- Swap the hand-made charts for a library such as Chart.js if you need tooltips.
- Add Pinia if several pages start sharing state.
- Add e2e tests with Playwright.
