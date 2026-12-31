"""Serve a pinned production snapshot alongside the local Wrangler site."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from http.client import HTTPConnection
from pathlib import Path
import mimetypes
import subprocess
from urllib.parse import urlsplit

root = Path(__file__).resolve().parents[2]
def git(*args):
    return subprocess.check_output(['git', *args], cwd=root)

revision = git('rev-parse', 'master').decode().strip()
baseline = {name[5:]: git('show', revision + ':' + name)
            for name in git('ls-tree', '-r', '--name-only', revision, 'site').decode().splitlines()}

class Review(BaseHTTPRequestHandler):
    def do_GET(self):
        path = urlsplit(self.path).path
        headers = {}
        status = 200
        if path == '/':
            data = Path(__file__).with_name('review.html').read_bytes().replace(b'REVISION', revision[:7].encode())
            mime = 'text/html'
        elif path.startswith('/production/'):
            name = path[len('/production/'):] or 'index.html'
            if name not in baseline:
                return self.send_error(404)
            data = baseline[name]
            mime = mimetypes.guess_type(name)[0]
        elif path.startswith('/development/'):
            conn = HTTPConnection('127.0.0.1', 4325, timeout=15)
            try:
                conn.request('GET', self.path[len('/development'):], headers={
                    k: v for k, v in self.headers.items() if k.lower() in ('range', 'if-range')})
                response = conn.getresponse()
                data = response.read()
                status = response.status
                mime = response.getheader('Content-Type')
                headers = {k:v for k,v in response.getheaders() if k.lower() in ('content-range','accept-ranges')}
            finally:
                conn.close()
        else:
            return self.send_error(404)
        self.send_response(status)
        self.send_header('Content-Type', mime or 'application/octet-stream')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        for k,v in headers.items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

ThreadingHTTPServer(('127.0.0.1', 4324), Review).serve_forever()
