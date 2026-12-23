import { error, json } from './response.mjs';

export async function contact(request, env, url) {
  if (request.headers.get('Origin') !== url.origin) return error('invalid_origin', 403);
  const reader = request.body?.getReader();
  if (!reader) return error('invalid_contact', 400);
  const decoder = new TextDecoder();
  let text = '', bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 16384) { await reader.cancel(); return error('payload_too_large', 413); }
    text += decoder.decode(value, { stream: true });
  }
  let data;
  try { data = JSON.parse(text + decoder.decode()); } catch { return error('invalid_contact', 400); }
  const field = key => typeof data?.[key] === 'string' ? data[key].trim() : '';
  const email = field('email'), name = field('name'), message = field('message');
  const submission = field('submission_id') || crypto.randomUUID();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message || message.length > 4000 || name.length > 100 || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(submission)) return error('invalid_contact', 400);
  const payload = JSON.stringify({ name, email, message, submission_id: submission });
  const now = Date.now();
  const source = `${Math.floor(now / 86400000)}:${request.headers.get('CF-Connecting-IP') || 'local'}`;
  const hex = buffer => Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('');
  const sourceBucket = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(source)));
  const id = 'msg_' + hex(crypto.getRandomValues(new Uint8Array(8)));
  try {
    const db = env.DB;
    const [, found] = await db.batch([
      db.prepare(`INSERT INTO shipsite_contact_messages (id,path,payload,created_at,submission_id,source_bucket)
        SELECT ?, '/contact/', ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM shipsite_contact_messages WHERE source_bucket = ? AND created_at > ?) < 5
        ON CONFLICT(submission_id) DO NOTHING`).bind(id, payload, new Date(now).toISOString(), submission, sourceBucket, sourceBucket, new Date(now - 3600000).toISOString()),
      db.prepare('SELECT payload FROM shipsite_contact_messages WHERE submission_id = ?').bind(submission),
    ]);
    if (!found.results[0]) return error('rate_limited', 429);
    if (found.results[0].payload !== payload) return error('submission_conflict', 409);
    return json({ received: true });
  } catch { return error('contact_unavailable', 503); }
}
