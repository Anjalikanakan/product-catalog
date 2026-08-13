import type { Metadata } from 'next';
import { getProducts } from '@/lib/api/products.service';
import { ProductCatalog } from '@/components/ProductCatalog/ProductCatalog';

export const metadata: Metadata = {
  title: 'Catalog',
  description:
    'Browse the full product catalog: search by title, filter by category, sort by price or rating, and paginate through results.',
  alternates: { canonical: '/' },
};

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const products = await getProducts();
  return <ProductCatalog initialProducts={products} />;
}
