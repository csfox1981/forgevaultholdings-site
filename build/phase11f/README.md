# send2note promotional video

Local review only. The 26-second silent cuts use the official SVG and fictional laptop research. The panels illustrate the product flow with motion graphics. They contain no account screenshots.

The original opening uses site/assets/vid/workshop.mp4 from 2.8 seconds (Higgsfield job 0a69c752-5694-4463-8f6b-d4eef61d30fd). The alternate uses build/send2note-opening.mp4 (Higgsfield job 31e6be08-2ce9-49a3-af21-92358013d53b, Seedance 2.6 Flash, 1080p, 16:9, 5 seconds, audio off, prompt in opening.txt). Save a local copy of the opening before clearing build outputs.

Run from the repository root on Apple Silicon with Python 3, Homebrew Cairo, librsvg and FFmpeg installed. No generation API calls are made during rendering.

```sh
for source in workshop laptops; do
  prefix=""
  if [ "$source" = workshop ]; then prefix="workshop-"; fi
  python3 -B build/phase11f/render.py "--$source"
  python3 -B build/phase11f/render.py "--$source" --portrait
  for shape in wide portrait; do
    stem="build/send2note-${prefix}${shape}"
    ffmpeg -v error -ss 2.8 -i "$stem.mp4" -frames:v 1 -y "$stem.png"
  done
done
sh build/phase11f/mix.sh audio/music-26s-b6692e2c8df8.wav audio/music-26s-8030e043342e.wav
node build/phase11f/preview.mjs
```

Open http://127.0.0.1:8799/ to compare the narrated laptop cuts with their silent originals. The loopback server serves only the review page, wordmark, previews and their posters.

The mix uses local Sound narration and an original instrumental from Sound. Keep the audio folder private. The first argument to mix.sh is the dry narration and the second is the 48 kHz score, both relative to build/phase11f. The mix stretches the score to carry the final chord through the invitation and preserves the original video streams.

## Site integration

After mixing, run `sh build/phase11f/publish-local.sh` from the repository root. This copies the two MP4s, synchronizes the player and captions from site/promo to SendToNote/public/promo and regenerates the byte counts used for seeking. This script only writes local files. With both local Workers running, use `node build/phase11f/check.mjs` to verify parity and partial responses.

For the initial development review, Chrome opened both layouts on demand, restored focus after Escape, followed the beta links, displayed captions and recovered after an interrupted request. The Forge Vault guided demo still opened separately. Safari on iPhone 17e Simulator (iOS 26.3) and Chrome on Android Emulator (API 36) played the portrait cut. Android Back dismissed the player and the Forge Vault player linked to the local beta form. No production, installed-mode, physical device or screen-reader checks were performed. For future edits check both players with a previous YouTube example open, subtitles enabled and network failures simulated.

## Social image

Run `node build/phase11f/social.mjs` with librsvg, Georgia and Avenir Next available. The source uses the generated library illustration, plus the current public wordmark and bookmark SVGs. The exported PNG is served from the marketing site. For new published versions change the filename in the renderer, metadata and local allowlist to avoid stale link caches.

With the review server running, visit http://127.0.0.1:8799/share for wide and narrow examples drawn from the local Open Graph tags. These are simulations. Verify third-party crawler previews after deployment.
