import { SkeletonGrid } from '@/components/StateViews/SkeletonGrid';

export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="visually-hidden">Loading products…</span>
      <SkeletonGrid count={8} />
    </div>
  );
}
