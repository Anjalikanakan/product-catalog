import { useEffect, useState } from 'react';

/**
 * Returns a debounced copy of `value`, updated only after `delayMs` of
 * inactivity. Used on the search input so filtering / re-renders don't fire
 * on every keystroke — a meaningful cost saver once the catalog is large.
 */
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
