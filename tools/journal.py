"""مقاله‌های مجله: content/journal/*.md را به صفحهٔ HTML و فهرست مجله تبدیل می‌کند.

ترتیب موضوع‌ها و سؤال‌ها در tools/journal.json است. برای مقالهٔ تازه: یک فایل md با همان نام بسازید،
نامش را در journal.json بگذارید و  python3 tools/sync.py  را اجرا کنید. راهنمای نگارش: docs/project/ARTICLE_GUIDE.md
"""
import html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "content/journal"
CONF = json.loads((ROOT / "tools/journal.json").read_text(encoding="utf8"))
FA = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
fa = lambda n: str(n).translate(FA)
e = lambda s: html.escape(s, quote=True)
STARTS = re.compile(r"#|- |>|\||\d+[.)] ")
WHO = {"teen": "برای نوجوان‌ها", "parent": "برای والدین", "school": "برای مدرسه"}
NEXT = {
    "teen": ("پنج سؤال کوتاه درباره خودت؛ بدون نمره، بدون برچسب و بدون ثبت‌نام.", "self-discovery.html", "تمرین پنج‌سؤالی را شروع کنم"),
    "parent": ("شش جمله آماده برای گفت‌وگوی راحت‌تر، و پاسخ پرسش‌های شما درباره کوچینگ.", "parents.html#talk", "شش جمله را ببینید"),
    "school": ("درباره کارگاه یا همکاری با مدرسه، سؤالتان را مستقیم بپرسید.", "contact.html#school", "سؤالم را از بهار بپرسم"),
}
ABOUT = {"teen": ("با بهار آشنا شوم", "contact.html#teen", "از بهار سؤال بپرسم"), "parent": ("با بهار آشنا شوید", "contact.html#parent", "سؤالم را از بهار بپرسم"),
         "school": ("با بهار آشنا شوید", "coaching.html#schools", "کارگاه برای مدرسه‌ها")}
MISSING = set()
TAG = {"teen": "", "parent": " والدین پدر مادر فرزند نوجوان", "school": " مدرسه معلم مشاور"}
SEND = {"teen": "این نوشته را بفرست", "parent": "این نوشته را بفرستید", "school": "این نوشته را بفرستید"}
RULE = {"teen": "قانون‌های آموزشی هر سال عوض می‌شوند. پیش از هر کاری، شرایط همان سال را از مشاور مدرسه یا سایت رسمی بپرس.",
        "parent": "قانون‌ها هر سال عوض می‌شوند. پیش از هر کاری، شرایط همان سال را از مدرسه یا سایت رسمی بپرسید.",
        "school": "قانون‌ها هر سال عوض می‌شوند. پیش از هر کاری، بخشنامه همان سال را ببینید."}


def inline(t):
    t = e(t).replace("&#x27;", "'")
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    def link(m):
        label, u = m.group(1), m.group(2)
        if u.startswith("http"): return f'<a href="{u}" rel="noopener">{label}</a>'
        if u.startswith("journal/"):
            if u[8:].split(".html")[0] in ARTS: return f'<a href="{u[8:]}">{label}</a>'
            MISSING.add(f"{u} ({label})")
            return label
        return f'<a href="../{u}">{label}</a>'
    return re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, t)


def blocks(md):
    out, lines, i = [], md.strip().split("\n"), 0
    def run(test):
        nonlocal i
        got = []
        while i < len(lines) and test(lines[i]): got.append(lines[i]); i += 1
        return got
    while i < len(lines):
        l = lines[i]
        if not l.strip(): i += 1
        elif l.startswith("### "): out.append(f"<h3>{inline(l[4:].strip())}</h3>"); i += 1
        elif l.startswith("## "): out.append(f"<h2>{inline(l[3:].strip())}</h2>"); i += 1
        elif l.startswith("- "): out.append('<ul class="ticks">' + "".join(f"<li>{inline(x[2:].strip())}</li>" for x in run(lambda s: s.startswith("- "))) + "</ul>")
        elif re.match(r"\d+[.)] ", l): out.append('<ol class="nums">' + "".join(f"<li>{inline(re.sub(r'^[0-9]+[.)] ', '', x).strip())}</li>" for x in run(lambda s: re.match(r"\d+[.)] ", s))) + "</ol>")
        elif l.startswith(">"): out.append('<div class="try-it"><p class="try-it__t">امتحانش کن</p><p>' + inline(" ".join(x.lstrip("> ").strip() for x in run(lambda s: s.startswith(">")))) + "</p></div>")
        elif l.startswith("|"):
            rows = [[c.strip() for c in x.strip().strip("|").split("|")] for x in run(lambda s: s.startswith("|"))]
            rows = [r for r in rows if not all(re.fullmatch(r":?-+:?", c) for c in r)]
            plain_cell = lambda c: html.escape(re.sub(r"\[([^]]*)\]\([^)]*\)|[*`]", r"\1", c), quote=True)
            first = f' data-label="{plain_cell(rows[0][0])}"' if len(rows[0]) == 2 else ""
            head = "".join(f'<th role="columnheader" scope="col">{inline(c)}</th>' for c in rows[0])
            cell = lambda k, c: f'<th role="rowheader" scope="row"{first}>{inline(c)}</th>' if k == 0 else f'<td role="cell" data-label="{plain_cell(rows[0][k])}">{inline(c)}</td>'
            body = "".join('<tr role="row">' + "".join(cell(k, c) for k, c in enumerate(r)) + "</tr>" for r in rows[1:])
            label = plain_cell("، ".join(c for c in rows[0] if c))
            out.append(f'<div class="table-wrap" role="region" tabindex="0" aria-label="جدول: {label}"><table role="table"><thead role="rowgroup"><tr role="row">{head}</tr></thead><tbody role="rowgroup">{body}</tbody></table></div>')
        else:
            text = [l.strip()]; i += 1
            text += [x.strip() for x in run(lambda s: s.strip() and not STARTS.match(s))]
            out.append(f"<p>{inline(' '.join(text))}</p>")
    return "\n".join(out)


def load():
    arts = {}
    for topic in CONF["topics"]:
        for slug in topic["items"]:
            f = SRC / f"{slug}.md"
            if not f.exists(): continue
            head, body = f.read_text(encoding="utf8").split("\n---\n", 1)
            a = dict(x.split(":", 1) for x in head.strip().split("\n") if ":" in x)
            a = {k.strip(): v.strip() for k, v in a.items()}
            main, _, src = body.partition("\n## منابع\n")
            answer, _, rest = main.strip().partition("\n\n")
            words = len(re.findall(r"\S+", main))
            a.update(slug=slug, topic=topic, answer=answer.strip(), body=rest, sources=[x[2:].strip() for x in src.strip().split("\n") if x.startswith("- ")],
                     minutes=max(2, round(words / 190)), related=[r.strip() for r in a.get("related", "").replace("،", ",").split(",") if r.strip()])
            arts[slug] = a
    return arts


ARTS = load()


def pages():
    """سطرهای این مقاله‌ها برای site.json"""
    return {f"journal/{s}.html": {"name": a["title"], "og": f"journal/{s}" if (ROOT / f"assets/og/journal/{s}.jpg").exists() else a["topic"]["og"], "type": "article", "parent": "journal.html",
                                  "title": f"{a['seo']} | بهار کمالی", "desc": a["desc"], "ogTitle": a["title"], "ogDesc": a["desc"], "published": a.get("published", CONF["published"]), "updated": a.get("updated", CONF["published"])} for s, a in ARTS.items()}


def card(a, up=""):
    return f'<article class="post"><p class="for">{WHO[a["audience"]]}</p><h3><a href="{up}{a["slug"]}.html">{e(a["title"])}</a></h3><p class="time">حدود {fa(a["minutes"])} دقیقه</p></article>'


def main_html(slug):
    a = ARTS[slug]
    t = a["topic"]
    rel = [r for r in a["related"] if r in ARTS and r != slug][:3]
    rel += [s for s in t["items"] if s in ARTS and s != slug and s not in rel][: 3 - len(rel)]
    txt, u1, l1 = NEXT[a["audience"]]
    u2, l2 = t["hub"]
    note = f'<p class="notice">{RULE[a["audience"]]}</p>\n' if a.get("rule") else ""
    src = ('<section class="sources"><h2>منابع</h2><ol>' + "".join(f"<li>{inline(s)}</li>" for s in a["sources"]) + "</ol></section>\n") if a["sources"] else ""
    near = '<section class="section"><div class="wrap"><h2>سؤال‌های نزدیک به این</h2><div class="grid grid--3">\n' + "\n".join(card(ARTS[r]) for r in rel) + "\n</div></div></section>\n" if rel else ""
    return f"""<main id="main">
<article>
<header class="page-hero page-hero--text"><div class="wrap prose-wrap"><p class="crumbs"><a href="../journal.html">مجله خودشناسی</a><span aria-hidden="true">/</span><a href="../journal.html#{t['id']}">{t['name']}</a></p><h1>{e(a['title'])}</h1>
<div class="answer"><p class="answer__t">جواب کوتاه</p><p>{inline(a['answer'])}</p></div>
<p class="small muted">{WHO[a['audience']]}، حدود {fa(a['minutes'])} دقیقه، به‌روزشده در {a.get('updatedFa', CONF['updatedFa'])}. <a href="../journal.html#how">این نوشته‌ها چطور آماده می‌شوند؟</a></p></div></header>
<div class="section section--white"><div class="wrap prose-wrap prose">
{blocks(a['body'])}
{note}{src}<aside class="card card--yellow stack"><h2>قدم بعدی</h2><p>{txt}</p><p class="btn-row"><a class="btn btn--dark" href="../{u1}">{l1}</a><a class="link" href="../{u2}">{l2}</a></p><p class="js-only"><button class="textbtn" type="button" data-share="" data-status="#share-status">{SEND[a['audience']]}</button></p><p class="status" id="share-status" role="status"></p></aside>
{origin(a["audience"], "../")}</div></div></article>
{near}</main>"""


def origin(who, up=""):
    """معرفی کوتاه مجله و بهار، پایان هر نوشته"""
    l1, u2, l2 = ABOUT[who]
    return (f'<aside class="who who--sm"><img src="{up}assets/site-images/07_WEB/bahar-avatar-192.webp" width="192" height="192" loading="lazy" alt="بهار کمالی"><div><h2>این مجله از کجاست؟</h2>'
            f'<p>مجله خودشناسی بخشی از سایت بهار کمالی است؛ کوچ توسعه فردی و مسیر شغلی نوجوانان و از ۱۴۰۰ مربی کارآفرینی نوجوانان در اتاق بازرگانی اصفهان. در نگارش و بازبینی نوشته‌ها از هوش مصنوعی کمک گرفته شده است.</p>'
            f'<p class="btn-row"><a class="link" href="{up}about.html">{l1}</a><a class="link" href="{up}{u2}">{l2}</a></p></div></aside>\n')


def article(slug):
    return f"""<!doctype html>
<html lang="fa" dir="rtl">
<head>
<!-- shared:head -->
<!-- /shared:head -->
</head>
<body>
<!-- shared:header -->
<!-- /shared:header -->
{main_html(slug)}
<!-- shared:footer -->
<!-- /shared:footer -->
</body>
</html>
"""


def topics(page):
    """ردیف موضوع‌ها برای صفحه‌های دیگر؛ در خود مجله همان نه موضوع، فهرست بازشو دارند"""
    return '<nav class="topics" aria-label="موضوع‌های مجله"><ul>' + "".join(f'<li><a href="journal.html#{t["id"]}">{t["name"]}</a></li>' for t in CONF["topics"] if t.get("pages") or any(s in ARTS for s in t["items"])) + "</ul></nav>\n"


def near(page):
    """چند سؤال مرتبط برای صفحه‌های اصلی؛ فهرست در journal.json، کلید near"""
    items = "".join(f'<li><a class="link" href="journal/{s}.html">{e(ARTS[s]["title"])}</a></li>' for s in CONF["near"][page] if s in ARTS)
    return f'<ul class="linklist">{items}</ul>\n' if items else ""


def listing():
    out = []
    for n, t in enumerate(CONF["topics"]):
        items = [ARTS[s] for s in t["items"] if s in ARTS]
        extra = [f'<li><a href="{u}" data-k="{e(k)}">{e(n2)}</a></li>' for u, n2, k in t.get("pages", [])]
        if not items and not extra: continue
        lis = "".join(f'<li><a href="journal/{a["slug"]}.html" data-k="{e(a.get("keyword", ""))} {e(a.get("keywords", ""))}{TAG[a["audience"]]}"{" data-care" if a.get("care") else ""}>{e(a["title"])}</a></li>' for a in items) + "".join(extra)
        out.append(f'<details class="ask topic" id="{t["id"]}"{" open" if n == 0 else ""}><summary><h3>{t["name"]}</h3><span class="topic__n">{fa(len(items) + len(extra))} سؤال</span></summary><div class="ask__body"><p>{t["intro"]}</p><ul class="qlist">{lis}</ul></div></details>')
    return "\n".join(out) + "\n"
