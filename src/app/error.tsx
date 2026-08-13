'use client';

import { useEffect } from 'react';
import { ErrorState } from '@/components/StateViews/ErrorState';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Listing page error:', error);
  }, [error]);

  return (
    <ErrorState
      title="We couldn't load the catalog"
      description="There was a problem reaching the product API. Please check your connection and try again."
      onRetry={reset}
    />
  );
}
