import Link from 'next/link';
import { EmptyState } from '@/components/StateViews/EmptyState';

export default function GlobalNotFound() {
  return (
    <EmptyState
      title="Page not found"
      description="The page you're looking for doesn't exist or may have moved."
      action={<Link href="/">Back to Products</Link>}
    />
  );
}
