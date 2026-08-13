'use client';

import clsx from 'clsx';
import { Button } from '@/components/Button/Button';
import styles from './Pagination.module.scss';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const windowSize = 5;
  const start = Math.max(1, Math.min(page - Math.floor(windowSize / 2), totalPages - windowSize + 1));
  const pages = Array.from({ length: Math.min(windowSize, totalPages) }, (_, i) => start + i).filter(
    (p) => p >= 1 && p <= totalPages,
  );

  return (
    <nav className={styles.nav} aria-label="Pagination">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        aria-label="Go to previous page"
      >
        Prev
      </Button>

      <ul className={styles.list}>
        {start > 1 && (
          <>
            <li>
              <button type="button" className={styles.pageButton} onClick={() => onPageChange(1)}>
                1
              </button>
            </li>
            {start > 2 && <li className={styles.ellipsis} aria-hidden="true">…</li>}
          </>
        )}

        {pages.map((p) => (
          <li key={p}>
            <button
              type="button"
              className={clsx(styles.pageButton, p === page && styles.pageButtonActive)}
              aria-current={p === page ? 'page' : undefined}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          </li>
        ))}

        {start + pages.length - 1 < totalPages && (
          <>
            {start + pages.length - 1 < totalPages - 1 && (
              <li className={styles.ellipsis} aria-hidden="true">…</li>
            )}
            <li>
              <button type="button" className={styles.pageButton} onClick={() => onPageChange(totalPages)}>
                {totalPages}
              </button>
            </li>
          </>
        )}
      </ul>

      <Button
        variant="secondary"
        size="sm"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Go to next page"
      >
        Next
      </Button>
    </nav>
  );
}
