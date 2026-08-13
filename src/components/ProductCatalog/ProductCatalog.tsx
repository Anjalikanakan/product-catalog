'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Product } from '@/lib/types/product';
import { useProductsStore } from '@/lib/context/products-store';
import { useDebounce } from '@/lib/hooks/useDebounce';
import { formatCategoryLabel } from '@/lib/utils/format';
import { SearchBar } from '@/components/SearchBar/SearchBar';
import { FilterSelect } from '@/components/FilterSelect/FilterSelect';
import { ProductGrid } from '@/components/ProductGrid/ProductGrid';
import { Pagination } from '@/components/Pagination/Pagination';
import { EmptyState } from '@/components/StateViews/EmptyState';
import { Button } from '@/components/Button/Button';
import styles from './ProductCatalog.module.scss';

interface ProductCatalogProps {
  initialProducts: Product[];
}

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: 'default', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Rating: High to Low' },
  { value: 'rating-asc', label: 'Rating: Low to High' },
];

export function ProductCatalog({ initialProducts }: ProductCatalogProps) {
  const { mergeList } = useProductsStore();
  const products = useMemo(() => mergeList(initialProducts), [mergeList, initialProducts]);

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 300);
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('default');
  const [page, setPage] = useState(1);

  const categoryOptions = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category))).sort();
    return [
      { value: 'all', label: 'All Categories' },
      ...unique.map((slug) => ({ value: slug, label: formatCategoryLabel(slug) })),
    ];
  }, [products]);

  const filteredAndSorted = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    let result = products.filter((product) => {
      const matchesQuery = query.length === 0 || product.title.toLowerCase().includes(query);
      const matchesCategory = category === 'all' || product.category === category;
      return matchesQuery && matchesCategory;
    });

    if (sort !== 'default') {
      const [field, direction] = sort.split('-') as ['price' | 'rating', 'asc' | 'desc'];
      result = [...result].sort((a, b) => {
        const diff = a[field] - b[field];
        return direction === 'asc' ? diff : -diff;
      });
    }

    return result;
  }, [products, debouncedSearch, category, sort]);

  
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(
    () => filteredAndSorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filteredAndSorted, currentPage],
  );

  const hasActiveFilters = debouncedSearch.trim().length > 0 || category !== 'all';

  return (
    <section aria-labelledby="catalog-heading">
      <div className={styles.pageHeading}>
        <h1 id="catalog-heading">Product Catalog</h1>
        <p className={styles.subheading}>
          {products.length} products available — search, filter, and sort to find what you need.
        </p>
      </div>

      <div className={styles.toolbar}>
        <SearchBar value={searchInput} onChange={setSearchInput} />
        <div className={styles.selects}>
          <FilterSelect label="Category" value={category} options={categoryOptions} onChange={setCategory} />
          <FilterSelect label="Sort by" value={sort} options={SORT_OPTIONS} onChange={setSort} />
        </div>
      </div>

      <p className={styles.resultCount} aria-live="polite">
        {filteredAndSorted.length} result{filteredAndSorted.length === 1 ? '' : 's'}
      </p>

      {filteredAndSorted.length === 0 ? (
        <EmptyState
          title="No products found"
          description={
            hasActiveFilters
              ? "Try a different search term or clearing your filters."
              : 'There are no products in the catalog yet.'
          }
          action={
            hasActiveFilters ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearchInput('');
                  setCategory('all');
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <ProductGrid products={paginated} />
          <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </section>
  );
}
