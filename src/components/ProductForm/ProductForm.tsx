'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Product } from '@/lib/types/product';
import { productFormSchema, type ProductFormSchema } from '@/lib/utils/validation';
import { createProduct, updateProduct } from '@/lib/api/products.service';
import { useProductsStore } from '@/lib/context/products-store';
import { useToast } from '@/lib/context/toast-context';
import { FormField } from '@/components/FormField/FormField';
import { Button } from '@/components/Button/Button';
import styles from './ProductForm.module.scss';

interface ProductFormProps {
  mode: 'create' | 'edit';
  product?: Product;
  /** Existing category values, offered as suggestions rather than a hard enum. */
  categories: string[];
}

function toDefaultValues(product?: Product): ProductFormSchema {
  return {
    title: product?.title ?? '',
    description: product?.description ?? '',
    category: product?.category ?? '',
    price: product?.price ?? 0,
    rating: product?.rating ?? 0,
    stock: product?.stock ?? 0,
    brand: product?.brand ?? '',
    thumbnail: product?.thumbnail ?? '',
  };
}

/**
 * Shared Create / Edit form. Uses react-hook-form (uncontrolled inputs, so
 * keystrokes don't trigger a re-render of the whole form — a meaningful
 * performance win over naive controlled `useState`-per-field forms) with a
 * zod schema resolver for validation, satisfying the required-fields /
 * positive-price / 0-5-rating rules with accessible inline errors that
 * block submission until fixed.
 */
export function ProductForm({ mode, product, categories }: ProductFormProps) {
  const router = useRouter();
  const { recordCreated, recordUpdated } = useProductsStore();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormSchema>({
    resolver: zodResolver(productFormSchema),
    defaultValues: toDefaultValues(product),
    mode: 'onBlur',
  });

  const onSubmit = async (values: ProductFormSchema) => {
    const payload = {
      ...values,
      brand: values.brand || undefined,
      thumbnail: values.thumbnail || undefined,
    };

    try {
      if (mode === 'create') {
        const apiEcho = await createProduct(payload);
        const created = recordCreated(payload, apiEcho);
        showToast(`"${created.title}" was added to the catalog.`, 'success');
        router.push(`/products/${created.id}`);
      } else if (product) {
        const apiEcho = await updateProduct(product.id, payload);
        recordUpdated(product.id, payload);
        showToast(`"${apiEcho.title ?? payload.title}" was updated.`, 'success');
        router.push(`/products/${product.id}`);
      }
    } catch {
      showToast('Something went wrong while saving. Please try again.', 'error');
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className={styles.grid}>
        <FormField label="Title" error={errors.title?.message} required>
          {(fieldProps) => <input {...fieldProps} className="input" type="text" {...register('title')} />}
        </FormField>

        <FormField label="Category" error={errors.category?.message} required hint="e.g. smartphones, groceries, fragrances">
          {(fieldProps) => (
            <>
              <input {...fieldProps} className="input" type="text" list="category-suggestions" {...register('category')} />
              <datalist id="category-suggestions">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </>
          )}
        </FormField>

        <FormField label="Price (USD)" error={errors.price?.message} required>
          {(fieldProps) => (
            <input {...fieldProps} className="input" type="number" step="0.01" min="0.01" {...register('price')} />
          )}
        </FormField>

        <FormField label="Rating (0–5)" error={errors.rating?.message} hint="Decimal values allowed, e.g. 4.5">
          {(fieldProps) => (
            <input {...fieldProps} className="input" type="number" step="0.1" min="0" max="5" {...register('rating')} />
          )}
        </FormField>

        <FormField label="Stock" error={errors.stock?.message}>
          {(fieldProps) => <input {...fieldProps} className="input" type="number" step="1" min="0" {...register('stock')} />}
        </FormField>

        <FormField label="Brand" error={errors.brand?.message}>
          {(fieldProps) => <input {...fieldProps} className="input" type="text" {...register('brand')} />}
        </FormField>

        <div className={styles.fullWidth}>
          <FormField label="Thumbnail image URL" error={errors.thumbnail?.message} hint="Leave blank to use a placeholder image">
            {(fieldProps) => (
              <input {...fieldProps} className="input" type="url" placeholder="https://…" {...register('thumbnail')} />
            )}
          </FormField>
        </div>

        <div className={styles.fullWidth}>
          <FormField label="Description" error={errors.description?.message}>
            {(fieldProps) => <textarea {...fieldProps} className="textarea" rows={5} {...register('description')} />}
          </FormField>
        </div>
      </div>

      <div className={styles.actions}>
        <Link href={mode === 'edit' && product ? `/products/${product.id}` : '/'} className={styles.cancelLink}>
          Cancel
        </Link>
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {mode === 'create' ? 'Add product' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
