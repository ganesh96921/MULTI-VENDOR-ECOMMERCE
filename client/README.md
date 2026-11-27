# Vendor Admin · Product Catalog

A production-quality React admin dashboard for the **Product Catalog** module of a
multi-vendor e-commerce platform. It is vendor-facing and consumes the existing REST API
to manage products, SKUs and categories.

## Tech stack

- **Vite** + **React 18** + **TypeScript**
- **Redux Toolkit** with **RTK Query** for all data fetching and mutations
- **React Router v6**
- **Tailwind CSS v3.4** (PostCSS + Autoprefixer)
- **React Hook Form** + **zod** (`@hookform/resolvers/zod`) for form validation

No component library — every UI element is built with Tailwind utility classes.

## Prerequisites

- Node.js 18+ (developed against Node 22)
- npm 9+
- The product catalog API running and reachable (default `http://localhost:4000/api/v1`)

## Getting started

```bash
# from the client/ directory
npm install

# optional: configure the API base URL / vendor id
# copy .env.example to .env and edit the values
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env

npm run dev               # start the dev server (http://localhost:5173)
```

### Environment variables

| Variable          | Default                        | Description                                          |
| ----------------- | ------------------------------ | ---------------------------------------------------- |
| `VITE_API_URL`    | `http://localhost:4000/api/v1` | Base URL of the REST API (no trailing slash).        |
| `VITE_VENDOR_ID`  | `1`                            | Vendor scope for `/vendors/:vendorId/products` calls.|

## Scripts

| Command             | Description                                        |
| ------------------- | -------------------------------------------------- |
| `npm run dev`       | Start the Vite dev server with HMR.                |
| `npm run build`     | Type-check (`tsc`) then produce a production build.|
| `npm run preview`   | Serve the built `dist/` locally.                   |
| `npm run typecheck` | Run TypeScript type-checking only.                 |

## Features

- **Products list** (`/`)
  - Table of products: name, status badge, category chips, SKU count, price range, created date.
  - Debounced search that uses the `/products/search` endpoint when the term is non-empty
    (otherwise the list endpoint with a status filter).
  - Status filter (All / Draft / Active / Archived).
  - Cursor-based pagination via Previous / Next controls backed by a cursor stack.
  - Row actions: View, Edit, Delete (with a confirm dialog → `DELETE`).
- **Product detail** (`/products/:productId`)
  - Full product info, category chips and a SKU table.
  - "Add SKU" form (React Hook Form + zod) that posts to the SKUs endpoint and refreshes the product.
- **Create / Edit product** (`/products/new`, `/products/:productId/edit`)
  - Name (required), description, status select and multi-select categories from `/categories`.
  - Field-level validation errors plus success/error toasts.
- **Feedback** — loading and error states for every query, and toast notifications for mutations.

## Project structure

```
client/
├─ index.html
├─ package.json
├─ vite.config.ts
├─ tsconfig.json / tsconfig.node.json
├─ tailwind.config.js / postcss.config.js
├─ .env.example
└─ src/
   ├─ main.tsx                 # app entry (Provider + RouterProvider + ToastProvider)
   ├─ index.css                # Tailwind layers + component utility classes
   ├─ app/                     # store + typed hooks
   ├─ api/                     # baseApi (createApi) + catalogApi endpoints
   ├─ features/
   │  ├─ products/             # list / detail / form pages, hooks, schemas, components
   │  └─ categories/           # categories RTK Query slice
   ├─ components/
   │  ├─ layout/               # Layout, Sidebar, Topbar
   │  ├─ ui/                   # Button, Badge, Card, Input, Select, Table, Dialog, …
   │  └─ toast/                # ToastProvider + useToast
   ├─ lib/                     # env, cn, format, errors, useDebounce
   ├─ routes/                  # router configuration
   └─ types/                   # shared domain types
```

## API contract

All endpoints live in `src/api/catalogApi.ts` and `src/features/categories/categoriesApi.ts`.
Errors follow `{ error: { code, message, details? } }` and are surfaced via `getErrorMessage`.

| Method | Path                                                    |
| ------ | ------------------------------------------------------- |
| GET    | `/vendors/:vendorId/products`                           |
| GET    | `/vendors/:vendorId/products/search`                    |
| GET    | `/vendors/:vendorId/products/:productId`                |
| POST   | `/vendors/:vendorId/products`                           |
| PUT    | `/vendors/:vendorId/products/:productId`                |
| DELETE | `/vendors/:vendorId/products/:productId`                |
| POST   | `/vendors/:vendorId/products/:productId/skus`           |
| GET    | `/categories`                                           |
