#!/bin/bash
# Encode the approved web cuts (including the hybrid), never the raw render masters.
set -euo pipefail
cd "$(dirname "$0")/../site/assets/vid"
mkdir -p mobile portrait
for scene in forge vault bioprint workshop hall; do
  ffmpeg -v error -y -i "$scene.mp4" -an -vf 'scale=1280:720:flags=lanczos' \
    -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -g 8 -keyint_min 8 \
    -sc_threshold 0 -movflags +faststart "mobile/$scene.mp4"
  # Match the centered object-fit crop for screens up to 3:4.
  ffmpeg -v error -y -i "$scene.mp4" -an -vf 'scale=1280:720:flags=lanczos,crop=540:720' \
    -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -g 8 -keyint_min 8 \
    -sc_threshold 0 -movflags +faststart "portrait/$scene.mp4"
done
node ../../../build/phase7/version.mjs

# Reading mode needs the featured scene, while film playback needs its entrance.
mkdir -p ../reading
for scene in vault bioprint workshop hall; do
  cue=4
  if [[ "$scene" == bioprint ]]; then cue=5; fi
  ffmpeg -v error -y -ss "$cue" -i "$scene.mp4" -frames:v 1 \
    -vf 'scale=1280:720:flags=lanczos' -q:v 4 -update 1 "../reading/$scene.jpg"
done
