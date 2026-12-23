const limits = new Map();
const minute = 60_000;
const maxBytes = 4096;
const propertyNames = new Set(['probe', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'tool', 'tool_id', 'format', 'plan', 'tier', 'surface', 'placement', 'cta', 'duration', 'duration_ms', 'error_code', 'reason', 'period', 'source', 'action', 'provider', 'offer', 'test', 'amount_usd', 'order_id']);

export async function events(request, env, url) {
  const reply = (error, status) => Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return reply('invalid_origin', 403);
  if (!request.body || Number(request.headers.get('content-length')) > maxBytes) return reply('invalid_event', 400);
  let payload;
  try {
    const reader = request.body.getReader();
    const decoder = new TextDecoder();
    let bytes = 0;
    let text = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) { await reader.cancel(); return reply('invalid_event', 400); }
      text += decoder.decode(value, { stream: true });
    }
    payload = JSON.parse(text + decoder.decode());
  } catch { return reply('invalid_event', 400); }
  const { name, path, props = {} } = payload ?? {};
  if (typeof name !== 'string' || !/^[a-z][a-z0-9_]{1,39}$/.test(name) || ['purchase', 'refund'].includes(name) ||
      typeof path !== 'string' || !/^\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]*$/.test(path) || path.length > 200 ||
      !props || typeof props !== 'object' || Array.isArray(props)) return reply('invalid_event', 400);
  // Contact's DB is intentionally not an event storage fallback.
  if (!env.EVENTS_DB) return reply('events_storage_unavailable', 503);
  const now = Date.now();
  const visit = (request.headers.get('x-shipsite-qa-visit') || request.headers.get('cf-connecting-ip') || 'unknown').slice(0, 128);
  const previous = limits.get(visit);
  const count = previous && now - previous.start < minute ? previous.count : 0;
  if (count >= 120) return reply('rate_limited', 429);
  if (limits.size >= 4096 && !previous) {
    for (const [key, entry] of limits) if (now - entry.start >= minute) limits.delete(key);
    if (limits.size >= 4096) return reply('rate_limited', 429);
  }
  limits.set(visit, { start: count ? previous.start : now, count: count + 1 });
  const clean = Object.fromEntries(Object.entries(props).filter(([key, value]) => propertyNames.has(key) &&
    (typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value)) ||
      (typeof value === 'string' && /^[\w .:-]{1,80}$/.test(value)))).slice(0, 16));
  if (request.headers.get('x-shipsite-probe') === '1' || request.headers.has('x-shipsite-qa-visit') || clean.probe === 1) clean.probe = 1;
  const id = 'evt_' + Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, '0')).join('');
  try {
    await env.EVENTS_DB.prepare('INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, name, path, JSON.stringify(clean), new Date(now).toISOString(), '').run();
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  } catch { return reply('events_storage_unavailable', 503); }
}
