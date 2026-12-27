// Per-isolate burst guard. Never persist network addresses.
const visits = new Map();
let minute = 0;
function limited(key) {
  const now = Math.floor(Date.now()/60000);
  if (now !== minute) { visits.clear(); minute = now; }
  const count = visits.get(key) || 0;
  if (count >= 90 || (!count && visits.size >= 10000)) return true;
  visits.set(key,count+1);
  return false;
}
const reply = status => new Response(null,{status,headers:{'Cache-Control':'no-store'}});
export async function recordEvent(request,env,url) {
  const h = request.headers;
  if (h.has('origin') && h.get('origin') !== url.origin) return reply(403);
  const qa = h.get('x-shipsite-qa-visit');
  if (limited(qa || h.get('cf-connecting-ip') || 'local')) return reply(429);
  if (Number(h.get('content-length')) > 4096) return reply(413);
  const body = await request.text();
  if (body.length > 4096) return reply(413);
  let data;
  try { data = JSON.parse(body); } catch { return reply(400); }
  const {name,path,props:raw} = data || {};
  if (typeof name !== 'string' || !/^[a-z][a-z0-9_]{1,39}$/.test(name) ||
      ['purchase','refund','checkout_started','checkout_completed'].includes(name) ||
      typeof path !== 'string' || !/^\/[a-z0-9_/-]{0,160}$/.test(path)) return reply(400);
  const props = {};
  for (const k of ['tool','tool_id','attempt_id','format','duration','source','placement','example','plan','utm_source','utm_medium','utm_campaign','utm_content']) {
    const v = raw?.[k];
    if (typeof v === 'number' || typeof v === 'boolean' || (typeof v === 'string' && /^[\w .:-]{1,80}$/.test(v))) props[k] = v;
  }
  if (raw?.probe || h.get('x-shipsite-probe') === '1' || h.has('x-shipsite-qa-visit')) props.probe = 1;
  const id = 'evt_' + crypto.randomUUID().replaceAll('-','').slice(0,16);
  try {
    await env.DB.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)')
      .bind(id,name,path,JSON.stringify(props),new Date().toISOString(),'').run();
    return reply(204);
  } catch { return reply(503); }
}
