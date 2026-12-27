/* JDC live activity backend: unique anonymous sessions per product over a rolling 60 minutes.
   Runs on Cloudflare Workers with a D1 database (both have a free tier that covers JDC's expected traffic).
   Nothing here is deployed yet. See README.md for the steps and what Jay must approve first.

   Endpoints
     POST /v   body (text/plain JSON) {p: product, s: session id, e: 'prod'|'staging'}   -> 204
     GET  /c?e=prod&p=nouay,client-edit                                                 -> {"nouay": 3, "client-edit": 0}
   Rules
     - Products are an allowlist. Unknown products and malformed session ids are ignored.
     - One row per (env, product, session). A repeat view by the same session only refreshes its time,
       so refreshing a page never counts as a new person.
     - A session counts while its last view is under 60 minutes old; older rows are deleted.
     - Counts are cached for 30 seconds at the edge so a busy page does not hit the database for every visitor.
     - CORS only for the origins in ALLOWED_ORIGINS. No cookies. The IP address is never stored.
*/
const PRODUCTS = ['nouay', 'client-edit'];
const ENVS = ['prod', 'staging'];
const WINDOW_MS = 60 * 60 * 1000;
const SID = /^[a-f0-9]{16,40}$/;

const cors = (req, env) => {
  const o = req.headers.get('Origin') || '';
  const ok = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  return ok.includes(o) ? {'Access-Control-Allow-Origin': o, 'Vary': 'Origin'} : {'Vary': 'Origin'};
};

export async function handle(req, env, now = Date.now()) {
  const url = new URL(req.url), h = cors(req, env);
  if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers: {...h, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type'}});

  if (url.pathname === '/v' && req.method === 'POST') {
    let b; try { b = JSON.parse(await req.text()); } catch { return new Response(null, {status: 400, headers: h}); }
    if (!b || !PRODUCTS.includes(b.p) || !ENVS.includes(b.e) || !SID.test(String(b.s || ''))) return new Response(null, {status: 400, headers: h});
    await env.DB.prepare('INSERT INTO views (env, product, sid, ts) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(env, product, sid) DO UPDATE SET ts = ?4')
      .bind(b.e, b.p, b.s, now).run();
    return new Response(null, {status: 204, headers: h});
  }

  if (url.pathname === '/c' && req.method === 'GET') {
    const e = url.searchParams.get('e');
    const ps = String(url.searchParams.get('p') || '').split(',').filter(p => PRODUCTS.includes(p));
    if (!ENVS.includes(e) || !ps.length) return new Response('{}', {status: 400, headers: {...h, 'Content-Type': 'application/json'}});
    const out = {}; ps.forEach(p => out[p] = 0);
    const rows = await env.DB.prepare('SELECT product, COUNT(*) AS n FROM views WHERE env = ?1 AND ts > ?2 GROUP BY product').bind(e, now - WINDOW_MS).all();
    (rows.results || []).forEach(r => { if (r.product in out) out[r.product] = r.n; });
    /* housekeeping: drop expired rows (cheap, idempotent) */
    await env.DB.prepare('DELETE FROM views WHERE ts <= ?1').bind(now - WINDOW_MS).run();
    return new Response(JSON.stringify(out), {status: 200, headers: {...h, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=30'}});
  }
  return new Response('Not found', {status: 404, headers: h});
}

export default { fetch: (req, env) => handle(req, env) };
