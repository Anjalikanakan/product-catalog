import { formatRating } from '@/lib/utils/format';
import styles from './RatingStars.module.scss';

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md';
}

const STAR_COUNT = 5;

export function RatingStars({ rating, reviewCount, size = 'md' }: RatingStarsProps) {
  const clamped = Math.min(STAR_COUNT, Math.max(0, rating));

  return (
    <div className={styles.wrapper} data-size={size}>
      <span className={styles.stars} aria-hidden="true">
        {Array.from({ length: STAR_COUNT }, (_, index) => {
          const fillPercent = Math.max(0, Math.min(1, clamped - index)) * 100;
          return (
            <span key={index} className={styles.starTrack}>
              <span className={styles.starFillClip} style={{ width: `${fillPercent}%` }}>
                ★
              </span>
              <span className={styles.starBase}>★</span>
            </span>
          );
        })}
      </span>
      <span className={styles.value}>{formatRating(rating)}</span>
      <span className="visually-hidden">
        {formatRating(rating)} out of {STAR_COUNT} stars
        {typeof reviewCount === 'number' ? ` from ${reviewCount} reviews` : ''}
      </span>
    </div>
  );
}
