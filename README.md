# Bahar Kamali Website — Brand v2 staging

این نسخه یک وب‌سایت استاتیک فارسی/راست‌به‌چپ و بدون مرحلهٔ Build است.

- صفحه اصلی: `index.html`
- طراحی یکپارچه: `styles.css`
- تعاملات بدون سرور: `app.js`
- لوگوی رسمی بسته v3 (PNG بدون ویرایش): `assets/site-images/04_BRAND/site-header-and-footer-official-logo.png`
- پرتره تصویرسازی‌شده قدیمی `images/bahar.png` در مخزن حفظ شده؛ تصویر واقعی پیشنهادی v3 در `assets/site-images/04_BRAND/home-about-bahar-real-photo-brand-background.webp` است و تا تأیید نهایی فقط در شاخه بازبینی استفاده می‌شود.

## اجرا

```bash
python3 -m http.server 8000
```

سپس `http://localhost:8000` را باز کنید. تمام فایل‌های HTML باید همراه پوشه‌های `assets/` و `images/` در ریشه هاست قرار گیرند.

## وضعیت انتشار

این تغییرات برای **بازبینی و تأیید صاحب برند** آماده شده‌اند. طبق مستند پیوست، تا زمان تأیید نهایی لوگو در جایگاه‌ها، محتوای حرفه‌ای، تصاویر و اطلاعات تماس، روی شاخه اصلی ادغام نشوند.

برای وضعیت دقیق، `IMPLEMENTATION_STATUS.md` و `ASSET_APPROVALS.md` را ببینید.

## پیشنهاد v3

`docs/MASTER_SITE_PROMPT_v3.md` مرجع نیازها و `docs/RESUME_WEBSITE_COPY.md` مرجع قابل انتشار سوابق است. فایل‌های جدید در `assets/site-images/` و وضعیت تأیید در `ASSET_APPROVALS_v3.md` مشخص‌اند. **تا زمان تأیید، روی main ادغام نشود.**
