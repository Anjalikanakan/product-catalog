import { apiFetch } from './client';
import type {
  CreateProductInput,
  Product,
  ProductListResponse,
  UpdateProductInput,
} from '@/lib/types/product';

/**
 * Dedicated data-access module for products. This is the single place the
 * rest of the app talks to the API through — components and hooks never
 * call `fetch` directly. Keeping it isolated here means the backend could
 * be swapped (e.g. DummyJSON -> Fake Store API -> a real backend) by
 * editing only this file.
 */

const LIST_FIELDS =
  'id,title,description,category,price,discountPercentage,rating,stock,tags,brand,thumbnail,images';

/**
 * Fetch the full product catalog. DummyJSON paginates at 30 by default, so
 * we request a high limit to get the whole catalog in one call and let the
 * listing page own search/filter/sort/pagination on the client — this keeps
 * those interactions instant (no network round-trip per keystroke) while
 * still sourcing every read from the live API as required.
 */
export async function getProducts(options: { revalidateSeconds?: number } = {}): Promise<Product[]> {
  const data = await apiFetch<ProductListResponse>(
    `/products?limit=100&select=${LIST_FIELDS}`,
    { revalidateSeconds: options.revalidateSeconds ?? 60 },
  );
  return data.products;
}

/**
 * Fetch a single product by id. Returns `null` for a missing/invalid id
 * instead of throwing, so callers can render a 404 view rather than an
 * error boundary for what is really just "not found".
 */
export async function getProductById(id: number): Promise<Product | null> {
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }

  try {
    return await apiFetch<Product>(`/products/${id}`, { revalidateSeconds: 60 });
  } catch (error) {
    if (error instanceof Error && 'isNotFound' in error && (error as { isNotFound: boolean }).isNotFound) {
      return null;
    }
    throw error;
  }
}

/**
 * Create a product via the API's mock "add" endpoint. DummyJSON simulates
 * the write (validates + echoes back a created record with a new id) but
 * does not persist it server-side, which is expected/allowed per the
 * assessment brief — the caller (ProductsStore) mirrors the result into
 * local app state so the UI reflects the change immediately.
 */
export async function createProduct(input: CreateProductInput): Promise<Product> {
  return apiFetch<Product>('/products/add', {
    method: 'POST',
    body: input,
    noStore: true,
  });
}

/** Update a product via the API's mock PUT endpoint. */
export async function updateProduct(id: number, input: UpdateProductInput): Promise<Product> {
  return apiFetch<Product>(`/products/${id}`, {
    method: 'PUT',
    body: input,
    noStore: true,
  });
}

/** Delete a product via the API's mock DELETE endpoint. */
export async function deleteProduct(id: number): Promise<Product & { isDeleted?: boolean }> {
  return apiFetch<Product & { isDeleted?: boolean }>(`/products/${id}`, {
    method: 'DELETE',
    noStore: true,
  });
}

export const productsService = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
