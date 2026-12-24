"""فهرست کلمه‌های کلیدی مجله را از سرصفحهٔ مقاله‌ها می‌سازد: docs/project/KEYWORDS.md"""
import journal

fa = journal.fa
rows, seen, n = [], set(), 0
for t in journal.CONF["topics"]:
    arts = [journal.ARTS[s] for s in t["items"] if s in journal.ARTS]
    if not arts: continue
    rows += ["", f"## {t['name']}", "", "| کلمهٔ کلیدی اصلی | عبارت‌های نزدیک | مقاله | مخاطب |", "|---|---|---|---|"]
    for a in arts:
        near = [k.strip() for k in a.get("keywords", "").split("،") if k.strip()]
        seen.update([a["keyword"], *near]); n += 1
        rows.append(f"| {a['keyword']} | {'، '.join(near)} | [{a['title']}](../../journal/{a['slug']}.html) | {journal.WHO[a['audience']]} |")
head = f"""# کلمه‌های کلیدی مجله

{fa(n)} کلمهٔ کلیدی اصلی و {fa(len(seen) - n)} عبارت نزدیک، هر کدام با مقالهٔ خودش. این فهرست از خود مقاله‌ها ساخته می‌شود: `python3 tools/keywords.py`

- **روش:** سؤال‌های پرتکرار نوجوان، والد و مدرسه از نتیجه‌های جست‌وجوی فارسی، پیشنهادهای جست‌وجو و پرسش‌های رایج این حوزه جمع شد و هر سؤال یک صفحه گرفت تا دو صفحه با هم رقابت نکنند.
- **حد این فهرست:** عدد حجم جست‌وجو نداریم و ننوشته‌ایم. بعد از چند هفته، گزارش Search Console نشان می‌دهد کدام عبارت واقعاً بازدید می‌آورد؛ همان مبنای اصلاح بعدی است.
- **کلمه‌های برند:** بهار کمالی، بهار کمالی کوچ نوجوان، کوچ مسیر شغلی نوجوانان، کوچ نوجوان اصفهان، مدرسه مهارت‌های نرم وندا (صفحه‌های اصلی سایت، نه مقاله)."""
(journal.ROOT / "docs/project/KEYWORDS.md").write_text("\n".join([head, *rows]) + "\n", encoding="utf8")
print(n, "مقاله،", len(seen), "عبارت")
