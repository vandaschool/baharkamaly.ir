#!/usr/bin/env python3
"""کنترل خودکار مقاله‌ها با قواعد docs/project/ARTICLE_GUIDE.md

python3 tools/lint_journal.py            همه مقاله‌ها
python3 tools/lint_journal.py slug slug  فقط همین‌ها
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "content/journal"
CONF = json.loads((ROOT / "tools/journal.json").read_text(encoding="utf8"))
SLUGS = [s for t in CONF["topics"] for s in t["items"]]
PAGES = {p.name for p in ROOT.glob("*.html")}
BANNED = ["می‌باشد", " می باشد", "در دنیای امروز", "در عصر حاضر", "مهم است بدانید", "مهم است بدانی", "به یاد داشته باش", "به خاطر داشته باش", "در نهایت", "تضمینی", "بی‌نظیر", "بهترین رشته ", "صددرصد", "۱۰۰٪",
          "بهار می‌گوید", "بهار کمالی می‌گوید", "به تجربه من", "مراجعان من", "شاگردان من", "—", "در این مقاله", "در پایان می‌توان", "لازم به ذکر", "شایان ذکر"]
SPELL = {"ویدئو": "ویدیو", "همه‌چیز": "همه چیز", "پیدا کردن": "پیداکردن", "حرف زدن": "حرف‌زدن", "آسیب زدن": "آسیب‌زدن", "یاد گرفتن": "یادگرفتن", "کمک گرفتن": "کمک‌گرفتن", "گوش دادن": "گوش‌دادن"}
OURS = ["برداشت ما", "پیشنهاد ما", "ما نمی‌توانیم", "به نظر ما"]
NEED = ["title", "seo", "desc", "audience", "keyword", "keywords", "related"]


def check(slug):
    bad = []
    f = SRC / f"{slug}.md"
    if not f.exists(): return ["فایل ساخته نشده"]
    raw = f.read_text(encoding="utf8")
    if "\n---\n" not in raw: return ["جداکننده --- نیست"]
    head, body = raw.split("\n---\n", 1)
    a = {k.strip(): v.strip() for k, v in (x.split(":", 1) for x in head.strip().split("\n") if ":" in x)}
    bad += [f"فیلد {k} نیست" for k in NEED if not a.get(k)]
    if bad: return bad
    if len(a["seo"]) > 60: bad.append(f"seo {len(a['seo'])} نویسه است (حداکثر ۵۵)")
    if not 105 <= len(a["desc"]) <= 165: bad.append(f"desc {len(a['desc'])} نویسه است (۱۲۰ تا ۱۵۵)")
    if a["audience"] not in ("teen", "parent", "school"): bad.append("audience نادرست")
    rel = [r.strip() for r in a["related"].replace("،", ",").split(",") if r.strip()]
    if len(rel) != 3: bad.append(f"related باید ۳ تا باشد: {rel}")
    bad += [f"related ناشناخته: {r}" for r in rel if r not in SLUGS or r == slug]
    main, _, src = body.partition("\n## منابع\n")
    answer, _, rest = main.strip().partition("\n\n")
    words = lambda t: len(re.findall(r"[\w\u200c]+", re.sub(r"\]\([^)]*\)", "]", t)))
    if not 32 <= words(answer) <= 75: bad.append(f"جواب کوتاه {words(answer)} کلمه است (۴۰ تا ۶۵)")
    if not 480 <= words(rest) <= 1080: bad.append(f"بدنه {words(rest)} کلمه است (۵۵۰ تا ۹۵۰)")
    h = re.findall(r"^## (.+)$", main, re.M)
    if not 3 <= len(h) <= 7: bad.append(f"{len(h)} تیتر دارد (۳ تا ۶)")
    if len(re.findall(r"(?:^|\n)(?!>)[^\n]*\n+>", "\n" + re.sub(r"^>> .*$", "", main, flags=re.M))) != 1: bad.append("باید دقیقاً یک تمرین با > داشته باشد")
    sources = [l for l in src.strip().split("\n") if l.startswith("- ")]
    if len(sources) < 2: bad.append(f"{len(sources)} منبع دارد (دست‌کم ۲)")
    bad += [f"منبع بی‌قالب: {s[:50]}" for s in sources if not re.match(r"- \[[^\]]+\]\(https?://[^)\s]+\):? ", s)]
    listed = set(re.findall(r"\((https?://[^)\s]+)\)", src))
    used = set(re.findall(r"\((https?://[^)\s]+)\)", main))
    bad += [f"لینک بیرونی در منابع نیست: {u[:70]}" for u in used - listed]
    for u in re.findall(r"\]\(((?!https?:)[^)\s]+)\)", raw):
        p = u.split("#")[0]
        if p.startswith("journal/"):
            if p[8:-5] not in SLUGS: bad.append(f"لینک داخلی نادرست: {u}")
        elif p not in PAGES: bad.append(f"لینک داخلی نادرست: {u}")
    n = len(re.findall(r"\]\((?!https?:)", main))
    if not 1 <= n <= 6: bad.append(f"{n} لینک داخلی دارد (۲ تا ۴)")
    text = re.sub(r"\([^)\s]*(?:https?:|\.html)[^)\s]*\)", "", raw.replace(a["related"], "").replace(a["audience"], ""))
    bad += [f"عبارت ممنوع: {b.strip()}" for b in BANNED if b in text]
    bad += [f"رسم‌الخط: {k} ← {v}" for k, v in SPELL.items() if re.search(k + r"(?![\w\u200c])", main)]
    bad += [f"«ما»ی بی‌صاحب: {o}" for o in OURS if o in re.sub(r"«[^»]*»", "", main)]
    text = re.sub(r"^(?:updated|published): *\d{4}-\d{2}-\d{2} *$", "", text, flags=re.M)
    if re.search(r"[يكى]", text): bad.append("حرف عربی (ي/ك/ى)")
    d = re.findall(r"[^\s]*[0-9]+[^\s]*", re.sub(r"^\d+[.)] ", "", text, flags=re.M))
    d = [x for x in d if not re.search(r"[A-Za-z]", x)]
    if d: bad.append(f"رقم لاتین: {d[:4]}")
    if re.search(r"(?<![\w\u200c])ن?می (?=[\u0600-\u06ff])", text): bad.append("«می» بدون نیم‌فاصله")
    if a["audience"] == "teen" and len(re.findall(r"(?<![\w\u200c])شما(?![\w\u200c])", main)) > 3: bad.append("خطاب «شما» در متن نوجوان")
    if a["audience"] != "teen" and re.search(r"(?<![\w\u200c])(?:خودت|برایت|تو) ", re.sub(r"«[^»]*»", "", main)): bad.append("خطاب «تو» در متن والد یا مدرسه")
    if re.search(r"(?<![\w\u200c])(?:خواهرزاده‌ام|مراجعم|شاگردم)(?![\w\u200c])", main): bad.append("تجربه شخصی")
    return bad


if __name__ == "__main__":
    todo = sys.argv[1:] or SLUGS
    n = 0
    for s in todo:
        for b in check(s): print(f"{s}: {b}"); n += 1
    if not sys.argv[1:]:
        seen = {}
        for s in SLUGS:
            f = SRC / f"{s}.md"
            if not f.exists(): continue
            for k in ("title", "seo", "keyword", "desc"):
                m = re.search(rf"^{k}: *(.+)$", f.read_text(encoding="utf8"), re.M)
                if m: seen.setdefault((k, m.group(1).strip()), []).append(s)
        for (k, v), ss in seen.items():
            if len(ss) > 1: print(f"{k} تکراری در {ss}: {v}"); n += 1
        pages = json.loads((ROOT / "tools/site.json").read_text(encoding="utf8"))["pages"]
        first = lambda t: re.split(r"[؛؟|]", t)[0].strip()
        heads = {first(p["title"]): [k] for k, p in pages.items() if not k.startswith("journal/")}
        for s in SLUGS:
            m = re.search(r"^seo: *(.+)$", (SRC / f"{s}.md").read_text(encoding="utf8"), re.M) if (SRC / f"{s}.md").exists() else None
            if m: heads.setdefault(first(m.group(1)), []).append(s)
        for v, ss in heads.items():
            if len(ss) > 1: print(f"شروع یکسان عنوان در {ss}: {v}"); n += 1
        into = {}
        for f in [*SRC.glob("*.md"), *ROOT.glob("*.html")]:
            if f.name == "journal.html": continue
            t = f.read_text(encoding="utf8")
            if f.suffix == ".html": t = re.sub(r"<!-- shared:(header|footer).*?<!-- /shared:\1 -->", "", t, flags=re.S)
            rel = re.search(r"^related: *(.+)$", t, re.M) if f.suffix == ".md" else None
            for x in {*re.findall(r"journal/([\w-]+)\.html", t), *(rel.group(1).replace(" ", "").split(",") if rel else [])} - {f.stem}: into[x] = into.get(x, 0) + 1
        for s in SLUGS:
            if into.get(s, 0) < 2: print(f"{s}: فقط {into.get(s, 0)} صفحه به این مقاله لینک دارد (دست‌کم ۲)"); n += 1
        extra = {f.stem for f in SRC.glob("*.md")} - set(SLUGS)
        for x in extra: print(f"{x}: در journal.json نیست"); n += 1
    print("بدون ایراد" if not n else f"{n} ایراد")
    sys.exit(bool(n))
