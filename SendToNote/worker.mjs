import { serveVideo } from '../serve-video.mjs';
import {count, optedOut, record} from './counts.mjs';
const reply = (status, message) => Response.json({message}, {
  status, headers: {'Cache-Control': 'no-store'}
});

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/' && ['www.send2note.com', 'sendtonote.com', 'www.sendtonote.com'].includes(url.hostname)) {
      return Response.redirect('https://send2note.com/' + url.search, 308);
    }
    if (url.pathname.startsWith('/promo/') && url.pathname.endsWith('.mp4')) return serveVideo(request, env, ctx);
    if (url.pathname === '/api/count') return record(request, env, ctx);
    if (url.pathname !== '/api/beta') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return reply(405, 'POST required.');
    const origin = request.headers.get('Origin');
    if (origin && origin !== url.origin) return reply(403, 'Use the form on this site.');
    if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json')
      return reply(415, 'JSON required.');
    if (Number(request.headers.get('Content-Length') ?? Infinity) > 2048)
      return reply(413, 'Request too large.');
    const ok = () => reply(200, 'Request received. We’ll email you if a spot opens up.');
    const entry = optedOut(request) ? null : request.headers.get('X-Beta-Entry');
    function outcome(event, response) {
      if (entry) {
        count(env,ctx,event,entry);
        if (event === 'new') count(env,ctx,'assisted',request.headers.get('X-Beta-Demo'));
      }
      return response;
    }
    try {
      const limit = await env.SIGNUPS.limit({key: request.headers.get('cf-connecting-ip') || 'local'});
      if (!limit.success) return outcome('limited',reply(429, 'Please wait a minute and try again.'));
      const body = await request.json().catch(() => null);
      if (body?.website) return ok();
      const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email))
        return outcome('rejected',reply(400, 'Enter a valid email address.'));
      const example = body?.example ?? '';
      if (typeof example !== 'string' || example.length > 180)
        return outcome('rejected',reply(400, 'Use 180 characters or fewer for your answer.'));
      const result = await env.BETA.prepare('INSERT INTO beta_requests (email, example) VALUES (?, ?) ON CONFLICT(email) DO NOTHING')
        .bind(email, example.trim() || null).run();
      return outcome(result.meta.changes ? 'new' : 'repeat', ok());
    } catch {
      return outcome('unavailable',reply(503, 'We couldn’t save your request. Please try again later.'));
    }
  }
};
