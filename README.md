# Product Catalog — Frontend Technical Assessment

A responsive Product Catalog built with **Next.js (App Router)**, **TypeScript (strict mode)**, and **SCSS**, integrating the live [DummyJSON Products API](https://dummyjson.com/docs/products). It implements full CRUD, search/filter/sort/pagination, loading/empty/error states, accessible forms, and SEO metadata, per the assessment brief.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

Other scripts: `npm run build`, `npm run start`, `npm run lint`, `npm run typecheck`.

No environment variables are required to run the app — it defaults to the live `https://dummyjson.com` API. See `.env.example` if you want to point it at a different base URL (e.g. Fake Store API) or site URL for SEO metadata.

## Tech stack & why

- **Next.js 14 (App Router) + React 18** — server components fetch data close to the source (better TTFB, real content for crawlers), client components own interactivity. Chosen over Angular per the brief.
- **TypeScript, strict mode** — `strict: true` and `noUncheckedIndexedAccess` in `tsconfig.json`. No `any` on API data; see `src/lib/types/product.ts`.
- **SCSS Modules** — one `.module.scss` per component (locally scoped class names, no collisions) plus a small shared `src/styles` design-token layer (`_variables.scss`, `_mixins.scss`) so spacing, color, radius, and breakpoints stay consistent across the app.
- **react-hook-form + zod** — uncontrolled form fields (fewer re-renders than controlled `useState`-per-field forms) with a single schema (`src/lib/utils/validation.ts`) driving both the Create and Edit forms.

## Requirements → implementation map

1. **Project setup** — Next.js + TypeScript strict + SCSS, no UI kit. Clear separation of concerns: `src/components` (UI), `src/lib/api` (data layer), `src/lib/types` (models), `src/lib/context` (client state), `src/lib/utils`/`src/lib/hooks`.
2. **Data layer & API integration** — `src/lib/api/client.ts` is the *only* place `fetch` is called from; `src/lib/api/products.service.ts` exposes typed `getProducts`, `getProductById`, `createProduct`, `updateProduct`, `deleteProduct`. Every API shape is typed (`Product`, `ProductListResponse`, …) — no component ever calls `fetch` directly.
3. **Listing page** (`/`) — `src/app/page.tsx` (server) fetches the catalog; `src/components/ProductCatalog` (client) provides debounced title search, a category filter *derived from the fetched data* (not hardcoded), sort by price/rating, and pagination. Loading state is `app/loading.tsx` (skeleton grid, matches the real layout to avoid layout shift); the error state is `app/error.tsx`; the empty state is a dedicated `EmptyState` component shown when filters produce zero results.
4. **Details page** — `/products/[id]` (dynamic route) with `generateMetadata` for per-product `<title>`/description/Open Graph tags and JSON-LD `Product` structured data. An invalid (`/products/abc`) or unknown id renders the segment's `not-found.tsx` (404 view).
5. **Create & Edit** — `/products/new` and `/products/[id]/edit` share `ProductForm`. Validation (required title/category, positive price, rating 0–5) is enforced by a zod schema with accessible inline errors (`aria-invalid`, `aria-describedby`, `role="alert"`) that block submission. On submit it calls the API's mock `POST`/`PUT` endpoint, shows a success toast, and redirects to the product's detail page.
6. **Delete** — `DeleteProductButton` opens an accessible confirmation dialog (`ConfirmModal`, WAI-ARIA dialog pattern with focus trap + Escape-to-close + focus restoration) — never a one-click destructive action.
7. **Navigation & routing** — `Header` shows active-link state via `aria-current="page"`; every route is real (no placeholder links).
8. **Responsiveness & accessibility** — mobile-first SCSS (usable from 360px), semantic HTML (`header`/`main`/`nav`/`article`/`dl` for specs), a skip-to-content link, visible focus rings everywhere, labelled inputs, skeleton loading states, and `prefers-reduced-motion` handling throughout.

## Handling the mock API's non-persistence

DummyJSON's write endpoints (`/products/add`, `PUT /products/:id`, `DELETE /products/:id`) simulate a write and echo back a plausible response, but don't actually persist it server-side — this is documented DummyJSON behavior, and the brief explicitly allows "POST/PUT to the mock endpoint **or** update app state." This app does both: it calls the real endpoint (so the network integration is genuinely exercised), and layers the result into a small client-side store (`src/lib/context/products-store.tsx`, persisted to `localStorage`) that the listing and details pages merge on top of the live API response. That's why a product you create, edit, or delete in one session immediately reflects everywhere in the app, including after a page refresh — without needing a real backend.

## Performance techniques

- Server Components fetch data server-side, shipping HTML with real content instead of an empty shell + client fetch waterfall.
- `React.memo` on `ProductCard` so filtering/sorting the list doesn't re-render every card, only the ones whose props changed.
- Debounced search input (300ms) — filtering doesn't run on every keystroke.
- `next/image` for all product imagery: responsive `sizes`, lazy-loading below the fold, `priority` for the first row only.
- Code-splitting: the delete confirmation modal (`next/dynamic`, `ssr: false`) is only loaded once a user actually opens it.
- `useMemo`/`useCallback` around derived lists (categories, filtered/sorted/paginated results) and store actions to avoid redundant recomputation.
- react-hook-form's uncontrolled inputs avoid a re-render per keystroke in the Create/Edit form.
- Next.js Data Cache (`fetch(..., { next: { revalidate: 60 } })`) so repeated reads within the window don't re-hit the origin API.

## Accessibility

Skip link, semantic landmarks, `aria-live` regions for async result counts and toasts, `aria-current` for active nav, labelled form controls with programmatically associated errors, a hand-rolled focus-trapped modal dialog, visible focus rings (not just browser default), and `prefers-reduced-motion` support on every animation/transition.

## SEO

Per-page `generateMetadata` (titles, descriptions, canonical URLs, Open Graph/Twitter cards), JSON-LD `Product` structured data on detail pages, `app/sitemap.ts` (catalog + every product URL, with a static fallback if the API is unreachable), `app/robots.ts`, and a web manifest.

## Known limitations

- **Mock API scope** — writes aren't persisted by DummyJSON itself; see "Handling the mock API's non-persistence" above for how this is worked around client-side. Metadata (`generateMetadata`) for a product created only in this overlay (not yet known to the live API) falls back to a generic title, since metadata generation runs server-side and can't see `localStorage`.
- **HTTP status on `notFound()`** — Next.js App Router streams dynamic routes by default once an async Server Component + a route-level `loading.tsx` are involved; this means the initial response status is committed to `200` before `notFound()`/errors resolve deeper in the tree, even though the correct 404/error UI renders. This is a documented Next.js App Router characteristic (not specific to this codebase) — the visible behavior (a proper "not found" view, no dead content) is correct; only the raw HTTP status header is affected for JS-less clients.

## Project structure

```
src/
  app/                      Routes (App Router): listing, details, create, edit, sitemap, robots
  components/               UI components, each with its .module.scss
  lib/
    api/                    Fetch client + typed products service (the only place fetch is called)
    types/                  Product domain types
    context/                Client state: local CRUD overlay store, toast notifications
    hooks/                  useDebounce
    utils/                  Validation schema, formatting helpers
  styles/                   Shared SCSS design tokens & mixins
```
