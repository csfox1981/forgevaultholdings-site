// Only fixed labels cross the analytics boundary. Registration outcomes are server-only.
const entries = new Set(['direct','forge','header','hero','research','map','groups','footer']);
const events = new Set(['page','click','view','start','invalid','network_error','demo']);
const localDemos = new Set(['video','save']);
const forgeDemos = new Set(['forge_video','forge_tour']);
const milestones = new Set(['demo_start','demo_end']);
export function isDemo(key) {
  return localDemos.has(key) || forgeDemos.has(key);
}
export function optedOut(request) {
  return request.headers.get('Sec-GPC') === '1' || request.headers.get('DNT') === '1';
}

export function count(env, ctx, event, entry) {
  if (milestones.has(event) || event === 'assisted') {
    if (!isDemo(entry)) return;
  } else if (!entries.has(entry)) return;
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
  const origin = request.headers.get('Origin');
  const forge = url.origin === 'https://send2note.com'
    ? ['https://forgevaultholdings.com','https://www.forgevaultholdings.com'].includes(origin)
    : url.hostname === '127.0.0.1' && origin === 'http://127.0.0.1:4325';
  if ((!forge && origin !== url.origin) || url.search) return respond(403);
  if (optedOut(request)) return respond(204);
  const size = Number(request.headers.get('Content-Length'));
  if (!size || size > 40 || !/^text\/plain(;|$)/i.test(request.headers.get('Content-Type'))) return respond(400);
  const fields = (await request.text()).split('/');
  const [event,entry] = fields;
  const valid = milestones.has(event)
    ? (forge ? forgeDemos : localDemos).has(entry)
    : !forge && events.has(event) && entries.has(entry);
  if (fields.length !== 2 || !valid) return respond(400);
  const limit = await env.COUNTERS.limit({key: request.headers.get('cf-connecting-ip') || 'local'});
  if (!limit.success) return respond(429);
  count(env,ctx,event,entry);
  return respond(204);
}
