import Link from 'next/link';
import { EmptyState } from '@/components/StateViews/EmptyState';

export default function ProductNotFound() {
  return (
    <EmptyState
      title="Product not found"
      description="The product you're looking for doesn't exist, or may have been removed."
      action={<Link href="/">Back to Products</Link>}
    />
  );
}
