'use client';

import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { useState } from 'react';
import type { Product } from '@/lib/types/product';
import { useProductsStore } from '@/lib/context/products-store';
import { formatCategoryLabel, formatPrice } from '@/lib/utils/format';
import { RatingStars } from '@/components/RatingStars/RatingStars';
import { DeleteProductButton } from '@/components/DeleteProductButton/DeleteProductButton';
import { SkeletonGrid } from '@/components/StateViews/SkeletonGrid';
import styles from './ProductDetails.module.scss';

interface ProductDetailsProps {
  id: number;
  serverProduct: Product | null;
}

export function ProductDetails({ id, serverProduct }: ProductDetailsProps) {
  const { mergeProduct, isReady } = useProductsStore();
  const [activeImage, setActiveImage] = useState(0);

  if (!isReady) {
    return <SkeletonGrid count={1} />;
  }

  const product = mergeProduct(serverProduct, id);
  if (!product) {
    notFound();
  }

  const images = product.images.length > 0 ? product.images : [product.thumbnail];
  const currentImage = images[Math.min(activeImage, images.length - 1)] ?? product.thumbnail;

  return (
    <article className={styles.wrapper}>
      <Link href="/" className={styles.backLink}>
        ← Back to Products
      </Link>

      <div className={styles.layout}>
        <div className={styles.gallery}>
          <div className={styles.mainImageWrapper}>
            <Image
              src={currentImage || '/placeholder-product.svg'}
              alt={product.title}
              fill
              sizes="(min-width: 1024px) 40vw, 90vw"
              className={styles.mainImage}
              priority
            />
          </div>
          {images.length > 1 && (
            <div className={styles.thumbRow} role="tablist" aria-label="Product images">
              {images.map((src, index) => (
                <button
                  key={src + index}
                  type="button"
                  role="tab"
                  aria-selected={index === activeImage}
                  aria-label={`Show image ${index + 1} of ${images.length}`}
                  className={styles.thumbButton}
                  data-active={index === activeImage}
                  onClick={() => setActiveImage(index)}
                >
                  <Image src={src} alt="" fill sizes="80px" className={styles.thumbImage} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.info}>
          <span className={styles.category}>{formatCategoryLabel(product.category)}</span>
          <h1 className={styles.title}>{product.title}</h1>

          <div className={styles.ratingRow}>
            <RatingStars rating={product.rating} reviewCount={product.reviews.length} />
            <span className={styles.stock} data-low={product.stock <= 5 && product.stock > 0} data-out={product.stock === 0}>
              {product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`}
            </span>
          </div>

          <p className={styles.price}>
            {formatPrice(product.price * (1 - product.discountPercentage / 100))}
            {product.discountPercentage > 0 && (
              <span className={styles.originalPrice}>{formatPrice(product.price)}</span>
            )}
          </p>

          <p className={styles.description}>{product.description}</p>

          <dl className={styles.specList}>
            {product.brand && (
              <div className={styles.specRow}>
                <dt>Brand</dt>
                <dd>{product.brand}</dd>
              </div>
            )}
            <div className={styles.specRow}>
              <dt>SKU</dt>
              <dd>{product.sku}</dd>
            </div>
            <div className={styles.specRow}>
              <dt>Minimum order</dt>
              <dd>{product.minimumOrderQuantity} unit(s)</dd>
            </div>
            <div className={styles.specRow}>
              <dt>Warranty</dt>
              <dd>{product.warrantyInformation}</dd>
            </div>
            <div className={styles.specRow}>
              <dt>Shipping</dt>
              <dd>{product.shippingInformation}</dd>
            </div>
            <div className={styles.specRow}>
              <dt>Return policy</dt>
              <dd>{product.returnPolicy}</dd>
            </div>
          </dl>

          <div className={styles.actions}>
            <Link href={`/products/${product.id}/edit`} className={styles.editLink}>
              Edit product
            </Link>
            <DeleteProductButton productId={product.id} productTitle={product.title} redirectTo="/" />
          </div>
        </div>
      </div>

      {product.reviews.length > 0 && (
        <section className={styles.reviews} aria-labelledby="reviews-heading">
          <h2 id="reviews-heading">Customer reviews</h2>
          <ul className={styles.reviewList}>
            {product.reviews.map((review, index) => (
              <li key={index} className={styles.reviewItem}>
                <div className={styles.reviewHeader}>
                  <span className={styles.reviewerName}>{review.reviewerName}</span>
                  <RatingStars rating={review.rating} size="sm" />
                </div>
                <p className={styles.reviewComment}>&ldquo;{review.comment}&rdquo;</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
