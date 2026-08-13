import styles from './StateViews.module.scss';

export function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <ul className={styles.skeletonGrid} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className={styles.skeletonCard}>
          <div className={styles.skeletonImage} />
          <div className={styles.skeletonLine} style={{ width: '40%' }} />
          <div className={styles.skeletonLine} style={{ width: '85%' }} />
          <div className={styles.skeletonLine} style={{ width: '55%' }} />
        </li>
      ))}
    </ul>
  );
}
