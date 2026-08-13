'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import styles from './Header.module.scss';

const NAV_LINKS = [
  { href: '/', label: 'Catalog' },
  { href: '/products/new', label: 'Add Product' },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <div className={clsx('container', styles.inner)}>
        <Link href="/" className={styles.logo} aria-label="Product Catalog — home">
          <span className={styles.logoMark} aria-hidden="true">
            ◆
          </span>
          Product Catalog
        </Link>

        <nav className={styles.nav} aria-label="Primary">
          <ul className={styles.navList}>
            {NAV_LINKS.map((link) => {
              const isActive = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={clsx(styles.navLink, isActive && styles.navLinkActive)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
