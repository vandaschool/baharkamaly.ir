document.querySelector('button').onclick = async () => {
  const status = document.querySelector('[role=status]');
  try {
    await navigator.clipboard.writeText('09198091637');
    status.textContent = 'شماره کپی شد.';
  } catch {
    status.textContent = 'شماره را انتخاب و کپی کن: 09198091637';
  }
};
