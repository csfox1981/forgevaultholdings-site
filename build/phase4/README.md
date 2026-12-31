# BioPrint hybrid

The shipped clip in site/assets/vid/bioprint.mp4 is the approved hybrid.
The standard build/10_render.sh encode uses the unblended master. Restore
the approved clip from Git after a general encode if keeping this cut.

The local comparison tools use ignored masters and encodes in build/.
Keep leg_bioprint.mp4 and phase4_bioprint_master.mp4 (Seedance 2.6 Flash,
1080p, eight seconds, silent, using bioprint.txt and the original BioPrint
and workshop starting frames). The original web clip can be recovered with
`git show da03c2f:site/assets/vid/bioprint.mp4 > build/phase4_bioprint_original.mp4`.

From the project root run `node build/phase4/blend.mjs` with FFmpeg installed.
It expects a new output path at build/phase4_bioprint_hybrid.mp4 and refuses
to overwrite an existing file. Frames 64–151 contain the composite.
Run `python3 build/phase4/check.py` for boundary comparisons and
`python3 build/phase4/preview.py` for the local review on port 4323.
The review also needs phase4_bioprint_web.mp4, the standalone test encode.
