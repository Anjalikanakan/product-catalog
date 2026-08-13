import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductById, getProducts } from '@/lib/api/products.service';
import { EditProductForm } from '@/components/ProductForm/EditProductForm';

interface EditPageProps {
  params: { id: string };
}

export const dynamic = 'force-dynamic';

function parseProductId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({ params }: EditPageProps): Promise<Metadata> {
  const id = parseProductId(params.id);
  const product = id !== null ? await getProductById(id) : null;
  return {
    title: product ? `Edit ${product.title}` : 'Edit Product',
    robots: { index: false, follow: true },
  };
}

export default async function EditProductPage({ params }: EditPageProps) {
  const id = parseProductId(params.id);
  if (id === null) {
    notFound();
  }

  const [product, allProducts] = await Promise.all([getProductById(id), getProducts()]);
  const categories = Array.from(new Set(allProducts.map((p) => p.category))).sort();

  return <EditProductForm id={id} serverProduct={product} categories={categories} />;
}
