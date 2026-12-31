const booking = document.getElementById('booking');
const feedback = document.getElementById('feedback');
const phone = document.getElementById('phone');
const dateField = document.getElementById('availability');
const persianDate = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  timeZone: 'Asia/Tehran', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});
function refreshDates() {
  const now = Date.now();
  if (dateField.options[1]?.value === persianDate.format(now)) return;
  const previous = dateField.value;
  dateField.length = 1;
  for (let day = 0; day < 30; day++) {
    const label = persianDate.format(now + day * 86400000);
    dateField.add(new Option(label, label));
  }
  dateField.value = previous;
  if (dateField.selectedIndex < 0) dateField.selectedIndex = 0;
}
refreshDates();
dateField.addEventListener('focus', refreshDates);
const firstName = document.getElementById('firstName');
function normalizePhone(input) {
  return input.replace(/[۰-۹٠-٩]/g, d => d.charCodeAt(0) & 15).replace(/[\s-]/g, '');
}
booking.oninput = () => {
  feedback.textContent = '';
  phone.setCustomValidity('');
};
function requestText() {
  refreshDates();
  const number = normalizePhone(phone.value);
  phone.setCustomValidity(/^(?:0\d{10}|\+[1-9]\d{7,14})$/.test(number) ? '' :
    'شماره را با صفر و ۱۱ رقم یا با کد کشور و علامت + وارد کنید.');
  if (!booking.reportValidity()) return '';
  return [
    'سلام بهار، درخواست رزرو جلسهٔ کوچینگ دارم.',
    'نام: ' + firstName.value.trim(),
    'شمارهٔ تماس: ' + number,
    'موضوع: ' + document.getElementById('subject').value,
    'روز پیشنهادی جلسه: ' + dateField.value
  ].join('\n');
}
booking.onsubmit = event => {
  event.preventDefault();
  const text = requestText();
  if (text) feedback.textContent = text + '\nاین درخواست هنوز ارسال نشده است.';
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
