// کارت‌های اشتراک‌گذاری ۱۲۰۰×۶۳۰ (assets/og). به Playwright نیاز دارد و سایت باید محلی باز باشد:
//   python3 -m http.server 8101        node tools/og.js http://127.0.0.1:8101 [نام کارت...]
// نوار پایین و تصویر، در برش مربعی پیام‌رسان‌ها هم کامل می‌مانند.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), IMG = 'assets/site-images/07_WEB/';
const [base, ...only] = process.argv.slice(2);
const cards = [
  ['home', 'از <em>شناخت</em> دنیای درون<br>تا <em>ساختن</em> دنیای بیرون.', 'کوچ توسعه فردی و مسیر شغلی نوجوانان', 'portrait-about-900.webp', 'photo'],
  ['about', 'سلام،<br>من بهار کمالی هستم.', 'کوچ توسعه فردی و مسیر شغلی نوجوانان', 'portrait-about-900.webp', 'photo soft'],
  ['13-15', 'وقت کشف‌کردن است؛<br>نه عجله برای جواب نهایی.', 'مسیر ۱۳ تا ۱۵ سال', 'art-13-15.svg', 'yellow'],
  ['16-18', 'بین دو گزینه مانده‌ای؟<br>اول معیارهای خودت.', 'مسیر ۱۶ تا ۱۸ سال', 'art-16-18.svg', 'purple'],
  ['coaching', 'کوچینگ، جایی برای<br>شنیدن سؤال‌های توست.', 'کوچینگ توسعه فردی و مسیر شغلی', 'art-roadmap.svg', 'paper'],
  ['parents', 'کنار نوجوانتان باشید،<br>نه به‌جای او.', 'برای والدین', 'parents-conversation.svg', 'purple'],
  ['exercise', 'پنج سؤال<br>برای شناختن خودت', 'رایگان، بدون ثبت‌نام، بدون نمره و برچسب', 'art-exercise.svg', 'bright'],
  ['growth', 'شش مهارت،<br>شش کار کوچک', 'توسعه فردی نوجوانان', 'home-self-discovery-introduction-1000.webp', 'paper'],
  ['journal', 'سؤال‌های رشته،<br>شغل و آینده', 'مجله خودشناسی', 'art-magazine.svg', 'yellow'],
  ['article-interests', 'چطور علایق خودم را<br>بهتر بشناسم؟', 'مجله خودشناسی', 'art-reflect.svg', 'purple'],
  ['article-fifteen', 'آیا در ۱۵ سالگی باید<br>شغل آینده‌ام را بدانم؟', 'مجله خودشناسی', 'art-13-15.svg', 'yellow'],
  ['article-parents', 'چطور بدون تحمیل نظر،<br>کنار نوجوانتان باشید؟', 'مجله خودشناسی، برای والدین', 'parents-conversation.svg', 'purple'],
];
const ART = { nohom: ['art-13-15.svg', 'yellow'], taghir: ['art-roadmap.svg', 'paper'], daneshgah: ['art-16-18.svg', 'purple'], shenakht: ['art-reflect.svg', 'yellow'], shoghl: ['art-steps.svg', 'paper'], tajrobe: ['start-contact-first-step-1000.webp', 'yellow'], tasmim: ['art-exercise.svg', 'purple'], khanevade: ['parents-conversation.svg', 'purple'], komak: ['art-envelope.svg', 'paper'] };
for (const t of JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/journal.json'), 'utf8')).topics) {
  for (const slug of t.items) {
    const f = path.join(ROOT, 'content/journal', slug + '.md');
    if (!fs.existsSync(f)) continue;
    cards.push(['journal/' + slug, /^title: *(.+)$/m.exec(fs.readFileSync(f, 'utf8'))[1], t.name, ...ART[t.id]]);
  }
}
const css = `@font-face{font-family:V;src:url(assets/fonts/vazirmatn-arabic.woff2);font-weight:100 900}
@font-face{font-family:V;src:url(assets/fonts/vazirmatn-latin.woff2);font-weight:100 900;unicode-range:U+0000-00FF}
body{margin:0;width:1200px;height:630px;font-family:V;color:#141412;display:grid;grid-template:1fr 88px/1fr 540px;overflow:hidden;background:#EBEBEB}
.yellow{background:#FFF6C9}.purple{background:#F1E9F7}.bright{background:#F0CF16}
.t{padding:0 70px 0 10px;align-self:center;display:flex;flex-direction:column;gap:20px}
h1{margin:0;font-weight:900;line-height:1.5;text-wrap:balance}em{font-style:normal;color:#834D9F}p{margin:0;font-size:29px;font-weight:700;color:#5A2F73}.bright p{color:#141412}
.a{display:grid;place-items:center;position:relative;overflow:hidden}.a img{width:430px;height:400px;object-fit:contain;position:relative;margin-right:20px}
.photo .a::before{content:"";position:absolute;width:480px;height:480px;border-radius:50%;background:#F0CF16;bottom:-70px;right:-30px;clip-path:inset(0 0 70px 0)}.photo .a{align-items:end}.photo .a{overflow:visible}.photo .a img{width:420px;height:525px;margin-right:-70px}
.b{grid-column:1/-1;background:#141412;color:#fff;display:flex;align-items:center;justify-content:center;gap:16px;font-size:30px;font-weight:800}.b img{width:60px;height:60px;background:#EBEBEB;border-radius:50%;padding:3px;box-sizing:border-box}.b span{font-weight:600;font-size:25px;color:#F0CF16;direction:ltr}`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  fs.mkdirSync(path.join(ROOT, 'assets/og/journal'), { recursive: true });
  await p.goto(base + '/robots.txt');
  let n = 0;
  for (const [name, title, sub, img, cls] of cards) {
    if (only.length && !only.includes(name)) continue;
    const len = Math.max(...title.replace(/<em>|<\/em>/g, '').split('<br>').map(s => s.length));
    const size = title.includes('<br>') ? (len > 23 ? 46 : len > 21 ? 50 : 56) : title.length > 58 ? 44 : 50;
    await p.setContent(`<html dir="rtl"><base href="${base}/"><style>${css}</style><body class="${cls}"><div class="t"><p>${sub}</p><h1 style="font-size:${size}px">${title}</h1></div><div class="a"><img src="${IMG}${img}"></div><div class="b"><img src="${IMG}logo-192.webp">بهار کمالی <span>baharkamaly.ir</span></div></body></html>`, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(ROOT, 'assets/og', name + '.jpg'), type: 'jpeg', quality: 82 });
    n += 1;
  }
  await b.close();
  console.log(n + ' کارت ساخته شد');
})();
