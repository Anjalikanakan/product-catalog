import Link from 'next/link';
import { EmptyState } from '@/components/StateViews/EmptyState';

export default function EditProductNotFound() {
  return (
    <EmptyState
      title="Product not found"
      description="This product doesn't exist, so there's nothing to edit."
      action={<Link href="/">Back to catalog</Link>}
    />
  );
}
