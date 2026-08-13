import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductById } from '@/lib/api/products.service';
import { ProductDetails } from '@/components/ProductDetails/ProductDetails';
import { formatCategoryLabel } from '@/lib/utils/format';

interface ProductPageProps {
  params: { id: string };
}

export const dynamic = 'force-dynamic';

function parseProductId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const id = parseProductId(params.id);
  if (id === null) {
    return { title: 'Product not found' };
  }

  const product = await getProductById(id);
  if (!product) {
    return { title: 'Product not found' };
  }

  const description = product.description.length > 155 ? `${product.description.slice(0, 152)}…` : product.description;

  return {
    title: product.title,
    description,
    alternates: { canonical: `/products/${product.id}` },
    openGraph: {
      title: product.title,
      description,
      images: product.thumbnail ? [{ url: product.thumbnail }] : undefined,
      type: 'website',
    },
    other: {
      'product:category': formatCategoryLabel(product.category),
    },
  };
}

/**
 * Details page — Server Component. Validates the id shape server-side
 * (non-numeric or non-positive ids 404 immediately) then fetches the
 * product. Rendering itself is delegated to the client `ProductDetails`
 * component, which reconciles the server result with any local
 * create/edit/delete overlay before deciding whether to actually show a
 * 404 (see that file for why).
 */
export default async function ProductPage({ params }: ProductPageProps) {
  const id = parseProductId(params.id);
  if (id === null) {
    notFound();
  }

  const product = await getProductById(id);

  return (
    <>
      {product && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Product',
              name: product.title,
              description: product.description,
              image: product.images,
              sku: product.sku,
              brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
              category: formatCategoryLabel(product.category),
              aggregateRating:
                product.reviews.length > 0
                  ? {
                      '@type': 'AggregateRating',
                      ratingValue: product.rating,
                      reviewCount: product.reviews.length,
                    }
                  : undefined,
              offers: {
                '@type': 'Offer',
                priceCurrency: 'USD',
                price: product.price,
                availability:
                  product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
              },
            }),
          }}
        />
      )}
      <ProductDetails id={id} serverProduct={product} />
    </>
  );
}
