import { recordEvent } from './events.mjs';
import { contact } from './contact.mjs';

const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const error = (code, status) => json({ error: code }, status);
export function api(request, env) {
  const url = new URL(request.url);
  const route = `${request.method} ${url.pathname}`;
  const navigate = request.headers.get('accept')?.includes('text/html');
  const back = (path) => Response.redirect(new URL(path, url), 302);
  switch (route) {
    case 'POST /api/_site/events': return recordEvent(request, env, url);
    case 'POST /api/_site/contact': return contact(request, env, url);
    case 'GET /api/auth/config': return json({ sign_in_ready: false });
    case 'GET /api/auth/google/start': return navigate ? back('/') : error('google_auth_not_configured', 409);
    case 'GET /api/auth/google/callback': return navigate ? back('/') : error('google_not_connected', 503);
    case 'GET /api/auth/me': return json({ signed_in: false, account: null });
    case 'POST /api/auth/logout': return request.headers.get('origin') === url.origin ? json({ signed_in: false }) : error('invalid_origin', 403);
    case 'GET /api/pay/checkout': return navigate ? back('/pricing/') : error('sales_paused', 409);
    case 'GET /api/pay/return': return navigate ? back('/pricing/') : error('order_not_found', 404);
    case 'GET /api/pay/portal': return navigate ? back('/pricing/') : error('waffo_not_connected', 503);
    case 'POST /api/pay/webhook': return error('waffo_not_connected', 503);
    case 'GET /api/pay/status': return json({ keysBound: false, mode: env.SHIPSITE_ENVIRONMENT === 'production' ? 'live' : 'test' });
    case 'GET /api/pay/plan': return json({ tier: 'free', single_clip_downloads_unlimited: true, pack_limit_monthly: 0, pack_remaining: 0, pack_resets_at: null, billing_period: null, paid_through: null, payment_connected: false, sales_open: false, checkout: null });
    default:
      if (/^(POST \/api\/packs\/[^/]+\/claim|GET \/api\/packs\/download\/[^/]+)$/.test(route)) return error('sign_in_required', 401);
      return error('not_found', 404);
  }
}
