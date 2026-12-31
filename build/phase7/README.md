# Mobile video review

Run these commands from the repository root in separate terminals with Node 22 and Python 3.

```sh
npx wrangler@4.114.0 dev --local --ip 127.0.0.1 --port 4325
python3 build/phase7/preview.py
```

Open http://127.0.0.1:4324/ to compare a snapshot of local master taken at server startup with the development site. The comparison disables browser caching for repeatable transfer measurements. It displays cumulative MP4 response sizes, including new variants after rotation. Reload for a fresh run. Use http://127.0.0.1:4325/ directly for cache testing and run `node build/phase7/check.mjs` while Wrangler is running.

The player uses the center 540×720 crop on mobile viewports at or below a 3:4 width-to-height ratio. Wider mobile viewports use 1280×720. Each active clip still loads fully for local seeking. Only video paths invoke the Worker. It handles single byte ranges and sets a one-year immutable cache lifetime for matching version URLs.

After replacing approved desktop videos, run `bash build/40_mobile.sh` to generate both mobile variants and refresh versions. When editing a single encoded asset directly, run `node build/phase7/version.mjs` to update the HTML URLs and Worker size manifest together. Keep the HTML, manifest and videos in the same release.
