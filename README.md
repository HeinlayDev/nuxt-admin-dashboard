# Nuxt Admin Dashboard

A small admin dashboard built with **Nuxt 4, Vue 3 and TypeScript**, using the free
[DummyJSON](https://dummyjson.com/docs/products) products API (no API key needed).

- **Dashboard**: revenue, orders, customers and stock cards, a products-by-category bar chart,
  a stock-status donut chart, recent orders and a top-rated list.
- **Analytics**: revenue by month, orders by status, top products and top customers.
- **Orders**: status tabs (pending, processing, shipped, delivered, cancelled), search, sorting,
  pagination and an order page with items, totals, a progress timeline and the customer.
- **Products**: table with search (name, brand, SKU), category filter, sortable columns,
  rows-per-page and pagination, plus a product page.
- **Categories**: stock, inventory value and low-stock count per category, linked to the filtered product list.
- **Customers**: search and sort by orders or money spent, plus a customer page with order history.
- **Search**: one search box in the top bar that finds products, orders and customers.
- **Settings**: edit the profile shown in the top bar, pick a light, dark or system theme,
  and pick the language.
- **日本語 / English**: every page, label, status, category name and date can be shown in
  Japanese or English. Switch with the button in the top bar or in Settings; the choice is saved.
- Grouped sidebar (collapses into a menu on phones) and a top bar with search, notifications
  (low stock and pending orders), theme switch and an account menu.
- Unit tests for the logic, composables and components, and page tests that mount each page in Nuxt.

Charts are plain HTML/CSS and SVG, with no chart library, so every line can be explained.

## Getting started

```bash
pnpm install
pnpm dev            # http://localhost:3000, data from dummyjson.com
```

Products come from DummyJSON. Orders and customers always come from bundled sample data in
`app/data/`, because DummyJSON has no orders API (regenerate them with
`python3 scripts/make-sample-data.py`).

Offline, or if the API is down, use the bundled sample products too:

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
  components/                AppSidebar, AppTopbar, AppIcon, DataTable, ProductTable,
                             TablePagination, StatCard, StatusBadge, StockBadge,
                             BarChart, ColumnChart, DonutChart, OrderTimeline
  i18n/messages.ts           every UI text in English and Japanese, plus Japanese category names
  composables/
    useI18n.ts               current language, t('key'), dates and category names in that language
    useProducts.ts           products: DummyJSON API or sample data
    useStore.ts              orders and customers (sample data)
    useListTable.ts          generic search / filter / sort / page state for any table
    useProductTable.ts       the same for the products table
    useTheme.ts              light / dark / system theme
    useProfile.ts            the admin name and email in the top bar
  data/                      sample products, orders and customers
  layouts/default.vue        sidebar + top bar + main area
  pages/
    index.vue                dashboard
    analytics.vue            charts
    orders/index.vue         orders table      orders/[id].vue     order page
    products/index.vue       products table    products/[id].vue   product page
    customers/index.vue      customers table   customers/[id].vue  customer page
    categories.vue           category table
    search.vue               search results
    settings.vue             profile and theme
  plugins/theme.client.ts    restores the saved theme on start
  plugins/locale.client.ts   restores the saved language after the page has loaded
  types/                     Product, Order, Customer types
  utils/
    products.ts              pure functions for products and categories
    orders.ts                pure functions for orders, revenue and customers
tests/
  unit/                      utils + composable tests
  components/                component tests with @vue/test-utils
  nuxt/                      page tests with @nuxt/test-utils (pages run inside Nuxt)
```

## How it fits together

1. `useProducts()`, `useOrders()` and `useCustomers()` load each data set once (`/products?limit=0`) with `useAsyncData`,
   so the page works with SSR and the data is cached.
2. `useProductTable(products)` keeps the table state in refs and builds
   `filtered → sorted → paged` rows with `computed`. Changing the search or filter
   resets to page 1.
   `useListTable(rows, options)` does the same for any list (orders, customers, categories).
3. Components only receive props and emit events (`DataTable` emits `sort`,
   `TablePagination` emits `update:page`), so they are easy to test and reuse.
   `DataTable` takes a list of columns and lets each page draw special cells with slots
   such as `#cell-status`.
4. All number crunching lives in `utils/products.ts` as pure functions.
5. Text comes from `t('key')` in `useI18n()`. The Japanese dictionary is typed as
   `Record<MessageKey, string>`, so `pnpm typecheck` fails if a Japanese text is missing.
   No i18n library is used: the helper is about 60 lines and works the same in unit tests.
   The server always renders English and the saved language is applied after the page
   loads, so the server HTML and the browser never disagree. With
   [`@nuxtjs/i18n`](https://i18n.nuxtjs.org/) you could add `/ja/...` URLs instead.

## Testing: why Vitest and not Jest

The tests use **Vitest**, which has the same `describe / it / expect` API as Jest,
so Jest knowledge carries over directly. Nuxt is built on Vite, and Vitest reuses the
same config and understands `.vue` files, TypeScript and ES modules without extra setup.
Jest would need Babel or ts-jest plus a Vue transformer to do the same, and those lag
behind Vue 3.5 and Nuxt 4. Vitest is also what the Nuxt team recommends.

There are two groups of tests, both run by `pnpm test`:

- **unit**: plain functions, composables and components (happy-dom, no Nuxt).
- **nuxt**: each page mounted inside a real Nuxt app with `mountSuspended` from
  `@nuxt/test-utils`, using the sample data. For example, the orders test clicks the
  Cancelled tab and checks that only cancelled orders are left, and the Japanese tests
  check that the pages switch language.

```bash
pnpm test
```

## Ideas to extend it

- Add create / edit / delete with DummyJSON's `POST /products/add`, `PUT` and `DELETE`
  (DummyJSON simulates them and does not really save).
- Move search, filter and page into the URL query so every filtered view can be shared.
- Load customers from DummyJSON `/users` and orders from `/carts` instead of sample data.
- Add a login page (`/auth/login`) and protect the pages with route middleware.
- Let admins change an order's status from the order page.
- Swap the hand-made charts for a library such as Chart.js if you need tooltips.
- Add Pinia if several pages start sharing state.
- Add e2e tests with Playwright.
