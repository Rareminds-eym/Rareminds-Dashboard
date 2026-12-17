/**
 * Local-only R2 media server for Wrangler dev (`http://127.0.0.1:8788/media/<key>`).
 * In production, media is served directly from `https://media.rareminds.in/<key>`.
 */
export async function onRequestGet({ request, env, params }) {
  const url = new URL(request.url);
  if (url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
    return new Response('Not found', { status: 404 });
  }

  const bucket = env.R2;
  if (!bucket) {
    return new Response('R2 binding unavailable', { status: 500 });
  }

  const rawPath = Array.isArray(params.path) ? params.path.join('/') : params.path;
  if (!rawPath) {
    return new Response('Missing media key', { status: 400 });
  }

  const key = decodeURIComponent(rawPath);
  const object = await bucket.get(key);
  if (!object) {
    return new Response('Media not found', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Cache-Control', 'public, max-age=60');

  return new Response(object.body, { headers });
}
