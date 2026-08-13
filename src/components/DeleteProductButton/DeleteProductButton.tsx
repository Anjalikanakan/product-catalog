'use client';

import { useState, useTransition } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/Button/Button';
import { deleteProduct } from '@/lib/api/products.service';
import { useProductsStore } from '@/lib/context/products-store';
import { useToast } from '@/lib/context/toast-context';
import { HttpError } from '@/lib/api/http-error';

const ConfirmModal = dynamic(() => import('@/components/ConfirmModal/ConfirmModal').then((m) => m.ConfirmModal), {
  ssr: false,
});

interface DeleteProductButtonProps {
  productId: number;
  productTitle: string;
  redirectTo: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
}

export function DeleteProductButton({ productId, productTitle, redirectTo, variant = 'danger' }: DeleteProductButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { recordDeleted } = useProductsStore();
  const { showToast } = useToast();

  async function handleConfirm() {
    startTransition(async () => {
      try {
        await deleteProduct(productId);
      } catch (error) {
        // DummyJSON's mock delete only recognises its own seed ids; a 404
        // here just means "nothing to delete server-side" — that's fine,
        // the product still needs to disappear from the local view.
        if (!(error instanceof HttpError && error.isNotFound)) {
          showToast('Delete failed. Please try again.', 'error');
          setIsOpen(false);
          return;
        }
      }
      recordDeleted(productId);
      showToast(`"${productTitle}" was deleted.`, 'success');
      setIsOpen(false);
      router.push(redirectTo);
    });
  }

  return (
    <>
      <Button type="button" variant={variant} onClick={() => setIsOpen(true)}>
        Delete product
      </Button>

      {isOpen && (
        <ConfirmModal
          title="Delete this product?"
          description={`This will remove "${productTitle}" from the catalog. This action can't be undone.`}
          confirmLabel="Delete"
          isConfirming={isPending}
          onConfirm={handleConfirm}
          onCancel={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
