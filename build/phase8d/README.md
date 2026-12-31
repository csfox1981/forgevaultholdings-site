# Closing forge

Higgsfield Seedance 2.6 Flash job 9306382f-b62d-48be-bafb-55a1a563e81c
used the first frame of site/assets/vid/forge.mp4 as both start and end,
with closing.txt, omni_reference, 16:9, 1080p, five seconds and audio off.
The original HEVC master is local and ignored by Git.

To rebuild from the downloaded master at build/closing_master.mp4, run
`bash build/phase8d/encode.sh` in the project root. This also updates
version URLs and the Worker range manifest. Keep the separate normal-speed
loop out of the scroll player and the five-scene mobile encoding script.
