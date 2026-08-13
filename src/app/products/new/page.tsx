import type { Metadata } from 'next';
import { getProducts } from '@/lib/api/products.service';
import { ProductForm } from '@/components/ProductForm/ProductForm';

export const metadata: Metadata = {
  title: 'Add Product',
  description: 'Add a new product to the catalog.',
  robots: { index: false, follow: true },
  alternates: { canonical: '/products/new' },
};

// Category suggestions are derived from the live catalog; avoid baking a
// stale list into the build.
export const dynamic = 'force-dynamic';

export default async function NewProductPage() {
  const products = await getProducts();
  const categories = Array.from(new Set(products.map((p) => p.category))).sort();

  return (
    <section>
      <h1>Add a new product</h1>
      <p>Fill in the details below. Fields marked with an asterisk are required.</p>
      <ProductForm mode="create" categories={categories} />
    </section>
  );
}
