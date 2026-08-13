import { SkeletonGrid } from '@/components/StateViews/SkeletonGrid';

export default function EditProductLoading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="visually-hidden">Loading product…</span>
      <SkeletonGrid count={1} />
    </div>
  );
}
