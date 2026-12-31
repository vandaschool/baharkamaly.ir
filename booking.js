const booking = document.getElementById('booking');
const feedback = document.getElementById('feedback');
const phone = document.getElementById('phone');
const firstName = document.getElementById('firstName');
function normalizePhone(input) {
  return input.replace(/[۰-۹٠-٩]/g, d => d.charCodeAt(0) & 15).replace(/[\s-]/g, '');
}
booking.oninput = () => {
  feedback.textContent = '';
  phone.setCustomValidity('');
};
function requestText() {
  const number = normalizePhone(phone.value);
  phone.setCustomValidity(/^(?:0\d{10}|\+[1-9]\d{7,14})$/.test(number) ? '' :
    'شماره را با صفر و ۱۱ رقم یا با کد کشور و علامت + وارد کنید.');
  if (!booking.reportValidity()) return '';
  return [
    'سلام بهار، درخواست رزرو جلسهٔ کوچینگ دارم.',
    'نام: ' + firstName.value.trim(),
    'شمارهٔ تماس: ' + number,
    'موضوع: ' + document.getElementById('subject').value,
    'زمان مناسب تماس: ' + document.getElementById('availability').value
  ].join('\n');
}
function draftURL(channel, message) {
  const body = encodeURIComponent(message);
  if (channel === 'email') return 'mailto:baharkamaly.ir@gmail.com?subject=' +
    encodeURIComponent('درخواست رزرو جلسهٔ کوچینگ') + '&body=' + body;
  const separator = /iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?';
  return 'sms:+989198091637' + separator + 'body=' + body;
}
booking.onsubmit = event => {
  event.preventDefault();
  const text = requestText();
  if (!text) return;
  feedback.textContent = 'اگر برنامه باز نشد، متن درخواست را کپی کنید و به شماره یا ایمیل زیر بفرستید.';
  location.href = draftURL(event.submitter?.value || 'email', text);
};
async function copyText(text, output) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    output.textContent = 'کپی شد.';
  } catch {
    output.style.whiteSpace = 'pre-line';
    output.textContent = 'برای کپی، متن زیر را انتخاب کنید.\n' + text;
  }
}
document.getElementById('copyRequest').onclick = () => copyText(requestText(), feedback);
document.getElementById('copyNumber').onclick = () => copyText('09198091637', document.getElementById('numberStatus'));
