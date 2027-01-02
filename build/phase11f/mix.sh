#!/bin/sh
set -eu
cd "$(dirname "$0")"
# Keep the original H.264 streams in both layouts. Use one shared stereo master.
ffmpeg -v error -y -i "$1" -i "$2" -filter_complex "
[0:a]highpass=f=75,acompressor=threshold=0.05:ratio=3:attack=6:release=110,loudnorm=I=-16:TP=-2.5:LRA=6,aresample=48000[voice];
[1:a]asetrate=36000,aresample=48000,atrim=duration=26,afade=t=out:st=24:d=2,volume=-9dB[music];
[voice][music]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.79:level=false:latency=1[out]" -map '[out]' -c:a aac -b:a 256k audio/mix.m4a
for shape in wide portrait; do
  ffmpeg -v error -y -i "../send2note-$shape.mp4" -i audio/mix.m4a -map 0:v -map 1:a -c copy -movflags +faststart "../send2note-mix-$shape.mp4"
done
