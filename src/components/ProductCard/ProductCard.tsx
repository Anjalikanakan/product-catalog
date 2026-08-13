import { memo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/types/product';
import { formatCategoryLabel, formatPrice } from '@/lib/utils/format';
import { RatingStars } from '@/components/RatingStars/RatingStars';
import styles from './ProductCard.module.scss';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

function ProductCardComponent({ product, priority = false }: ProductCardProps) {
  const hasDiscount = product.discountPercentage > 0;

  return (
    <li className={styles.card}>
      <Link href={`/products/${product.id}`} className={styles.link}>
        <div className={styles.imageWrapper}>
          <Image
            src={product.thumbnail || '/placeholder-product.svg'}
            alt={product.title}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className={styles.image}
            priority={priority}
            loading={priority ? undefined : 'lazy'}
          />
          {hasDiscount && (
            <span className={styles.discountBadge}>-{Math.round(product.discountPercentage)}%</span>
          )}
        </div>

        <div className={styles.body}>
          <span className={styles.category}>{formatCategoryLabel(product.category)}</span>
          <h3 className={styles.title}>{product.title}</h3>

          <div className={styles.meta}>
            <span className={styles.price}>{formatPrice(product.price)}</span>
            <RatingStars rating={product.rating} size="sm" />
          </div>
        </div>
      </Link>
    </li>
  );
}

export const ProductCard = memo(ProductCardComponent);
