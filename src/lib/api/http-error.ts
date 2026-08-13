/**
 * Typed error thrown by the API client so calling code (hooks, components,
 * error boundaries) can branch on `status` instead of parsing error strings.
 */
export class HttpError extends Error {
  public readonly status: number;
  public readonly url: string;

  constructor(message: string, status: number, url: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.url = url;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }
}
