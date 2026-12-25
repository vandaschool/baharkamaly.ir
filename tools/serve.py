#!/usr/bin/env python3
"""پیش‌نمایش محلی با همان رفتار میزبان: /about.html به /about می‌رود و /about یا /about/ همان صفحه را می‌دهد.
اجرا:  python3 tools/serve.py [درگاه] [پوشه]"""
import http.server, pathlib, re, sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
ROOT = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else pathlib.Path(__file__).parent.parent).resolve()


class Host(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        path, _, query = self.path.partition("?")
        if path.endswith(".html"):
            self.send_response(301)
            self.send_header("Location", re.sub(r"/index$", "", path[:-5]) or "/")
            self.send_header("Content-Length", "0")
            return self.end_headers()
        page = ROOT / (path.strip("/") + ".html")
        if path != "/" and page.is_file(): self.path = "/" + page.relative_to(ROOT).as_posix()
        super().do_GET()

    def send_error(self, code, *a, **k):
        if code != 404: return super().send_error(code, *a, **k)
        body = (ROOT / "404.html").read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Host).serve_forever()
