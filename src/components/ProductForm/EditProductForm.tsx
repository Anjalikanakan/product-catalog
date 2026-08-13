'use client';

import { notFound } from 'next/navigation';
import type { Product } from '@/lib/types/product';
import { useProductsStore } from '@/lib/context/products-store';
import { SkeletonGrid } from '@/components/StateViews/SkeletonGrid';
import { ProductForm } from './ProductForm';

interface EditProductFormProps {
  id: number;
  serverProduct: Product | null;
  categories: string[];
}

export function EditProductForm({ id, serverProduct, categories }: EditProductFormProps) {
  const { mergeProduct, isReady } = useProductsStore();

  if (!isReady) {
    return <SkeletonGrid count={1} />;
  }

  const product = mergeProduct(serverProduct, id);
  if (!product) {
    notFound();
  }

  return (
    <section>
      <h1>Edit product</h1>
      <p>Update the details for &ldquo;{product.title}&rdquo;.</p>
      <ProductForm mode="edit" product={product} categories={categories} />
    </section>
  );
}
