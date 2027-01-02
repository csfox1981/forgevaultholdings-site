// Only fixed labels cross the analytics boundary. Registration outcomes are server-only.
const entries = new Set(['direct','forge','header','hero','research','map','groups','footer']);
const events = new Set(['page','click','view','start','invalid','network_error','demo']);
export function optedOut(request) {
  return request.headers.get('Sec-GPC') === '1' || request.headers.get('DNT') === '1';
}

export function count(env, ctx, event, entry) {
  if (!entries.has(entry)) return;
  // A missing analytics migration or failed write must never interrupt registration.
  ctx.waitUntil((async () => {
    await env.BETA.prepare(`INSERT INTO beta_counts (day,event,entry)
      VALUES (date('now'),?,?) ON CONFLICT(day,event,entry) DO UPDATE SET total=total+1`)
      .bind(event,entry).run();
  })().catch(() => console.warn('Beta counter unavailable')));
}

export async function record(request, env, ctx) {
  const respond = status => new Response(null,{status,headers:{'Cache-Control':'no-store'}});
  const url = new URL(request.url);
  if (request.method !== 'POST') return respond(405);
  if (request.headers.get('Origin') !== url.origin || url.search) return respond(403);
  if (optedOut(request)) return respond(204);
  const size = Number(request.headers.get('Content-Length'));
  if (!size || size > 40 || !/^text\/plain(;|$)/i.test(request.headers.get('Content-Type'))) return respond(400);
  const fields = (await request.text()).split('/');
  const [event,entry] = fields;
  if (fields.length !== 2 || !events.has(event) || !entries.has(entry)) return respond(400);
  const limit = await env.COUNTERS.limit({key: request.headers.get('cf-connecting-ip') || 'local'});
  if (!limit.success) return respond(429);
  count(env,ctx,event,entry);
  return respond(204);
}
