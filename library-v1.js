function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function entry(item) {
  const course = item.topic === 'دوره';
  const box = element(course ? 'article' : 'details', '');
  const heading = element(course ? 'h3' : 'summary', item.title);
  if (!course) heading.prepend(element('small', item.topic));
  box.append(heading);
  item.text.split(/\n+/).forEach((line, i) => {
    if (i === 1 && course) {
      const more = element('details', '');
      more.append(element('summary', 'تمرین شروع دوره'));
      box.append(more);
    }
    (i && course ? box.lastElementChild : box).append(element('p', line));
  });
  if (course) {
    const linked = /^https:\/\//i.test(item.link);
    const action = element('a', linked ? 'مشاهدهٔ دوره' : 'پرسش دربارهٔ زمان برگزاری');
    action.className = 'btn';
    action.href = linked ? item.link : 'sms:+989198091637?body=' +
      encodeURIComponent('سلام بهار، می‌خواستم از زمان برگزاری دورهٔ «' + item.title + '» باخبر بشم.');
    const contact = element('a','راه‌های تماس');
    contact.href = '#contact';
    const row = element('div','');
    row.className = 'actions';
    row.append(action,contact);
    box.append(row);
  }
  return box;
}
async function library() {
  const response = await fetch('/library.json',{cache:'no-cache'});
  const data = await response.json();
  const courses = data.filter(item => item.topic === 'دوره');
  const posts = data.filter(item => item.topic !== 'دوره');
  const topics = document.querySelector('#topics');
  const articles = document.querySelector('#articles');
  document.querySelector('#courseList').replaceChildren(...courses.map(entry));
  for (const topic of new Set(['همه', ...posts.map(item => item.topic)])) {
    const button = element('button', topic);
    button.onclick = () => {
      for (const child of topics.children) child.setAttribute('aria-pressed', child === button);
      articles.replaceChildren(...posts.filter(item => topic === 'همه' || topic === item.topic).map(entry));
    };
    topics.append(button);
  }
  topics.firstChild.click();
}
library().catch(() => {
  document.querySelector('#articles').textContent = 'مجله بارگذاری نشد. لطفاً صفحه را دوباره باز کن.';
});
