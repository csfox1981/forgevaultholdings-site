import { serveVideo } from './serve-video.mjs';
import { record } from './metrics.mjs';
import videos from './build/phase7/videos.json';

// Workers Static Assets ignores Range. Only the video paths need byte slicing.
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/events') return record(request, env);
    if (url.pathname.startsWith('/promo/') || url.pathname.startsWith('/assets/vid/')) {
      if (url.pathname.endsWith('.mp4')) return serveVideo(request, env, ctx, videos[url.pathname]);
    }
    return env.ASSETS.fetch(request);
  }
};
