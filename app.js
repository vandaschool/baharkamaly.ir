'use strict';
/* همه تعامل‌های سایت. هیچ داده‌ای به سرور فرستاده یا در مرورگر ذخیره نمی‌شود.
   سایت بدون این فایل هم خوانده می‌شود؛ هر بخش فقط در صفحه خودش اجرا می‌شود. */
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const fa = n => Number(n).toLocaleString('fa-IR');

  const copyText = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* مرورگرهای داخلی پیام‌رسان‌ها */ }
    const was = document.activeElement, box = document.createElement('textarea');
    box.value = text; box.className = 'vh'; box.setAttribute('readonly', '');
    document.body.append(box); box.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    box.remove(); if (was && was.focus) was.focus({ preventScroll: true });
    return ok;
  };
  const say = (el, text) => { if (el) { el.textContent = ''; clearTimeout(el.later); el.later = setTimeout(() => { el.textContent = text; }, 60); } };

  /* اگر نوشته‌ای مانده باشد مرورگر پیش از بستن صفحه می‌پرسد؛ ولی هیچ‌وقت جلوی تماس فوری را نمی‌گیرد.
     لینک‌های دیگر در برگه تازه باز می‌شوند تا نوشته‌ها همین‌جا بمانند. */
  const guard = (unsaved, written = unsaved) => {
    let leaving = false;
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a) return;
      if ('tab' in a.dataset) { a.removeAttribute('target'); a.removeAttribute('rel'); delete a.dataset.tab; }
      if (a.target || !written()) return;
      if (/^(tel|mailto):/.test(a.href)) { leaving = true; setTimeout(() => { leaving = false; }, 2000); }
      else if (new URL(a.href).pathname !== location.pathname) { a.target = '_blank'; a.rel = 'noopener'; a.dataset.tab = ''; }
    }, true);
    addEventListener('beforeunload', e => { if (!leaving && unsaved()) { e.preventDefault(); e.returnValue = ''; } });
  };

  /* فهرست موبایل */
  const toggle = $('.menu-toggle'), nav = $('#site-nav');
  if (toggle && nav) {
    const set = open => { nav.toggleAttribute('data-open', open); toggle.setAttribute('aria-expanded', String(open)); };
    const close = () => { if (nav.contains(document.activeElement)) toggle.focus(); set(false); };
    toggle.addEventListener('click', () => set(!nav.hasAttribute('data-open')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.hasAttribute('data-open')) { close(); toggle.focus(); } });
    document.addEventListener('click', e => { if (!nav.contains(e.target) && !toggle.contains(e.target)) set(false); });
    nav.addEventListener('focusout', e => { if (e.relatedTarget && !nav.contains(e.relatedTarget) && e.relatedTarget !== toggle) set(false); });
  }

  /* لینکی که به یک سؤال یا موضوع بسته می‌رسد، همان را باز می‌کند */
  const reveal = () => { const d = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (d && d.matches('details')) { d.open = true; d.scrollIntoView(); } };
  reveal(); addEventListener('hashchange', reveal);

  /* رونوشت و فرستادن لینک صفحه */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const ok = await copyText(b.dataset.copy);
    say($(b.dataset.status), ok ? `${b.dataset.name} کپی شد.` : `کپی نشد؛ ${b.dataset.name} را با انگشت نگه دار و انتخاب کن.`);
  }));
  $$('[data-share]').forEach(b => b.addEventListener('click', async () => {
    const url = b.dataset.share ? new URL(b.dataset.share, location.href).href : location.href.split(/[?#]/)[0];
    const status = $(b.dataset.status);
    if (navigator.share) { try { await navigator.share({ title: b.dataset.title || document.title, url }); return; } catch (err) { if (err.name === 'AbortError') return; } }
    say(status, await copyText(url) ? 'لینک کپی شد و آماده فرستادن است.' : `لینک: ${url}`);
  }));

  /* جدول مقاله فقط وقتی پیمایش افقی دارد با صفحه‌کلید فوکوس می‌گیرد */
  if (window.ResizeObserver) $$('.table-wrap').forEach(w => new ResizeObserver(() => { if (w.scrollWidth > w.clientWidth + 1) w.tabIndex = 0; else w.removeAttribute('tabindex'); }).observe(w));

  /* روی کاغذ، جواب‌های بسته هم چاپ می‌شوند */
  let folded = [];
  addEventListener('beforeprint', () => { folded = $$('main details:not([open])'); folded.forEach(d => { d.open = true; }); });
  addEventListener('afterprint', () => { folded.forEach(d => { d.open = false; }); folded = []; });

  /* مجله: پیداکردن سؤال؛ چیزی جایی فرستاده یا نگه داشته نمی‌شود */
  const finder = $('[data-finder]');
  if (finder) {
    /* شکل گفتاری یا پیوستهٔ یک کلمه، به همان شکلی که در نوشته‌ها آمده */
    const SAME = Object.fromEntries('دونم:دانم دونه:داند خوام:خواهم خواد:خواهد خونم:خوانم بخونم:بخوانم خونه:خانه پشیمون:پشیمان پشیمونم:پشیمان پشیمانم:پشیمان متنفرم:پشیمان متنفر:پشیمان بابا:پدر بابام:پدر پدرم:پدر مامان:مادر مامانم:مادر مادرم:مادر پسرم:فرزند دخترم:فرزند بچم:فرزند فرزندم:فرزند دعوا:مخالف مخالفه:مخالف مخالفن:مخالف مخالفند:مخالف ترسم:ترس پول:درامد شغلم:شغل رشتم:رشته رشتمو:رشته نمرم:نمره مشاوره:مشاور کوچینگ:کوچ دانشجویی:دانشجو کشف:شناخت ذاره:مخالف ذارن:مخالف گذارد:مخالف گذارند:مخالف خودمم:خودم'.split(' ').map(x => x.split(':')));
    const plain = t => t.toLowerCase().replace(/[يئ]/g, 'ی').replace(/ؤ/g, 'و').replace(/ك/g, 'ک').replace(/[آأإ]/g, 'ا').replace(/[\u064B-\u0655\u0670\u0640]/g, '')
      .replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[\u200c\u00a0؟?،.«»؛:!()/_-]/g, ' ')
      .replace(/(^|\s)(ن?می)(?=\S{3})/g, '$1$2 ').split(/\s+/).filter(Boolean).map(w => SAME[w] || w).join(' ');
    const SMALL = new Set('خودمو خودشو خودتو را رو از به در و یا که چه چی چیه من منو تو خودم ام ای ها های هایم ات اش با برای است هست هستم دارم ندارم کنم چطور چگونه چجوری واقعا می نمی این ان برم بروم بشم بشه بده بدم شدم شد باشم باید اگه اگر دیگه خیلی هیچی کدوم کدام'.split(' '));
    /* این کلمه‌ها یعنی شاید کسی در خطر باشد: اول راه کمک، بعد نوشته‌ها */
    const CARE = [
      'خود ?کش(?!ف)', 'خود(م|ش)(و| را| رو) (می ?)?ب?کش(?!ف)', 'خود ?زنی', 'خودم(و| را| رو) (می ?|ب)?ز(نم|دم)', 'خودم(و| را| رو) خط', 'خودم(و| را| رو) (\\S+ ){0,3}(بنداز|پرت|حلق|خلاص|نابود)', 'حلق ?اویز',
      'قرص (\\S+ )?خورد(م|ه)', 'تیغ( |$)', '(بدنم|دستم|رگم|پوستم)(و| را| رو)? (می ?)?(بر(م|ید)|زخم|خط)', 'صدمه', 'اسیب', 'ن?بمیر',
      'می ?میر', 'مردن', 'مرگ', 'کاش (\\S+ )?(نبودم|مرده|می ?مردم)', 'نمی خواهم (دیگه |دیگر |این |اصلا )*(زندگی|زنده|باشم( |$))', 'زنده (نباش|باش|نمان|بمان|نمون|بمون)',
      'خسته (\\S+ ){0,2}زندگی', 'زندگی (\\S+ ){0,2}خسته', 'زندگی (\\S+ )?(بی ?معن|معنی ندار|معنا ندار|پوچ|بی ?فایده|فایده ندار)', 'از خودم (\\S+ )?(متنفر|پشیمان|بدم)', 'افسرد', 'غمگین',
      'نا ?امید', 'دلم گرفته', 'گریه', 'نمی ?(توانم|تونم) (دیگه |دیگر |اصلا )?ادامه (?!تحصیل)', 'خست(م|ه|ه ام) از همه', 'از همه ?(چیز|چی) خست', 'حالم (خیلی |اصلا )?(بد|خراب|خوب نیست|خوش نیست)', 'ازار', 'اذیت', 'قلدر', 'مسخره? ?(ا?م|مان) ', 'لمسم? ', 'تجاوز',
      'کتک', 'تهدید', 'اخاذی', 'باج(?!ناق)', 'سوء? ?استفاده', 'دست درازی',
      '(بهم|به من) دست', 'دست (می ?)?زد( |$)', '(عکس|فیلم)\\S* (\\S+ ){0,2}پخش', '(پدر|مادر|برادرم?|داداشم?|معلمم?|منو|مرا|من را) (\\S+ ){0,2}می ?زن(ه|د|ن)( |$)', '(خانه|خانه ام) (\\S+ )?فرار', 'فرار (\\S+ )?خانه',
      'زور (\\S+ )?(شوهر|عروس|ازدواج)', 'ازدواج اجباری', 'اعتیاد(?! (به )?(گوشی|موبایل|بازی|اینترنت|فضای|کار))', 'معتاد(?! (به )?(گوشی|موبایل|بازی|اینترنت|فضای|کار))', 'مواد (مخدر|می ?کش|می ?زن)',
    ].map(x => new RegExp(`(^| )${x}`));
    const input = $('input', finder), status = $('[data-finder-status]', finder), none = $('[data-finder-none]', finder), care = $('[data-finder-care]', finder), topics = $$('.topic');
    const rows = $$('.qlist a').map(a => ({ li: a.parentElement, care: 'care' in a.dataset, text: ` ${plain(`${a.textContent} ${a.dataset.k || ''} ${$('h3', a.closest('.topic')).textContent}`)}` })).map(r => ({ ...r, tight: r.text.replace(/\s+/g, '') }));
    /* کلمه کوتاه فقط از ابتدای کلمه، تا «آزار» به «بازار» نرسد */
    const has = (r, w) => r.text.includes(` ${w}`) || (w.length > 4 && r.tight.includes(w));
    const counts = topics.map(t => $('.topic__n', t)), totals = counts.map(c => c.textContent), wasOpen = topics.map(t => t.open);
    let timer = 0;
    finder.hidden = false;
    const search = () => {
      const typed = plain(input.value), all = typed.split(' ').filter(Boolean), main = all.filter(w => !SMALL.has(w)), words = [...new Set(main.length ? main : all)];
      const danger = CARE.some(x => x.test(typed)), hits = words.map(w => rows.filter(r => has(r, w)));
      /* کلمه کمیاب مهم‌تر از «رشته» و «شغل» است */
      const score = rows.map(r => hits.reduce((s, h) => s + (h.includes(r) ? 1 / h.length : 0), 0)), top = Math.max(...score), exact = words.length > 0 && rows.some(r => hits.every(h => h.includes(r)));
      const shown = rows.map((r, k) => (danger && r.care) || ((exact || !danger) && top > 0 && score[k] > top - 1e-9)), n = shown.filter(Boolean).length;
      const found = words.length > 0 && n > 0 && (exact || danger || n < 13);
      rows.forEach((r, k) => { r.li.hidden = found && !shown[k]; });
      topics.forEach((t, k) => {
        const seen = $$('.qlist li', t).filter(li => !li.hidden).length;
        t.hidden = !seen; t.open = found ? seen > 0 : wasOpen[k];
        counts[k].textContent = found && !totals[k].startsWith(`${fa(seen)} `) ? `${fa(seen)} از ${totals[k]}` : totals[k];
      });
      care.hidden = !danger; none.hidden = !words.length || found;
      const text = !found || (danger && !exact) ? '' : exact ? `${fa(n)} سؤال پیدا شد.` : `دقیقاً همین را نداریم؛ ${fa(n)} سؤال نزدیک به آن هست.`;
      clearTimeout(timer);
      if (text) timer = setTimeout(() => { status.textContent = text; }, 400); else status.textContent = '';
    };
    input.addEventListener('input', () => {
      search();
      const top = finder.getBoundingClientRect().top;
      if (input.value && (top > innerHeight / 4 || top < 60)) finder.scrollIntoView({ block: 'start', behavior: calm() ? 'instant' : 'smooth' });
    });
    finder.addEventListener('submit', e => { e.preventDefault(); const a = input.value.trim() && (!care.hidden ? $('a', care) : !none.hidden ? $('a', none) : $$('.qlist a').find(x => x.offsetParent)); if (a) { a.focus(); if (document.activeElement !== a) setTimeout(() => a.focus(), 60); } });
    /* برگشت از یک نوشته: همان موضوع باز است و جای خواننده گم نمی‌شود. متن جست‌وجو عمداً نگه داشته نمی‌شود. */
    $$('.qlist a').forEach(a => a.addEventListener('click', () => history.replaceState({ topic: a.closest('.topic').id, link: a.getAttribute('href') }, '')));
    const seat = history.state && topics.findIndex(t => t.id === history.state.topic);
    if (seat !== null && seat >= 0) {
      topics[seat].classList.add('is-back'); topics[seat].open = wasOpen[seat] = true;
      const link = $$('a', topics[seat]).find(a => a.getAttribute('href') === history.state.link);
      if (link) {
        history.scrollRestoration = 'manual';
        /* تا یک ثانیه، اگر چیدمان با رسیدن فونت و تصویر جابه‌جا شد، ردیف در دید می‌ماند؛ با اولین حرکت خواننده تمام می‌شود */
        let left = 10;
        ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(n => addEventListener(n, () => { left = 0; }, { once: true, passive: true }));
        const hold = () => { if (left-- > 0) { link.scrollIntoView({ block: 'center', behavior: 'instant' }); setTimeout(hold, 100); } };
        addEventListener('load', hold);
      }
    }
  }

  /* ۱۳ تا ۱۵: تجربه‌های این هفته */
  const tries = $('[data-tries]');
  if (tries) {
    const boxes = $$('input[type=checkbox]', tries), items = $$('[data-kind]', tries), status = $('[data-tries-status]', tries);
    const paint = animated => {
      const on = boxes.filter(b => b.checked).map(b => b.value);
      const filter = () => items.forEach(li => { li.hidden = on.length > 0 && !on.includes(li.dataset.kind); });
      if (animated && document.startViewTransition && !calm()) {
        items.forEach((li, i) => { li.style.viewTransitionName = `try-${i}`; });
        document.startViewTransition(filter);
      } else filter();
      status.textContent = on.length ? `${fa(on.length)} تجربه برای انتخاب‌های تو` : 'همه تجربه‌ها را می‌بینی؛ هر کدام را که دوست داری انتخاب کن.';
    };
    boxes.forEach(b => b.addEventListener('change', () => paint(true)));
    paint(false);
  }

  /* ۱۶ تا ۱۸: کاغذ سه معیار */
  const sheet = $('[data-sheet]');
  if (sheet) {
    const opts = $$('[data-option]', sheet), names = $$('[data-option-name]', sheet);
    const label = i => opts[i].value.trim() || `گزینه ${i ? 'دوم' : 'اول'}`;
    const rename = () => names.forEach(n => { n.textContent = label(Number(n.dataset.optionName)); });
    opts.forEach(o => o.addEventListener('input', rename));
    const out = $('[data-outcome]', sheet), status = $('[data-sheet-status]', sheet), copy = $('[data-sheet-copy]', sheet), more = $('[data-sheet-next]', sheet);
    let text = '', copied = false;
    const line = (tag, content, cls) => { const el = document.createElement(tag); el.textContent = content; if (cls) el.className = cls; return el; };
    sheet.addEventListener('submit', e => {
      e.preventDefault();
      const rows = $$('.criterion', sheet).map(row => ({
        name: $('input[type=text]', row).value.trim(),
        state: [0, 1].map(i => ($(`input[data-cell="${i}"]:checked`, row) || {}).value)
      })).filter(r => r.name);
      out.replaceChildren();
      const title = line('h3', ''); title.tabIndex = -1; out.append(title);
      if (!rows.length) {
        title.textContent = 'اول یک معیار بنویس.';
        out.append(line('p', 'مثلاً: «چیزی که هر روز انجامش می‌دهم برایم جذاب باشد.» یکی هم برای شروع کافی است.'));
        text = ''; copy.hidden = true;
      } else {
        const left = rows.some(row => row.state.some(s => s !== 'know'));
        title.textContent = left ? 'این سؤال‌ها را بپرس' : 'برای هر دو گزینه چیزی می‌دانی.';
        text = `معیارهای من: ${rows.map(r => r.name).join('، ')}\n\n`;
        const list = document.createElement('ul'); list.className = 'ticks mt-3';
        [0, 1].forEach(i => {
          const ask = rows.filter(r => r.state[i] !== 'know').map(r => `چقدر با این معیار من جور است: ${r.name.replace(/[؟?.]+$/, '')}؟`);
          const li = line('li', ask.length ? `از کسی که «${label(i)}» را از نزدیک می‌شناسد بپرس:` : `درباره «${label(i)}» برای همه معیارهایت چیزی می‌دانی. حالا ببین با معیار اولت چقدر جور است.`);
          text += `${li.textContent}\n${ask.map(q => `- ${q}\n`).join('')}`;
          if (ask.length) { const inner = document.createElement('ul'); inner.className = 'asks'; ask.forEach(q => inner.append(line('li', q))); li.append(inner); }
          list.append(li);
        });
        out.append(list, line('p', left ? 'این هفته فقط یکی از این سؤال‌ها را بپرس: از مشاور یا معلم مدرسه، یا آشنایی که همان رشته را خوانده یا در همان کار است. اگر او را نمی‌شناسی، پیش از پیام یا دیدار، پدر، مادر یا بزرگ‌تری که به او اعتماد داری در جریان باشد.' : 'این هفته معیار اولت را با آشنایی که همان رشته را خوانده یا در همان کار است مرور کن؛ شاید چیزی که می‌دانی فقط شنیده باشی.', 'mt-3'));
        text += '\nاین کاغذ نمره نمی‌دهد و به‌جای من انتخاب نمی‌کند.\n';
        copy.hidden = false;
      }
      copied = false; more.hidden = !text; status.textContent = '';
      title.focus();
    });
    /* فهرست کهنه نباید کپی شود */
    const stale = () => { copied = false; if (!text) return; text = ''; copy.hidden = more.hidden = true; say(status, 'چیزی را عوض کردی؛ فهرست را دوباره بساز.'); };
    sheet.addEventListener('input', stale); sheet.addEventListener('change', stale);
    copy.addEventListener('click', async () => { copied = await copyText(text); say(status, copied ? 'فهرستت کپی شد؛ جایی بگذارش که خودت راحتی.' : 'کپی نشد؛ متن را با انگشت نگه دار و انتخاب کن.'); });
    guard(() => !copied && $$('input[type=text]', sheet).some(i => i.value.trim()));
  }

  /* تمرین پنج‌سؤالی */
  const app = $('#discovery-app');
  if (!app) return;
  const SETS = {
    '13-15': {
      label: '۱۳ تا ۱۵ سال',
      questions: [
        ['این روزها سر چه کاری بودی که دلت نمی‌خواست زود تمام شود؟', ['ساختن', 'کشیدن', 'بازی', 'حرف‌زدن با دوستم', 'خواندن', 'ورزش']],
        ['اگر یک بعدازظهر آزاد داشتی، دوست داشتی چه چیزی را امتحان کنی یا یاد بگیری؟', ['آشپزی', 'برنامه‌نویسی', 'ساز', 'عکاسی', 'یک زبان تازه', 'تعمیر']],
        ['آخرین باری که با خودت گفتی «خوب شد انجامش دادم»، چه کار کرده بودی؟', ['به کسی کمک کردم', 'چیزی ساختم', 'چیز سختی یاد گرفتم', 'حرفم را زدم']],
        ['در دوستی یا کار گروهی، چه چیزی برایت مهم است؟', ['صداقت', 'خنده و شوخی', 'اینکه حرفم شنیده شود', 'نظم', 'انصاف']],
        ['یک کار کوچک که همین هفته می‌شود امتحانش کرد چیست؟', ['نیم ساعت تمرین', 'پرسیدن از یک آشنا', 'ساختن یک نمونه', 'دیدن یک آموزش']]
      ],
      labels: ['دلم نمی‌خواست تمام شود', 'دوست دارم امتحان کنم', 'خوب شد انجامش دادم', 'در جمع برایم مهم است', 'قدم کوچک این هفته'],
      empty: 'یکی از نُه تجربه کوچک را که کنجکاوت می‌کند، نیم ساعت امتحان کن. لازم نیست از قبل بدانی دوستش داری.',
      next: ['یک قدم برای این هفته', 'یک کار کوچک را که دوست داری، نیم ساعت امتحان کن. اگر چیزی به ذهنت نمی‌رسد، یکی از نُه تجربه کوچک را بردار. بعد فقط همین را بنویس: چه چیزش را دوست داشتی؟', 'نُه تجربه کوچک را ببینم', '/teen-13-15#tries']
    },
    '16-18': {
      label: '۱۶ تا ۱۸ سال',
      questions: [
        ['کدام درس، کار یا موضوع هست که حتی بدون نمره هم سراغش می‌روی؟', ['زیست', 'ادبیات', 'کامپیوتر', 'طراحی', 'کارهای فنی', 'آدم‌ها و گفت‌وگو']],
        ['در چه کاری حس می‌کنی از پارسال بهتر شده‌ای؟', ['حل مسئله', 'نوشتن', 'کار گروهی', 'برنامه‌ریزی', 'حرف‌زدن جلوی جمع']],
        ['در زندگی و کار آینده، چه چیزی برایت مهم است که کنار گذاشته نشود؟', ['استقلال', 'درآمد مطمئن', 'کمک به آدم‌ها', 'وقت آزاد', 'یادگرفتن', 'نزدیک‌بودن به خانواده']],
        ['درباره رشته‌ها یا کارهایی که به ذهنت می‌آید، چه چیزی را هنوز نمی‌دانی؟', ['درس‌هایش', 'بازار کارش', 'هزینه‌اش', 'یک روز کاری‌اش', 'هنوز گزینه‌ای ندارم']],
        ['برای اینکه کمی بیشتر بدانی، از چه کسی می‌توانی بپرسی یا چه چیزی را از نزدیک ببینی؟', ['یک دانشجوی آشنا', 'مشاور مدرسه', 'یک آشنای شاغل', 'دیدن محل کار یک آشنا']]
      ],
      labels: ['حتی بدون نمره سراغش می‌روم', 'در این بهتر شده‌ام', 'برای آینده‌ام مهم است', 'هنوز نمی‌دانم', 'برای اینکه بیشتر بدانم'],
      empty: 'یک چیز را که در کار و زندگی آینده برایت مهم است بنویس؛ همان می‌شود معیار اولت. لازم نیست امروز انتخاب کنی.',
      next: ['یک قدم برای این هفته', 'سه چیزی را که در کار و زندگی آینده برایت مهم است بنویس. اگر دو گزینه در ذهنت هست، کنارشان بگذار؛ اگر نیست، همین سه معیار برای شروع کافی است. لازم نیست امروز انتخاب کنی.', 'کاغذ سه معیار را باز کنم', '/teen-16-18#criteria']
    }
  };
  const part = { intro: $('[data-part=intro]', app), form: $('[data-part=form]', app), result: $('[data-part=result]', app) };
  const question = $('#exercise-question'), answer = $('#exercise-answer'), label = $('[data-progress-label]', app), bars = $$('.progress i', app);
  const words = $('[data-words]', app), back = $('[data-back]', app), next = $('[data-next]', app), skip = $('[data-skip]', app);
  const list = $('[data-answers]', app), typed = $('[data-words-status]', app), saved = $('[data-notes-status]', app), dialog = $('[data-restart-dialog]', app);
  /* پاسخ هر گروه سنی جدا و فقط در حافظه همین صفحه می‌ماند */
  const blank = () => ['', '', '', '', ''];
  const store = { '13-15': blank(), '16-18': blank() }, unsaved = new Set();
  let age = null, index = 0, answers = store['13-15'], editing = false;
  const pick = which => { age = which; answers = store[which]; };
  const hush = () => [typed, saved, $('[data-window-status]', app)].forEach(el => { clearTimeout(el.later); el.textContent = ''; });

  const filled = (notes = answers) => notes.some(a => a.trim());
  const show = name => Object.entries(part).forEach(([k, el]) => { el.hidden = k !== name; });
  const keep = () => { if (!part.form.hidden) { const v = answer.value.slice(0, 1200); if (v !== answers[index]) unsaved.add(age); answers[index] = v; } };
  const go = (el, focus) => { if (focus) { el.focus({ preventScroll: true }); app.scrollIntoView({ block: 'start' }); } };

  /* کلمه‌های کمکی روشن و خاموش می‌شوند و همیشه با متن کادر یکی‌اند */
  const parts = () => answer.value.split('،').map(s => s.trim()).filter(Boolean);
  const mark = () => $$('.word', words).forEach(b => b.setAttribute('aria-pressed', String(parts().includes(b.textContent))));

  /* «پنجره من»: عکسی از کلمه‌های خود نوجوان که همین‌جا روی دستگاه کشیده می‌شود.
     هر جواب یک شیشه مات است؛ سؤالی که رد شده، شیشه شفاف می‌ماند و منظره از پشتش پیداست. */
  const pane = { box: $('[data-window]', app), figure: $('[data-window-figure]', app), status: $('[data-window-status]', app), canvas: null, cut: false, turn: 0 };
  const drawWindow = (labels, notes) => {
    const W = 1080, H = 1440, INK = '#141412', YELLOW = '#F0CF16', PURPLE = '#834D9F', FONT = 'Vazirmatn,Tahoma,sans-serif';
    const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
    const [canvas, ctx] = sheet(W, H);
    /* نوشتن فارسی: شکستن خط، دوطرف‌ترازکردن و کوچک‌کردن تا جا شود */
    ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
    const font = (weight, size) => { ctx.font = `${weight} ${size}px ${FONT}`; };
    const wide = t => ctx.measureText(t).width;
    const wrap = (text, max) => {
      const lines = []; let line = [];
      const words = text.split(/\s+/).filter(Boolean).flatMap(word => {
        if (wide(word) <= max) return [word];
        const bits = ['']; for (const ch of word) { if (wide(bits[bits.length - 1] + ch) > max) bits.push(''); bits[bits.length - 1] += ch; } return bits;
      });
      words.forEach(word => { if (line.length && wide([...line, word].join(' ')) > max) { lines.push(line); line = []; } line.push(word); });
      if (line.length) lines.push(line);
      return lines;
    };
    const write = (text, box, weight, sizes, color) => {
      let size, lines, room, cut = false;
      for (size of sizes) { font(weight, size); lines = wrap(text, box.w); room = Math.floor(box.h / (size * 1.55)); if (lines.length <= room) break; }
      if (lines.length > room) { cut = true; lines = lines.slice(0, room); const last = lines[room - 1]; while (last.length > 1 && wide(`${last.join(' ')}…`) > box.w) last.pop(); last[last.length - 1] += '…'; }
      ctx.fillStyle = color;
      lines.forEach((line, i) => {
        const y = box.y + size * 1.55 * (i + .72), spare = (box.w - line.reduce((sum, word) => sum + wide(word), 0)) / (line.length - 1);
        if (i < lines.length - 1 && line.length > 1 && spare < size * (line.length > 3 ? .9 : .6) && !/[A-Za-z0-9]/.test(line.join(''))) { let x = box.x + box.w; line.forEach(word => { ctx.fillText(word, x, y); x -= wide(word) + spare; }); }
        else ctx.fillText(line.join(' '), box.x + box.w, y);
      });
      return { cut, h: lines.length * size * 1.55 };
    };

    /* لبه پنجره به اندازه قدم این هفته بلند می‌شود و قاب بقیه جا را می‌گیرد */
    const step = notes[4], big = [54, 48, 42, 37, 33], stepBox = { x: 72, y: 0, w: W - 144, h: 170 };
    const ledge = step ? 108 + write(step, stepBox, 750, big, 'transparent').h : 48;
    const frame = { x: 60, y: 206, w: 960, h: 1118 - ledge }, rim = 18, bar = 18;
    const view = { x: frame.x + rim, y: frame.y + rim, w: frame.w - rim * 2, h: frame.h - rim * 2 };
    const block = (c, x, y, w, h, r, foot = r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, foot); c.arcTo(x, y + h, x, y, foot); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    const glow = (x, y, r, rgb, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.55, `rgba(${rgb},${a / 3})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };

    /* منظره، با همان خط و رنگ تصویرهای سایت */
    const [scene, s] = sheet(view.w, view.h), w = view.w, h = view.h;
    const shape = (fill, draw, line = 5) => { s.beginPath(); draw(); if (fill) { s.fillStyle = fill; s.fill(); } if (line) { s.lineWidth = line; s.stroke(); } };
    s.strokeStyle = INK; s.lineJoin = s.lineCap = 'round';
    const sky = s.createLinearGradient(w, 0, 0, h * .6); sky.addColorStop(0, '#CDB7DA'); sky.addColorStop(.55, '#F3ECF5'); sky.addColorStop(1, '#FBF0B4'); s.fillStyle = sky; s.fillRect(0, 0, w, h);
    const sun = { x: w * .25, y: h * .37, r: 78 };
    shape(YELLOW, () => s.arc(sun.x, sun.y, sun.r, 0, 7));
    shape('', () => { for (let i = 0; i <= 8; i += 1) { const a = Math.PI + i * Math.PI / 8; s.moveTo(sun.x + Math.cos(a) * 108, sun.y + Math.sin(a) * 108); s.lineTo(sun.x + Math.cos(a) * (i % 2 ? 132 : 148), sun.y + Math.sin(a) * (i % 2 ? 132 : 148)); } });
    const cloud = (x, y, k) => shape('#fff', () => { s.moveTo(x, y); s.bezierCurveTo(x - 50 * k, y, x - 46 * k, y - 52 * k, x, y - 46 * k); s.bezierCurveTo(x + 14 * k, y - 104 * k, x + 104 * k, y - 100 * k, x + 112 * k, y - 48 * k); s.bezierCurveTo(x + 172 * k, y - 58 * k, x + 176 * k, y, x + 124 * k, y); s.closePath(); });
    cloud(w * .7, h * .17, 1.05); cloud(w * .1, h * .12, .62);
    s.setLineDash([4, 15]); shape('', () => { s.moveTo(w * .56, h * .41); s.bezierCurveTo(w * .62, h * .24, w * .74, h * .42, w * .69, h * .35); s.bezierCurveTo(w * .66, h * .28, w * .78, h * .27, w * .83, h * .29); }, 4); s.setLineDash([]);
    shape(YELLOW, () => { s.moveTo(w * .94, h * .235); s.lineTo(w * .835, h * .275); s.lineTo(w * .868, h * .292); s.lineTo(w * .885, h * .325); s.closePath(); });
    shape('', () => { s.moveTo(w * .94, h * .235); s.lineTo(w * .868, h * .292); }, 4);
    shape(PURPLE, () => { s.moveTo(-9, h * .52); s.bezierCurveTo(w * .1, h * .36, w * .26, h * .4, w * .4, h * .49); s.bezierCurveTo(w * .62, h * .36, w * .86, h * .38, w + 9, h * .47); s.lineTo(w + 9, h + 9); s.lineTo(-9, h + 9); s.closePath(); });
    shape(YELLOW, () => { s.moveTo(-9, h * .6); s.bezierCurveTo(w * .22, h * .47, w * .5, h * .53, w * .66, h * .6); s.bezierCurveTo(w * .8, h * .55, w * .92, h * .55, w + 9, h * .58); s.lineTo(w + 9, h + 9); s.lineTo(-9, h + 9); s.closePath(); });
    shape('#FBF9F3', () => { s.moveTo(w * .3, h * .528); s.bezierCurveTo(w * .5, h * .57, w * .1, h * .64, w * .2, h * .71); s.bezierCurveTo(w * .32, h * .79, w * .46, h * .84, w * .34, h + 9); s.lineTo(w * .02, h + 9); s.bezierCurveTo(w * .22, h * .9, w * .04, h * .8, w * .07, h * .71); s.bezierCurveTo(w * .1, h * .62, w * .36, h * .57, w * .3, h * .528); s.closePath(); });
    shape(PURPLE, () => { s.moveTo(w * .4, h + 9); s.bezierCurveTo(w * .56, h * .84, w * .82, h * .8, w + 9, h * .87); s.lineTo(w + 9, h + 9); s.closePath(); });
    const post = { x: w * .77, y: h * .6 };
    shape('#fff', () => s.rect(post.x - 9, post.y, 18, h * .25));
    shape('#fff', () => { s.moveTo(post.x - 62, post.y + 22); s.lineTo(post.x + 66, post.y + 22); s.lineTo(post.x + 96, post.y + 52); s.lineTo(post.x + 66, post.y + 82); s.lineTo(post.x - 62, post.y + 82); s.closePath(); });
    shape(PURPLE, () => { s.moveTo(post.x + 62, post.y + 100); s.lineTo(post.x - 66, post.y + 100); s.lineTo(post.x - 96, post.y + 130); s.lineTo(post.x - 66, post.y + 160); s.lineTo(post.x + 62, post.y + 160); s.closePath(); });
    const sprout = (x, y, k) => { shape('', () => { s.moveTo(x, y); s.quadraticCurveTo(x - 4 * k, y - 34 * k, x, y - 58 * k); }); shape('#FBF9F3', () => { s.moveTo(x, y - 54 * k); s.quadraticCurveTo(x + 10 * k, y - 98 * k, x + 52 * k, y - 92 * k); s.quadraticCurveTo(x + 46 * k, y - 54 * k, x, y - 54 * k); }); shape(PURPLE, () => { s.moveTo(x, y - 44 * k); s.quadraticCurveTo(x - 10 * k, y - 82 * k, x - 48 * k, y - 76 * k); s.quadraticCurveTo(x - 42 * k, y - 42 * k, x, y - 44 * k); }); };
    sprout(w * .4, h * .74, 1);

    /* زمینه: نور بنفش درون و نور زرد بیرون */
    ctx.fillStyle = '#F4F3F4'; ctx.fillRect(0, 0, W, H);
    glow(W, 0, 1000, '131,77,159', .5); glow(0, H, 1000, '240,207,22', .8);

    write('پنجره من', { x: 220, y: 56, w: 800, h: 130 }, 850, [82], INK);
    let when = ''; try { const part = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long', year: 'numeric' }).formatToParts(new Date()); when = ['month', 'year'].map(k => part.find(x => x.type === k).value).join(' '); } catch { /* مرورگر بدون تقویم فارسی */ }
    ctx.textAlign = 'left'; font(500, 36); ctx.fillStyle = INK; ctx.fillText(when, 64, 147); ctx.textAlign = 'right';

    /* قاب و چهار شیشه */
    ctx.save(); ctx.shadowColor = 'rgba(90,47,115,.34)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 34; ctx.fillStyle = '#fff'; block(ctx, frame.x, frame.y, frame.w, frame.h, 56, 6); ctx.fill(); ctx.restore();
    const [small, a] = sheet(w / 8, h / 8), [tiny, b] = sheet(w / 40, h / 40), [soft, c] = sheet(w / 8, h / 8);
    a.drawImage(scene, 0, 0, small.width, small.height); b.drawImage(small, 0, 0, tiny.width, tiny.height); c.drawImage(tiny, 0, 0, soft.width, soft.height);
    const pw = (view.w - bar) / 2, ph = (view.h - bar) / 2; let cut = false;
    [[1, 0], [0, 0], [1, 1], [0, 1]].forEach(([col, row], i) => {
      const x = view.x + col * (pw + bar), y = view.y + row * (ph + bar), note = notes[i];
      ctx.save(); block(ctx, x, y, pw, ph, 36); ctx.clip();
      ctx.drawImage(note ? soft : scene, view.x, view.y, view.w, view.h);
      if (note) { ctx.fillStyle = 'rgba(255,255,255,.68)'; ctx.fillRect(x, y, pw, ph); }
      ctx.restore();
      if (!note) return;
      const top = write(labels[i], { x: x + 34, y: y + 28, w: pw - 68, h: 56 }, 600, [34, 31, 28], '#5A2F73').h;
      cut = write(note, { x: x + 34, y: y + 36 + top, w: pw - 68, h: ph - top - 62 }, 750, big, INK).cut || cut;
    });

    /* لبه پنجره: قدم این هفته */
    const sill = { x: 28, y: frame.y + frame.h, w: W - 56, h: ledge };
    ctx.save(); ctx.shadowColor = 'rgba(90,47,115,.3)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 22; ctx.fillStyle = step ? YELLOW : '#fff'; block(ctx, sill.x, sill.y, sill.w, sill.h, step ? 40 : 24); ctx.fill(); ctx.restore();
    if (step) {
      const top = write(labels[4], { ...stepBox, y: sill.y + 20 }, 600, [34], INK).h;
      cut = write(step, { ...stepBox, y: sill.y + 24 + top }, 750, big, INK).cut || cut;
    }
    ctx.textAlign = 'center'; ctx.direction = 'ltr'; font(600, 32); ctx.fillStyle = INK; ctx.fillText('baharkamaly.ir', W / 2, H - 48);
    return { canvas, cut };
  };
  const clearWindow = () => { pane.turn += 1; pane.canvas = null; pane.box.hidden = true; pane.figure.replaceChildren(); };
  const paintWindow = async () => {
    clearWindow();
    if (!filled()) return;
    const mine = pane.turn, labels = SETS[age].labels, notes = answers.map(n => n.trim());
    try { await Promise.all([document.fonts.load('750 54px Vazirmatn', 'پنجره'), document.fonts.load('750 54px Vazirmatn', 'bahar')]); } catch { /* با فونت جایگزین کشیده می‌شود */ }
    if (mine !== pane.turn) return;
    try {
      const { canvas, cut } = drawWindow(labels, notes), img = new Image(canvas.width, canvas.height);
      img.alt = 'پنجره من: پنجره‌ای که روی هر شیشه‌اش یکی از جواب‌هایت نوشته شده. همان جواب‌ها در فهرست پایین هم هست.';
      img.src = canvas.toDataURL('image/png');
      pane.canvas = canvas; pane.cut = cut; pane.figure.replaceChildren(img); pane.box.hidden = false;
      $('[data-window-open]', app).hidden = notes.slice(0, 4).every(Boolean); $('[data-window-cut]', app).hidden = !cut;
    } catch { clearWindow(); }
  };

  const paintQuestion = (focus = true) => {
    hush();
    const [q, hints] = SETS[age].questions[index];
    show('form');
    question.textContent = q; answer.value = answers[index];
    label.textContent = `سؤال ${fa(index + 1)} از ${fa(5)}`;
    bars.forEach((b, i) => b.classList.toggle('on', i <= index));
    back.textContent = editing ? 'برگردم به یادداشت‌ها' : index === 0 ? 'تغییر گروه سنی' : 'سؤال قبلی';
    next.textContent = editing ? 'ثبت همین پاسخ' : index === 4 ? 'یادداشت‌هایم را ببینم' : 'سؤال بعدی';
    skip.hidden = editing;
    words.replaceChildren(...hints.map(h => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'word'; b.textContent = h;
      b.addEventListener('click', () => {
        const had = parts().includes(h), v = answer.value.trimEnd();
        if (!had && v.length + h.length + 2 > 1200) { say(typed, 'جا برای کلمه تازه نمانده؛ کمی از متن را کوتاه کن.'); return; }
        answer.value = had ? parts().filter(x => x !== h).join('، ') : v ? `${v.replace(/[\s،,]+$/, '')}، ${h}` : h;
        keep(); mark(); say(typed, had ? `«${h}» برداشته شد.` : `«${h}» اضافه شد.`);
      });
      return b;
    }));
    mark();
    part.form.classList.remove('step-in'); void part.form.offsetWidth; part.form.classList.add('step-in');
    go(question, focus);
  };

  const paintResult = (focus = true) => {
    hush();
    const set = SETS[age], has = filled();
    show('result');
    $('[data-result-title]', app).textContent = has ? 'این‌ها را خودت درباره خودت نوشتی.' : 'هنوز چیزی ننوشته‌ای و این هیچ اشکالی ندارد.';
    $('[data-result-text]', app).textContent = has
      ? 'این یادداشت‌ها شخصیت یا شغل آینده‌ات را تعیین نمی‌کنند. فقط سرنخ‌اند؛ می‌توانی هر وقت خواستی عوضشان کنی.'
      : 'گاهی فقط خواندن سؤال‌ها کافی است. هر وقت خواستی، از هر کدام که راحت‌تر بود شروع کن.';
    list.replaceChildren(...set.questions.flatMap(([q], i) => {
      if (!answers[i].trim()) return [];
      const li = document.createElement('li'), strong = document.createElement('strong'), p = document.createElement('p'), b = document.createElement('button');
      strong.textContent = q; p.textContent = answers[i].trim();
      b.type = 'button'; b.className = 'textbtn'; b.textContent = 'ویرایش'; b.setAttribute('aria-label', `ویرایش پاسخ: ${q}`);
      b.addEventListener('click', () => { editing = true; index = i; push(); paintQuestion(); });
      li.append(strong, p, b); return [li];
    }));
    $$('[data-has]', app).forEach(el => { el.hidden = !has; });
    $$('[data-empty]', app).forEach(el => { el.hidden = has; });
    const [t, d, l, href] = set.next;
    $('[data-next-title]', app).textContent = t; $('[data-next-text]', app).textContent = has ? d : set.empty;
    const a = $('[data-next-link]', app); a.textContent = l; a.href = href;
    paintWindow();
    go($('[data-result-title]', app), focus);
  };

  /* دکمه برگشت مرورگر، سؤال قبلی را نشان می‌دهد و نوشته‌ها می‌مانند */
  const push = (view = 'q') => history.pushState({ view, index, age, editing }, '');
  const restore = s => {
    keep();
    if (!s || !s.view || !s.age) { editing = false; show('intro'); go($('h2', part.intro), true); return; }
    pick(s.age); index = s.index; editing = s.editing;
    if (s.view === 'r') paintResult(); else paintQuestion();
  };
  /* رفتن به محتوا نباید یک قدم به تاریخچه تمرین اضافه کند */
  $('.skip').addEventListener('click', e => { e.preventDefault(); const m = $('#main'); m.tabIndex = -1; m.focus(); m.scrollIntoView(); });
  addEventListener('popstate', e => { if (!e.state && location.hash) return; restore(e.state); });
  guard(() => { keep(); return [...unsaved].some(k => filled(store[k])); }, () => { keep(); return Object.values(store).some(filled); });

  const start = (which, focus = true) => { pick(which); index = 0; editing = false; push(); paintQuestion(focus); };
  $$('[data-age]', app).forEach(b => b.addEventListener('click', () => start(b.dataset.age)));
  const forward = () => {
    keep();
    if (editing || index === 4) { editing = false; push('r'); paintResult(); } else { index += 1; push(); paintQuestion(); }
  };
  part.form.addEventListener('submit', e => { e.preventDefault(); forward(); });
  skip.addEventListener('click', forward);
  back.addEventListener('click', () => {
    keep();
    if (editing) { editing = false; push('r'); paintResult(); } else if (index === 0) { history.pushState(null, ''); show('intro'); go($('h2', part.intro), true); } else { index -= 1; push(); paintQuestion(); }
  });
  answer.addEventListener('input', () => {
    keep(); mark();
    const left = 1200 - answer.value.length;
    if (left > 200) { if (typed.textContent) hush(); } else { clearTimeout(typed.later); typed.later = setTimeout(() => { typed.textContent = `تا سقف متن ${fa(left)} نویسه مانده.`; }, 600); }
  });

  const asText = () => `یادداشت‌های من (${SETS[age].label})\n\n` + SETS[age].questions.flatMap(([q], i) => answers[i].trim() ? [`${q}\n${answers[i].trim()}\n`] : []).join('\n') +
    `\n${SETS[age].next[0]}: ${filled() ? SETS[age].next[1] : SETS[age].empty}\n\nاین یادداشت آزمون یا تشخیص نیست.\nbaharkamaly.ir\n`;
  const save = (blob, name) => {
    const href = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = href; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 4000);
  };
  $('[data-save-window]', app).addEventListener('click', () => {
    if (!pane.canvas) return;
    pane.canvas.toBlob(blob => {
      if (!blob) { say(pane.status, 'عکس ساخته نشد؛ «کپی متن» را بزن.'); return; }
      save(blob, 'panjare-man.png');
      if (!pane.cut) unsaved.delete(age);
      say(pane.status, matchMedia('(pointer:coarse)').matches ? 'عکس ساخته شد. اگر پیدایش نکردی، انگشتت را روی خود عکس نگه دار و ذخیره‌اش کن.' : 'عکس ساخته شد. در پوشه دانلودها دنبالش بگرد.');
    });
  });
  $('[data-copy-notes]', app).addEventListener('click', async () => {
    if (await copyText(asText())) { unsaved.delete(age); say(saved, 'کپی شد؛ جایی بگذارش که خودت راحتی.'); }
    else say(saved, 'کپی نشد؛ دکمه «ذخیره متن» را امتحان کن یا متن را دستی انتخاب کن.');
  });
  $('[data-download]', app).addEventListener('click', () => {
    save(new Blob(['\ufeff', asText()], { type: 'text/plain;charset=utf-8' }), 'yaddasht-man.txt');
    unsaved.delete(age); say(saved, 'فایل یادداشت ساخته شد. اگر پیدایش نکردی، «کپی متن» را بزن.');
  });
  const restart = () => { clearWindow(); list.replaceChildren(); Object.values(store).forEach(notes => notes.fill('')); unsaved.clear(); answer.value = ''; index = 0; editing = false; age = null; hush(); history.pushState(null, ''); show('intro'); go($('h2', part.intro), true); };
  $('[data-restart]', app).addEventListener('click', () => { if (!Object.values(store).some(notes => notes.some(n => n.trim())) || !dialog.showModal) restart(); else dialog.showModal(); });
  dialog.addEventListener('close', () => { if (dialog.returnValue === 'restart') restart(); dialog.returnValue = ''; });

  const wanted = new URLSearchParams(location.search).get('age');
  if (SETS[wanted]) { pick(wanted); history.replaceState({ view: 'q', index: 0, age, editing: false }, ''); paintQuestion(false); if (!location.hash) app.scrollIntoView({ block: 'start', behavior: 'instant' }); }
})();
