import type { Metadata, Viewport } from 'next';
import { Header } from '@/components/Header/Header';
import { Footer } from '@/components/Footer/Footer';
import { ToastViewport } from '@/components/Toast/ToastViewport';
import { ToastProvider } from '@/lib/context/toast-context';
import { ProductsStoreProvider } from '@/lib/context/products-store';
import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';
import '@/styles/globals.scss';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Product Catalog',
    template: '%s | Product Catalog',
  },
  description:
    'Browse, search, and manage a live product catalog — search by title, filter by category, sort by price or rating, and manage full CRUD operations.',
  applicationName: 'Product Catalog',
  keywords: ['product catalog', 'ecommerce', 'Next.js', 'product listing', 'inventory'],
  openGraph: {
    type: 'website',
    siteName: 'Product Catalog',
    title: 'Product Catalog',
    description: 'Browse, search, and manage a live product catalog.',
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Product Catalog',
    description: 'Browse, search, and manage a live product catalog.',
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: '/favicon.svg',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1d4ed8',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ToastProvider>
          <ProductsStoreProvider>
            <Header />
            <main id="main-content" className="container" style={{ paddingBlock: '2rem', minHeight: '60vh' }}>
              <ErrorBoundary>{children}</ErrorBoundary>
            </main>
            <Footer />
            <ToastViewport />
          </ProductsStoreProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
