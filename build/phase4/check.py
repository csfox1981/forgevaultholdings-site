"""Compare each cut's boundary frames with the adjoining web videos."""
from pathlib import Path
import math
import subprocess

build = Path(__file__).resolve().parent.parent
vid = build.parent / "site/assets/vid"


def frame(path, last=False):
    count = int(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
        "stream=nb_frames", "-of", "csv=p=0", path
    ]))
    index = count - 1 if last else 0
    return subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", path, "-vf",
        f"select=eq(n\\,{index}),scale=480:270", "-frames:v", "1",
        "-pix_fmt", "gray", "-f", "rawvideo", "-"
    ])


def rms(a, b):
    assert len(a) == len(b) == 480 * 270
    return math.sqrt(sum((x-y)**2 for x,y in zip(a,b)) / len(a))


vault, workshop = frame(vid / "vault.mp4", True), frame(vid / "workshop.mp4")
for clip in [build / "phase4_bioprint_original.mp4", build / "phase4_bioprint_web.mp4", build / "phase4_bioprint_hybrid.mp4"]:
    if clip.exists():
        print(f"{clip.name} · 8-bit grayscale RMS difference · "
              f"entrance {rms(vault, frame(clip)):.2f} · exit {rms(frame(clip, True), workshop):.2f}")
