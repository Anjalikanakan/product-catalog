import { HttpError } from './http-error';

/**
 * Base URL for the public REST API. Falls back to the live DummyJSON
 * endpoint suggested in the assessment brief so the app works out of the
 * box with zero configuration, while still being overridable via env var.
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, '') ?? 'https://dummyjson.com';

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  /** Next.js data-cache revalidation window, in seconds. */
  revalidateSeconds?: number;
  /** Opt out of the Next.js data cache entirely (e.g. for mutations). */
  noStore?: boolean;
}

/**
 * Thin, isolated fetch wrapper. This is the ONLY place in the codebase that
 * calls `fetch` against the products API — every component and hook goes
 * through the service layer in `products.service.ts`, which in turn goes
 * through here. Centralising it means auth headers, base URL changes,
 * caching strategy and error normalisation only ever need to change once.
 */
export async function apiFetch<TResponse>(
  path: string,
  { body, revalidateSeconds, noStore, headers, ...init }: RequestOptions = {},
): Promise<TResponse> {
  const url = `${API_BASE_URL}${path}`;

  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    // Next.js extended fetch cache options — enables ISR-style caching for
    // reads while mutations explicitly opt out via `noStore`.
    ...(noStore
      ? { cache: 'no-store' as const }
      : revalidateSeconds !== undefined
        ? { next: { revalidate: revalidateSeconds } }
        : {}),
  });

  if (!response.ok) {
    let message = response.statusText || 'Request failed';
    try {
      const errorBody = (await response.json()) as { message?: string };
      message = errorBody.message ?? message;
    } catch {
      // Response body wasn't JSON — fall back to statusText.
    }
    throw new HttpError(message, response.status, url);
  }

  // Some mock endpoints (e.g. DELETE) may return an empty body.
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as TResponse;
}
