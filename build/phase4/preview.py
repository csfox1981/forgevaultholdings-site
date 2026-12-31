"""Serve a disposable copy of the development site with all three BioPrint cuts."""
import functools
import http.server
import shutil
import tempfile
from pathlib import Path

here = Path(__file__).resolve().parent
site = here.parents[1] / "site"
with tempfile.TemporaryDirectory(prefix="forge-review-") as tmp:
    root = Path(tmp)
    shutil.copytree(site, root / "film")
    film = root / "film"
    shutil.copyfile(here.parent / "phase4_bioprint_original.mp4", film / "assets/vid/bioprint.mp4")
    shutil.copyfile(here.parent / "phase4_bioprint_web.mp4", film / "assets/vid/test.mp4")
    shutil.copyfile(here.parent / "phase4_bioprint_hybrid.mp4", film / "assets/vid/hybrid.mp4")
    page = (film / "index.html").read_text()
    # The comparison uses the full-resolution cuts at every viewport width.
    page = page.replace("assets/vid/mobile/", "assets/vid/")
    # All cuts use the same timing. Leave the adjacent scenes available for seam checks.
    for name, clip in [("original", "bioprint"), ("test", "test"), ("hybrid", "hybrid")]:
        variant = page.replace("assets/vid/bioprint.mp4", f"assets/vid/{clip}.mp4")
        jump = """<script>
        window.addEventListener('load', () => {
          history.scrollRestoration = 'manual';
          const rail = document.querySelectorAll('.sw-route__dot');
          const section = Array.from(rail).find(dot => dot.getAttribute('aria-label') === 'BioPrint');
          section.click();
        });
        </script>"""
        (film / f"{name}.html").write_text(variant.replace("</body>", jump + "</body>"))
    shutil.copyfile(here / "review.html", root / "index.html")
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp)
    with http.server.ThreadingHTTPServer(("127.0.0.1", 4323), handler) as server:
        print("BioPrint review at http://127.0.0.1:4323/", flush=True)
        server.serve_forever()
