// Accept only fixed, low-cardinality values. Never store the raw request.
const events = new Set(['visit','home','why','bioprint','workshop','hall','portfolio','demo',
  'contact','demo_action','tour_start','tour_end','bioprint_click','email_click','demo_copied','about']);

export async function record(request, env) {
  const url = new URL(request.url);
  const reply = status => new Response(null,{status,headers:{'Cache-Control':'no-store'}});
  if (request.method !== 'POST') return reply(405);
  if (request.headers.get('Origin') !== url.origin || url.search) return reply(403);
  if (request.headers.get('Sec-GPC') === '1' || request.headers.get('DNT') === '1') return reply(204);
  const length = Number(request.headers.get('Content-Length'));
  if (!length || length > 64 || !/^text\/plain(;|$)/i.test(request.headers.get('Content-Type'))) return reply(400);
  const fields = (await request.text()).split('/');
  const [event, layout, mode] = fields;
  if (fields.length !== 3 || !events.has(event) || !['compact','wide'].includes(layout) ||
      !['cinematic','reading'].includes(mode)) return reply(400);
  if (['forgevaultholdings.com','www.forgevaultholdings.com'].includes(url.hostname)) {
    env.METRICS.writeDataPoint({indexes:[event], blobs:[event,layout,mode], doubles:[1]});
  }
  return reply(204);
}
