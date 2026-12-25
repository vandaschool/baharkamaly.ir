#!/usr/bin/env python3
"""بازبینی سریع پیش از انتشار: لینک‌ها، لنگرها، تصویرها، عنوان و توضیح، نقشه سایت و هماهنگی بخش‌های مشترک.
اجرا:  python3 tools/check.py"""
import os, html.parser, json, pathlib, subprocess, sys, urllib.parse
ROOT = pathlib.Path(__file__).resolve().parent.parent
errors = []


class Page(html.parser.HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids, self.links, self.h1, self.title, self.desc, self._t, self.imgs = [], [], 0, "", "", False, []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"): self.ids.append(a["id"])
        if tag == "h1": self.h1 += 1
        if tag == "title": self._t = True
        if tag == "meta" and a.get("name") == "description": self.desc = a["content"]
        if tag in ("a", "link") and a.get("href"): self.links.append(a["href"])
        if tag == "img":
            self.imgs.append(a); self.links.append(a["src"])
            self.links += [s.strip().split(" ")[0] for s in a.get("srcset", "").split(",") if s.strip()]
        if tag == "script" and a.get("src"): self.links.append(a["src"])

    def handle_endtag(self, tag):
        if tag == "title": self._t = False

    def handle_data(self, d):
        if self._t: self.title += d


files = sorted(p for p in ROOT.rglob("*.html") if not {".git", "docs"} & set(p.parts))
pages = {p: Page(p.read_text(encoding="utf8")) for p in files}
titles = {}
for p, pg in pages.items():
    name = p.relative_to(ROOT)
    err = lambda m: errors.append(f"{name}: {m}")
    if pg.h1 != 1: err(f"تعداد H1 برابر {pg.h1} است")
    if not pg.title or not pg.desc: err("عنوان یا توضیح ندارد")
    if len(pg.ids) != len(set(pg.ids)): err("شناسه تکراری دارد")
    if name.name != "index.html" or len(name.parts) == 1:
        if pg.title in titles: err(f"عنوانش با {titles[pg.title]} یکی است")
        titles[pg.title] = name
    for i in pg.imgs:
        if "alt" not in i or not i.get("width") or not i.get("height"): err(f"تصویر بدون alt یا اندازه: {i.get('src')}")
    for href in pg.links:
        u = urllib.parse.urlsplit(href)
        if u.scheme in ("mailto", "tel", "data") or (u.netloc and u.netloc != "baharkamaly.ir"): continue
        path = u.path if not u.netloc else u.path or "/"
        t = p if not path else (ROOT / path.lstrip("/") if path.startswith("/") else p.parent / path).resolve()
        if not t.suffix and t.with_name(t.name + ".html").exists(): t = t.with_name(t.name + ".html")
        if t.is_dir(): t = t / "index.html"
        if u.path.endswith(".html"): err(f"نشانی داخلی نباید .html داشته باشد: {href}")
        if path and not path.startswith("/"): err(f"نشانی داخلی باید از ریشه (/) شروع شود: {href}")
        if not t.exists(): err(f"مقصد نیست: {href}"); continue
        if u.fragment and t.suffix == ".html" and u.fragment not in pages[t].ids: err(f"لنگر نیست: {href}")
r = subprocess.run([sys.executable, str(ROOT / "tools/sync.py"), "--check"], capture_output=True, text=True, encoding="utf8", env={**os.environ, "PYTHONIOENCODING": "utf8"})
if r.returncode: errors.append((r.stdout + r.stderr).strip() or "بخش‌های مشترک هماهنگ نیستند؛ tools/sync.py را اجرا کنید")
print("\n".join(errors) or f"همه چیز درست است ({len(files)} فایل)")
sys.exit(bool(errors))
