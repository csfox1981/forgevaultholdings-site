#!/bin/bash
# The silent Higgsfield closing loop plays at normal speed, independently of the scroll track.
set -euo pipefail
cd "$(dirname "$0")/../.."
for variant in closing mobile/closing; do
  filter="scale=1280:720:flags=lanczos"
  if [[ "$variant" == mobile/* ]]; then filter="$filter,crop=720:720"; fi
  ffmpeg -v error -y -i build/closing_master.mp4 -an -vf "$filter" -c:v libx264 \
    -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart "site/assets/vid/$variant.mp4"
done
node build/phase7/version.mjs
