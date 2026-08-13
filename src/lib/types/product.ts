/**
 * Domain types for the Product Catalog.
 *
 * These types model the shape returned by the DummyJSON Products API
 * (https://dummyjson.com/docs/products) plus the smaller shapes our own
 * forms and services work with. No API response is ever typed as `any`.
 */

export interface ProductDimensions {
  width: number;
  height: number;
  depth: number;
}

export interface ProductReview {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
  reviewerEmail: string;
}

export interface ProductMeta {
  createdAt: string;
  updatedAt: string;
  barcode: string;
  qrCode: string;
}

/**
 * Full product record as returned by the API's list/detail endpoints.
 */
export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  tags: string[];
  brand?: string;
  sku: string;
  weight: number;
  dimensions: ProductDimensions;
  warrantyInformation: string;
  shippingInformation: string;
  availabilityStatus: string;
  reviews: ProductReview[];
  returnPolicy: string;
  minimumOrderQuantity: number;
  meta: ProductMeta;
  images: string[];
  thumbnail: string;
}

/**
 * Paginated envelope returned by the products list endpoint.
 */
export interface ProductListResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

/**
 * Fields a human actually fills in on the Create / Edit form.
 * Everything else on `Product` is either server-generated or optional
 * metadata we don't ask candidates-of-this-catalog to maintain by hand.
 */
export interface ProductFormValues {
  title: string;
  description: string;
  category: string;
  price: number;
  rating: number;
  stock: number;
  brand?: string;
  thumbnail?: string;
}

/** Payload sent when creating a new product. */
export type CreateProductInput = ProductFormValues;

/** Payload sent when updating an existing product. */
export type UpdateProductInput = Partial<ProductFormValues>;

export type SortField = 'title' | 'price' | 'rating';
export type SortDirection = 'asc' | 'desc';

export interface SortOption {
  field: SortField;
  direction: SortDirection;
  label: string;
}
