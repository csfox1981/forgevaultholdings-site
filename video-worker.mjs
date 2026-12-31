import { record } from './metrics.mjs';
import videos from './build/phase7/videos.json';

// Workers Static Assets ignores Range. Only the video paths need byte slicing.
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/events') return record(request, env);
    if (!url.pathname.startsWith('/assets/vid/') || !url.pathname.endsWith('.mp4') ||
        !['GET', 'HEAD'].includes(request.method)) return env.ASSETS.fetch(request);

    const headers = new Headers(request.headers);
    const range = headers.get('Range');
    const validator = headers.get('If-Range');
    headers.delete('Range');
    headers.delete('If-Range');
    const asset = await env.ASSETS.fetch(new Request(request, { headers }));
    if (asset.status !== 200) return asset;

    const out = new Headers(asset.headers);
    const video = videos[url.pathname];
    if (video && video.version === url.searchParams.get('v')) {
      out.set('Cache-Control', 'public, max-age=31536000, immutable');
    }
    // The asset binding can omit Content-Length even when the client receives it.
    const size = Number(out.get('Content-Length') || video?.size);
    const full = () => new Response(asset.body, { headers: out });
    if (!size || out.has('Content-Encoding')) return full();
    out.set('Accept-Ranges', 'bytes');
    // Ignore malformed and multipart ranges. Only a matching strong ETag
    // permits a conditional partial response.
    const match = /^bytes=(\d*)-(\d*)$/i.exec(range);
    if (request.method !== 'GET' || !match || !(match[1] || match[2]) ||
        (validator && (validator.startsWith('W/') || validator !== out.get('ETag')))) return full();
    const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
    if (start > end) {
      ctx.waitUntil(asset.body.cancel());
      out.set('Content-Range', 'bytes */' + size);
      out.delete('Cache-Control');
      out.delete('Content-Length');
      return new Response(null, { status: 416, headers: out });
    }

    // Bound memory even for concurrent seeks. Stop reading at the last requested byte.
    const stream = new FixedLengthStream(end - start + 1);
    const writer = stream.writable.getWriter();
    ctx.waitUntil((async () => {
      let offset = 0;
      try {
        for await (const chunk of asset.body) {
          const next = offset + chunk.length;
          if (next > start) await writer.write(chunk.subarray(Math.max(0, start - offset), end + 1 - offset));
          if (next > end) break;
          offset = next;
        }
        await writer.close();
      } catch (error) {
        await writer.abort(error);
      }
    })());
    out.delete('Content-Length');
    out.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
    return new Response(stream.readable, { status: 206, headers: out });
  }
};
