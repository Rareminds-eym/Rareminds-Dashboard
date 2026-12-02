const R2_PUBLIC_PREFIX = 'https://media.rareminds.in/';

/**
 * In local dev (localhost / 127.0.0.1), rewrite R2 public URLs to the local
 * Wrangler R2 media route so locally uploaded files render without touching
 * production Cloudflare R2. On qa / production, returns the URL unchanged.
 */
export function resolveGalleryMediaUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (typeof window === 'undefined') return url;

  const isLocal =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  if (isLocal && url.startsWith(R2_PUBLIC_PREFIX)) {
    const key = url.slice(R2_PUBLIC_PREFIX.length);
    return `${window.location.origin}/media/${key}`;
  }

  return url;
}
