'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Product, ProductFormValues } from '@/lib/types/product';

const STORAGE_KEY = 'product-catalog:overlay:v1';
/** Local ids start well above DummyJSON's ~194-product catalog to avoid collisions. */
export const LOCAL_ID_FLOOR = 100000;

interface OverlayState {
  created: Product[];
  updated: Record<number, Partial<Product>>;
  deleted: number[];
}

const EMPTY_OVERLAY: OverlayState = { created: [], updated: {}, deleted: [] };

interface ProductsStoreValue {
  /** Merge a server-fetched list with local create/update/delete overlays applied. */
  mergeList: (serverProducts: Product[]) => Product[];
  /** Merge a single server-fetched (or absent) product with any local overlay for it. */
  mergeProduct: (serverProduct: Product | null, id: number) => Product | null;
  /** Persist a newly created product (built from form values) and return it. */
  recordCreated: (values: ProductFormValues, apiEcho: Partial<Product>) => Product;
  /** Persist an edit for an existing product id. */
  recordUpdated: (id: number, values: Partial<ProductFormValues>) => void;
  /** Mark a product id as deleted so it disappears from every view. */
  recordDeleted: (id: number) => void;
  /** True once the overlay has been read from storage (avoids hydration flicker). */
  isReady: boolean;
}

const ProductsStoreContext = createContext<ProductsStoreValue | null>(null);

function readOverlay(): OverlayState {
  if (typeof window === 'undefined') return EMPTY_OVERLAY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_OVERLAY;
    const parsed = JSON.parse(raw) as Partial<OverlayState>;
    return {
      created: parsed.created ?? [],
      updated: parsed.updated ?? {},
      deleted: parsed.deleted ?? [],
    };
  } catch {
    return EMPTY_OVERLAY;
  }
}

function writeOverlay(overlay: OverlayState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overlay));
  } catch {
    // Storage unavailable (quota / private mode) — the session still works,
    // changes just won't survive a page reload.
  }
}

function buildProduct(
  id: number,
  values: ProductFormValues,
  apiEcho: Partial<Product>,
): Product {
  const now = new Date().toISOString();
  const thumbnail = values.thumbnail?.trim() || apiEcho.thumbnail || '/placeholder-product.svg';
  return {
    id,
    title: values.title,
    description: values.description,
    category: values.category,
    price: values.price,
    discountPercentage: apiEcho.discountPercentage ?? 0,
    rating: values.rating,
    stock: values.stock,
    tags: apiEcho.tags ?? [],
    brand: values.brand,
    sku: apiEcho.sku ?? `LOCAL-${id}`,
    weight: apiEcho.weight ?? 0,
    dimensions: apiEcho.dimensions ?? { width: 0, height: 0, depth: 0 },
    warrantyInformation: apiEcho.warrantyInformation ?? 'No warranty information available.',
    shippingInformation: apiEcho.shippingInformation ?? 'Ships in 3-5 business days.',
    availabilityStatus: apiEcho.availabilityStatus ?? (values.stock > 0 ? 'In Stock' : 'Out of Stock'),
    reviews: apiEcho.reviews ?? [],
    returnPolicy: apiEcho.returnPolicy ?? '30 days return policy',
    minimumOrderQuantity: apiEcho.minimumOrderQuantity ?? 1,
    meta: apiEcho.meta ?? { createdAt: now, updatedAt: now, barcode: '', qrCode: '' },
    images: apiEcho.images?.length ? apiEcho.images : [thumbnail],
    thumbnail,
  };
}

export function ProductsStoreProvider({ children }: { children: ReactNode }) {
  const [overlay, setOverlay] = useState<OverlayState>(EMPTY_OVERLAY);
  const [isReady, setIsReady] = useState(false);
  const overlayRef = useRef(overlay);
  overlayRef.current = overlay;

  useEffect(() => {
    setOverlay(readOverlay());
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (isReady) writeOverlay(overlay);
  }, [overlay, isReady]);

  const recordCreated = useCallback<ProductsStoreValue['recordCreated']>((values, apiEcho) => {
    const current = overlayRef.current;
    const highestKnownId = current.created.reduce((max, p) => Math.max(max, p.id), LOCAL_ID_FLOOR);
    const nextId = highestKnownId + 1;
    const created = buildProduct(nextId, values, apiEcho);
    setOverlay((prev) => ({ ...prev, created: [created, ...prev.created] }));
    return created;
  }, []);

  const recordUpdated = useCallback<ProductsStoreValue['recordUpdated']>((id, values) => {
    setOverlay((prev) => {
      // Editing a product created earlier in this session: patch it in place.
      const createdIndex = prev.created.findIndex((p) => p.id === id);
      if (createdIndex !== -1) {
        const nextCreated = [...prev.created];
        const existing = nextCreated[createdIndex];
        if (existing) {
          nextCreated[createdIndex] = { ...existing, ...values, id: existing.id };
        }
        return { ...prev, created: nextCreated };
      }
      // Editing a real API product: keep a patch to overlay onto server reads.
      return {
        ...prev,
        updated: {
          ...prev.updated,
          [id]: { ...prev.updated[id], ...values, meta: { ...prev.updated[id]?.meta, updatedAt: new Date().toISOString() } as Product['meta'] },
        },
      };
    });
  }, []);

  const recordDeleted = useCallback<ProductsStoreValue['recordDeleted']>((id) => {
    setOverlay((prev) => ({
      created: prev.created.filter((p) => p.id !== id),
      updated: Object.fromEntries(Object.entries(prev.updated).filter(([key]) => Number(key) !== id)),
      deleted: prev.deleted.includes(id) ? prev.deleted : [...prev.deleted, id],
    }));
  }, []);

  const mergeList = useCallback<ProductsStoreValue['mergeList']>(
    (serverProducts) => {
      const deletedSet = new Set(overlay.deleted);
      const patched = serverProducts
        .filter((p) => !deletedSet.has(p.id))
        .map((p) => (overlay.updated[p.id] ? { ...p, ...overlay.updated[p.id] } : p));
      const localOnly = overlay.created.filter((p) => !deletedSet.has(p.id));
      return [...localOnly, ...patched];
    },
    [overlay],
  );

  const mergeProduct = useCallback<ProductsStoreValue['mergeProduct']>(
    (serverProduct, id) => {
      if (overlay.deleted.includes(id)) return null;
      if (serverProduct) {
        const patch = overlay.updated[id];
        return patch ? { ...serverProduct, ...patch } : serverProduct;
      }
      return overlay.created.find((p) => p.id === id) ?? null;
    },
    [overlay],
  );

  const value = useMemo<ProductsStoreValue>(
    () => ({ mergeList, mergeProduct, recordCreated, recordUpdated, recordDeleted, isReady }),
    [mergeList, mergeProduct, recordCreated, recordUpdated, recordDeleted, isReady],
  );

  return <ProductsStoreContext.Provider value={value}>{children}</ProductsStoreContext.Provider>;
}

export function useProductsStore(): ProductsStoreValue {
  const ctx = useContext(ProductsStoreContext);
  if (!ctx) {
    throw new Error('useProductsStore must be used within a ProductsStoreProvider');
  }
  return ctx;
}
