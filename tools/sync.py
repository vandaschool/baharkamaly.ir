#!/usr/bin/env python3
"""بخش‌های مشترک صفحه‌ها (head، سربرگ، فوتر)، ریدایرکت‌ها و نقشه سایت را از tools/site.json می‌سازد.

متن هر صفحه داخل <main> همان فایل HTML است و مستقیم ویرایش می‌شود.
پس از تغییر عنوان، منو، فوتر یا مقاله‌های مجله:  python3 tools/sync.py
برای اینکه فقط ببینید فایل‌ها هماهنگ‌اند:  python3 tools/sync.py --check
"""
import hashlib, html, json, pathlib, posixpath, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = json.loads((ROOT / "tools/site.json").read_text(encoding="utf8"))
import journal
PHOTOS = json.loads((ROOT / "tools/photos.json").read_text(encoding="utf8"))
SITE["pages"].update(journal.pages())
O = SITE["origin"]
IMG = "assets/site-images/07_WEB/"
CSP = ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; "
       "connect-src 'self'; base-uri 'self'; form-action 'none'")
e = lambda s: html.escape(s, quote=True)
# نسخه از محتوای خود فایل ساخته می‌شود تا بازدیدکننده قبلی ظاهر یا کد کهنه نبیند
VER = {f: hashlib.sha1((ROOT / f).read_bytes()).hexdigest()[:10] for f in ("styles.css", "app.js")}

MENU = [("teen-13-15.html", "۱۳ تا ۱۵ سال"), ("teen-16-18.html", "۱۶ تا ۱۸ سال"), ("parents.html", "برای والدین"), ("journal.html", "مجله"),
        ("coaching.html", "کوچینگ"), ("about.html", "درباره بهار"), ("contact.html", "ارتباط")]
FOOT = [("مسیرها", [("teen-13-15.html", "۱۳ تا ۱۵ سال"), ("teen-16-18.html", "۱۶ تا ۱۸ سال"), ("self-discovery.html", "تمرین پنج‌سؤالی"),
                    ("personal-growth.html", "توسعه فردی"), ("journal.html", "مجله خودشناسی")]),
        ("آشنایی و ارتباط", [("about.html", "درباره بهار"), ("coaching.html", "کوچینگ"), ("parents.html", "برای والدین"),
                             ("coaching.html#schools", "برای مدرسه‌ها"), ("faq.html", "پرسش‌های متداول"), ("contact.html", "ارتباط با بهار")])]
PERSON = {"@type": "Person", "@id": O + "/#bahar", "name": "بهار کمالی", "url": O + "/",
          "image": O + "/assets/og/about.jpg", "jobTitle": "کوچ توسعه فردی و مسیر شغلی نوجوانان",
          "email": "baharkamaly.ir@gmail.com", "telephone": "+989198091637",
          "knowsAbout": ["کوچینگ نوجوان", "خودشناسی نوجوانان", "مسیر شغلی نوجوانان", "آموزش کارآفرینی"],
          "affiliation": [{"@type": "Organization", "name": "مجموعه کاردرست"}, {"@type": "Organization", "name": "اتاق بازرگانی اصفهان"}]}
VANDA = {"@type": "Organization", "name": "مدرسه مهارت‌های نرم وندا", "url": "https://vandaschool.ir", "founder": {"@id": O + "/#bahar"}}


def clean(page):
    """نشانی عمومی صفحه؛ میزبان (گردو) هر نشانی .html را به شکل بدون پسوند می‌برد"""
    return "/" + ("" if page == "index.html" else re.sub(r"(/index)?\.html$", "", page))


def url(page):
    return O + clean(page)


def photo_alts(text):
    """متن جایگزین هر عکس از tools/photos.json می‌آید؛ وقتی عکس عوض شد فقط همان‌جا را عوض کنید"""
    return re.sub(r'(<img[^>]*src="/assets/photos/([\w-]+)\.jpg"[^>]*) alt="[^"]*"', lambda m: f'{m[1]} alt="{e(PHOTOS[m[2]]["alt"])}"', text)


def absolute(text, page):
    """همهٔ نشانی‌های داخلی از ریشهٔ سایت و بدون پسوند؛ تا صفحه با هر شکلی از نشانی (/about یا /about/) سالم باز شود"""
    here = posixpath.dirname(page)
    def one(u):
        if not u or re.match(r"[a-z]+:|#|//", u): return u
        path, tail = re.match(r"([^?#]*)(.*)", u).groups()
        full = path if path.startswith("/") else "/" + posixpath.normpath(posixpath.join(here, path)).lstrip("./")
        full = re.sub(r"(^|/)index\.html$", r"\1", full) if full.endswith("index.html") else re.sub(r"\.html$", "", full)
        return (full or "/") + tail
    text = re.sub(r'(?<=[ \n])(href|src|data-share)="([^"]*)"', lambda m: f'{m[1]}="{one(m[2])}"', text)
    return re.sub(r'(?<=[ \n])srcset="([^"]*)"', lambda m: 'srcset="' + ", ".join(" ".join([one(x.split()[0])] + x.split()[1:]) for x in m[1].split(",")) + '"', text)


def schema(page, p, body):
    g = []
    if page == "index.html":
        g += [{"@type": "WebSite", "@id": O + "/#site", "url": O + "/", "name": "بهار کمالی", "inLanguage": "fa-IR", "publisher": {"@id": O + "/#bahar"}}, PERSON, VANDA]
    elif page == "about.html":
        g += [{"@type": "ProfilePage", "url": url(page), "inLanguage": "fa-IR", "mainEntity": {"@id": O + "/#bahar"}}, PERSON, VANDA]
    elif page == "coaching.html":
        g += [{"@type": "Service", "name": "کوچینگ توسعه فردی و مسیر شغلی نوجوانان", "url": url(page), "serviceType": "کوچینگ نوجوان",
               "provider": PERSON, "audience": {"@type": "PeopleAudience", "suggestedMinAge": 13, "suggestedMaxAge": 18}}]
    elif page == "faq.html":
        qa = re.findall(r"<summary><h3>(.*?)</h3></summary>\s*<div class=\"ask__body\">(.*?)</div>", body, re.S)
        clean = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()
        g += [{"@type": "FAQPage", "url": url(page), "inLanguage": "fa-IR", "mainEntity": [
            {"@type": "Question", "name": clean(q), "acceptedAnswer": {"@type": "Answer", "text": clean(a)}} for q, a in qa]}]
    elif p.get("type") == "article":
        g += [{"@type": "BlogPosting", "headline": p["title"].split(" | ")[0], "description": p["desc"], "url": url(page), "inLanguage": "fa-IR",
               "image": f"{O}/assets/og/{p['og']}.jpg", "datePublished": p.get("published", SITE["updated"]), "dateModified": p.get("updated", SITE["updated"]), "author": {"@type": "Organization", "name": "مجله خودشناسی بهار کمالی", "url": O + "/journal"},
               "publisher": {"@type": "Person", "@id": O + "/#bahar", "name": "بهار کمالی", "url": O + "/about"}}]
    if page not in ("index.html", "404.html"):
        trail = ["index.html"] + ([p["parent"]] if p.get("parent") else []) + [page]
        g.append({"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": SITE["pages"][t]["name"], "item": url(t)} for i, t in enumerate(trail)]})
    if not g:
        return ""
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": g}, ensure_ascii=False, separators=(",", ":")) + "</script>\n"


def social(p, page):
    img = f"{O}/assets/og/{p['og']}.jpg"
    return f"""<meta property="og:type" content="{'article' if p.get('type') else 'website'}">
<meta property="og:site_name" content="بهار کمالی">
<meta property="og:locale" content="fa_IR">
<meta property="og:url" content="{url(page)}">
<meta property="og:title" content="{e(p['ogTitle'])}">
<meta property="og:description" content="{e(p['ogDesc'])}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(p.get('ogAlt') or SITE['ogAlt'].get(p['og']) or p['ogTitle'])}">
<meta name="twitter:card" content="summary_large_image">
"""


def head(page, p, body, b):
    robots = f'<meta name="robots" content="{p["robots"]}">\n' if p.get("robots") else ""
    canon = "" if page == "404.html" else f'<link rel="canonical" href="{url(page)}">\n'
    return f"""<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>{e(p['title'])}</title>
<meta name="description" content="{e(p['desc'])}">
{robots}{canon}{social(p, page)}<meta name="theme-color" content="#EBEBEB">
<link rel="icon" href="{b}{IMG}favicon-64.png" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="{b}{IMG}apple-touch-icon.png">
<link rel="preload" href="{b}assets/fonts/vazirmatn-arabic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{b}styles.css?v={VER['styles.css']}">
<script src="{b}app.js?v={VER['app.js']}" defer></script>
{schema(page, p, body)}"""


def brand(b, home):
    return (f'<a class="brand" href="{home}"><img src="{b}{IMG}logo-192.webp" width="192" height="192" alt="">'
            f'<span><b>بهار کمالی</b><span>کوچ توسعه فردی و مسیر شغلی نوجوانان</span></span></a>')


def header(page, b, home):
    inside = page.startswith(("journal/", "article-"))
    cur = lambda t: ' aria-current="page"' if t == page else ' aria-current="true"' if inside and t == "journal.html" else ""
    items = "\n".join(f'<li><a href="{b}{t}"{cur(t)}>{n}</a></li>' for t, n in MENU)
    return f"""<a class="skip" href="#main">رفتن به محتوای اصلی</a>
<header class="site-header"><div class="wrap nav">
{brand(b, home)}
<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav"><i aria-hidden="true"></i>فهرست</button>
<nav class="site-nav" id="site-nav" aria-label="فهرست اصلی"><ul class="menu">
<li class="menu__home"><a href="{home}"{cur('index.html')}>خانه</a></li>
{items}
<li><a class="btn btn--dark btn--sm" href="{b}self-discovery.html"{cur('self-discovery.html')}>تمرین پنج‌سؤالی</a></li>
</ul></nav>
</div></header>
"""


def footer(page, b, home):
    cols = "\n".join(f'<nav aria-labelledby="foot-{i}"><h2 id="foot-{i}">{t}</h2><ul>' + "".join(f'<li><a href="{b}{u}">{n}</a></li>' for u, n in links) + "</ul></nav>"
                     for i, (t, links) in enumerate(FOOT, 1))
    return f"""<footer class="site-footer"><div class="wrap">
<div class="footer-grid">
<div class="stack">{brand(b, home)}<p>کمک می‌کنم خودت را بشناسی و بلد شوی چطور انتخاب کنی؛ به‌جای تو انتخاب نمی‌کنم.</p></div>
{cols}
</div>
<div class="footer-end"><span>© بهار کمالی، بنیان‌گذار <a href="https://vandaschool.ir" rel="noopener">مدرسه مهارت‌های نرم وندا</a></span><span><a href="{b}privacy.html">حریم خصوصی</a> · <a href="{b}terms.html">شرایط استفاده</a></span></div>
</div></footer>
"""


def put(text, key, value):
    pat = re.compile(rf"(<!-- shared:{key} -->\n).*?(<!-- /shared:{key} -->)", re.S)
    if not pat.search(text):
        raise SystemExit(f"نشانه shared:{key} پیدا نشد")
    return pat.sub(lambda m: m.group(1) + value + m.group(2), text)


def stub(folder, target):
    p = SITE["pages"][target]
    up = "../" * (folder.count("/") + 1)
    return f"""<!doctype html>
<html lang="fa" dir="rtl"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="0;url={clean(target)}">
<meta name="robots" content="noindex,follow">
<title>{e(p['title'])}</title>
<meta name="description" content="{e(p['desc'])}">
<link rel="canonical" href="{url(target)}">
{social(p, target)}<link rel="stylesheet" href="{up}styles.css?v={VER['styles.css']}">
</head><body><main class="wrap center-page"><div><h1>{e(p['name'])}</h1><p class="btn-row"><a class="btn btn--primary" href="{up}{target}">رفتن به صفحه</a></p></div></main></body></html>
"""


def outputs():
    out = {}
    for page, p in SITE["pages"].items():
        f = ROOT / page
        slug = page[8:-5] if page.startswith("journal/") else ""
        t = journal.article(slug) if slug else f.read_text(encoding="utf8")
        if page == "journal.html":
            t = put(t, "journal", journal.listing())
        for name, make in (("topics", journal.topics), ("near", journal.near), ("close", journal.close), ("origin", lambda pg: journal.origin("parent" if "parents" in pg else "teen"))):
            if f"<!-- shared:{name} -->" in t: t = put(t, name, make(page))
        b = "/" if p.get("absolute") else "../" * page.count("/")
        home = "/" if p.get("absolute") else b or "./"
        t = put(t, "head", head(page, p, t, b))
        t = put(t, "header", header(page, b, home))
        t = put(t, "footer", footer(page, b, home))
        out[f] = photo_alts(absolute(t, page))
    for folder, target in SITE["redirects"].items():
        out[ROOT / folder / "index.html"] = absolute(stub(folder, target), folder + "/index.html")
    urls = "\n".join(f"  <url><loc>{url(pg)}</loc><lastmod>{p.get('updated', SITE['updated'])}</lastmod></url>" for pg, p in SITE["pages"].items() if not p.get("robots"))
    out[ROOT / "sitemap.xml"] = f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}\n</urlset>\n'
    return out


if __name__ == "__main__":
    stale = [f for f, t in outputs().items() if not f.exists() or f.read_text(encoding="utf8") != t]
    if "--check" in sys.argv:
        if journal.MISSING: print("لینک به مقاله‌ای که ساخته نشده:", *sorted(journal.MISSING), sep="\n  ")
        print("هماهنگ" if not stale else "ناهماهنگ: " + ", ".join(str(f.relative_to(ROOT)) for f in stale))
        sys.exit(bool(stale or journal.MISSING))
    for f, t in outputs().items():
        f.write_text(t, encoding="utf8")
    print(f"{len(stale)} فایل به‌روز شد")
    if journal.MISSING: print("لینک به مقاله‌ای که ساخته نشده:", *sorted(journal.MISSING), sep="\n  ")
