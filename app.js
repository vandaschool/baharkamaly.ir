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
    const box = document.createElement('textarea');
    box.value = text; box.className = 'vh'; box.setAttribute('readonly', '');
    document.body.append(box); box.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    box.remove();
    return ok;
  };
  const say = (el, text) => { if (el) { el.textContent = ''; setTimeout(() => { el.textContent = text; }, 60); } };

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

  /* رونوشت و فرستادن لینک صفحه */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const ok = await copyText(b.dataset.copy);
    say($(b.dataset.status), ok ? `${b.dataset.name} کپی شد.` : `کپی نشد؛ ${b.dataset.name} را با انگشت نگه دار و انتخاب کن.`);
  }));
  $$('[data-share]').forEach(b => b.addEventListener('click', async () => {
    const url = b.dataset.share ? new URL(b.dataset.share, location.href).href : location.href.split(/[?#]/)[0];
    const status = $(b.dataset.status);
    if (navigator.share) { try { await navigator.share({ title: document.title, url }); return; } catch (err) { if (err.name === 'AbortError') return; } }
    say(status, await copyText(url) ? 'لینک کپی شد؛ حالا هر جا خواستی بفرستش.' : `لینک: ${url}`);
  }));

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
    const out = $('[data-outcome]', sheet), status = $('[data-sheet-status]', sheet), copy = $('[data-sheet-copy]', sheet);
    let text = '';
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
        title.textContent = 'این‌ها را هنوز باید بپرسی';
        text = `معیارهای من: ${rows.map(r => r.name).join('، ')}\n\n`;
        const list = document.createElement('ul'); list.className = 'ticks mt-3';
        [0, 1].forEach(i => {
          const ask = rows.filter(r => r.state[i] !== 'know').map(r => r.name);
          const msg = ask.length ? `${label(i)}: ${ask.join('، ')}` : `${label(i)}: برای همه معیارهایت چیزی می‌دانی. حالا ببین چقدر به معیار اولت نزدیک است.`;
          list.append(line('li', msg)); text += `${msg}\n`;
        });
        out.append(list, line('p', 'از کجا بپرسی؟ از کسی که همان رشته را خوانده یا در همان کار است، از مشاور مدرسه و از منابع رسمی.', 'mt-3'));
        text += '\nاین کاغذ نمره نمی‌دهد و به‌جای من انتخاب نمی‌کند.\n';
        copy.hidden = false;
      }
      title.focus();
    });
    copy.addEventListener('click', async () => say(status, await copyText(text) ? 'فهرستت کپی شد.' : 'کپی نشد؛ متن را با انگشت نگه دار و انتخاب کن.'));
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
        ['یک کار کوچک که همین هفته می‌شود امتحانش کرد چیست؟', ['نیم ساعت تمرین', 'پرسیدن از یک نفر', 'ساختن یک نمونه', 'دیدن یک آموزش']]
      ],
      next: ['یک قدم برای این هفته', 'یکی از چیزهایی را که نوشتی، نیم ساعت امتحان کن. بعد فقط همین را بنویس: چه چیزش را دوست داشتی؟', 'نُه تجربه کوچک را ببینم', 'teen-13-15.html#tries']
    },
    '16-18': {
      label: '۱۶ تا ۱۸ سال',
      questions: [
        ['کدام درس، کار یا موضوع هست که حتی بدون نمره هم سراغش می‌روی؟', ['زیست', 'ادبیات', 'کامپیوتر', 'طراحی', 'کارهای فنی', 'آدم‌ها و گفت‌وگو']],
        ['در چه کاری حس می‌کنی از پارسال بهتر شده‌ای؟', ['حل مسئله', 'نوشتن', 'کار گروهی', 'برنامه‌ریزی', 'حرف‌زدن جلوی جمع']],
        ['در زندگی و کار آینده، چه چیزی برایت مهم است که کنار گذاشته نشود؟', ['استقلال', 'درآمد مطمئن', 'کمک به آدم‌ها', 'وقت آزاد', 'یادگرفتن', 'نزدیک‌بودن به خانواده']],
        ['بین گزینه‌هایی که به آن‌ها فکر می‌کنی، درباره کدام کمتر می‌دانی؟', ['درس‌هایش', 'بازار کارش', 'هزینه‌اش', 'روز کاری واقعی‌اش']],
        ['برای شناختن همان گزینه، با چه کسی می‌توانی حرف بزنی یا چه چیزی را از نزدیک ببینی؟', ['دانشجوی همان رشته', 'مشاور مدرسه', 'یک آدم شاغل', 'یک روز کنار کار']]
      ],
      next: ['یک قدم برای این هفته', 'دو گزینه‌ای را که بینشان مانده‌ای بنویس و سه چیزی را که برایت مهم است کنارشان بگذار. لازم نیست امروز انتخاب کنی.', 'کاغذ سه معیار را باز کنم', 'teen-16-18.html#criteria']
    }
  };
  const part = { intro: $('[data-part=intro]', app), form: $('[data-part=form]', app), result: $('[data-part=result]', app) };
  const question = $('#exercise-question'), answer = $('#exercise-answer'), label = $('[data-progress-label]', app), bars = $$('.progress i', app);
  const words = $('[data-words]', app), back = $('[data-back]', app), next = $('[data-next]', app), skip = $('[data-skip]', app);
  const list = $('[data-answers]', app), status = $('[data-exercise-status]', app), dialog = $('[data-restart-dialog]', app);
  let age = null, index = 0, answers = ['', '', '', '', ''], kept = true, editing = false;

  const filled = () => answers.some(a => a.trim());
  const show = name => Object.entries(part).forEach(([k, el]) => { el.hidden = k !== name; });
  const keep = () => { if (!part.form.hidden) { const v = answer.value.slice(0, 1200); if (v !== answers[index]) kept = false; answers[index] = v; } };
  const go = (el, focus) => { if (focus) { el.focus({ preventScroll: true }); app.scrollIntoView({ block: 'start' }); } };

  const paintQuestion = (focus = true) => {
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
      b.addEventListener('click', () => { const v = answer.value.trimEnd(); answer.value = v ? `${v}، ${h}` : h; keep(); say(status, `«${h}» اضافه شد.`); });
      return b;
    }));
    part.form.classList.remove('step-in'); void part.form.offsetWidth; part.form.classList.add('step-in');
    go(question, focus);
  };

  const paintResult = (focus = true) => {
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
    const [t, d, l, href] = set.next;
    $('[data-next-title]', app).textContent = t; $('[data-next-text]', app).textContent = d;
    const a = $('[data-next-link]', app); a.textContent = l; a.href = href;
    go($('[data-result-title]', app), focus);
  };

  /* دکمه برگشت مرورگر، سؤال قبلی را نشان می‌دهد و نوشته‌ها می‌مانند */
  const push = (view = 'q') => history.pushState({ view, index, age, editing }, '');
  const restore = s => {
    keep();
    if (!s || !s.view || !s.age) { editing = false; show('intro'); return; }
    age = s.age; index = s.index; editing = s.editing;
    if (s.view === 'r') paintResult(); else paintQuestion();
  };
  addEventListener('popstate', e => restore(e.state));
  addEventListener('beforeunload', e => { keep(); if (!kept && filled()) { e.preventDefault(); e.returnValue = ''; } });

  const start = (which, focus = true) => { age = which; index = 0; editing = false; push(); paintQuestion(focus); };
  $$('[data-age]', app).forEach(b => b.addEventListener('click', () => { if (age !== b.dataset.age) answers = ['', '', '', '', '']; start(b.dataset.age); }));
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
  answer.addEventListener('input', keep);

  const asText = () => `یادداشت‌های من (${SETS[age].label})\n\n` + SETS[age].questions.flatMap(([q], i) => answers[i].trim() ? [`${q}\n${answers[i].trim()}\n`] : []).join('\n') +
    `\n${SETS[age].next[0]}: ${SETS[age].next[1]}\n\nاین یادداشت آزمون یا تشخیص نیست. baharkamaly.ir\n`;
  $('[data-copy-notes]', app).addEventListener('click', async () => {
    if (await copyText(asText())) { kept = true; say(status, 'کپی شد؛ حالا آن را در یادداشت‌های گوشی‌ات بگذار.'); }
    else say(status, 'کپی نشد؛ دکمه «ذخیره فایل» را امتحان کن یا متن را دستی انتخاب کن.');
  });
  $('[data-download]', app).addEventListener('click', () => {
    const href = URL.createObjectURL(new Blob(['\ufeff', asText()], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a'); a.href = href; a.download = 'yaddasht-man.txt'; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 4000);
    kept = true; say(status, 'فایل یادداشت ساخته شد. اگر پیدایش نکردی، «کپی متن» را بزن.');
  });
  const restart = () => { answers = ['', '', '', '', '']; kept = true; index = 0; editing = false; age = null; history.pushState(null, ''); show('intro'); go($('h2', part.intro), true); };
  $('[data-restart]', app).addEventListener('click', () => { if (!filled() || !dialog.showModal) restart(); else dialog.showModal(); });
  dialog.addEventListener('close', () => { if (dialog.returnValue === 'restart') restart(); dialog.returnValue = ''; });

  const wanted = new URLSearchParams(location.search).get('age');
  if (SETS[wanted]) { age = wanted; history.replaceState({ view: 'q', index: 0, age, editing: false }, ''); paintQuestion(false); }
})();
