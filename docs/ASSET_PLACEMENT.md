# راهنمای اجرایی دقیق جای‌گذاری تصاویر برای GitHub / Sites

**ریشه فایل‌ها:** `assets/site-images/`؛ نام و مسیرها عیناً باید حفظ شوند. فایل‌ها شفاف PNG هستند و باید در رابط، پس‌زمینه با رنگ Design Token دریافت کنند.

| صفحه | بخش | نام فایل از ریشه `assets/site-images/` | نقش | نحوه چیدمان |
|---|---|---|---|---|
| `/` | هدر و فوتر | `04_BRAND/official-logo-transparent.png` | لوگوی رسمی | `contain`، بدون اعوجاج، حداقل فضای تنفس |
| `/` | Hero | `01_MAIN_IMAGES/home-hero-main.png` | اصلی | در کنار H1؛ 40–50٪ دسکتاپ؛ در موبایل پس از متن |
| `/` | معرفی بهار | `04_BRAND/about-bahar-real-photo-transparent.png` | پرتره واقعی | فقط در بخش «سلام، من بهارم» با زمینه زرد/بنفش بسیار محدود |
| `/` | خودشناسی شغلی | `01_MAIN_IMAGES/home-self-discovery-introduction.png` | تصویر مفهومی | کنار متن علایق/ارزش‌ها/توانمندی‌ها |
| `/` | چهار مؤلفه خودشناسی | `02_SECTION_LINE_ART_DETAILS/home-interests-strengths-values-opportunities.png` | مکمل | در بلوک ۴ مؤلفه، کوچک‌تر از تصویر اصلی |
| `/` | کارت ۱۳–۱۵ | `02_SECTION_LINE_ART_DETAILS/ages-13-15-card-thumbnail.png` | بندانگشتی | داخل کارت مسیر سنی |
| `/` | کارت ۱۶–۱۸ | `02_SECTION_LINE_ART_DETAILS/ages-16-18-card-thumbnail.png` | بندانگشتی | داخل کارت مسیر سنی |
| `/` | فرایند | `02_SECTION_LINE_ART_DETAILS/coaching-process-steps-mini.png` | مکمل | کنار خلاصه مراحل |
| `/` | والدین | `02_SECTION_LINE_ART_DETAILS/parents-home-card-thumbnail.png` | مکمل | کنار CTA صفحه والدین |
| `/` | مجله | `02_SECTION_LINE_ART_DETAILS/magazine-home-card-thumbnail.png` | مکمل | کارت معرفی مجله نه تصویر مقاله ساختگی |
| `/` | تمرین اولیه | `02_SECTION_LINE_ART_DETAILS/home-self-discovery-mini-card.png` | مکمل | کنار CTA شروع تمرین |
| `/` | CTA پایانی | `01_MAIN_IMAGES/start-contact-first-step.png` | اصلی | در صورت کمبود فضا فقط یک بار در صفحه استفاده شود |
| `/paths/13-15` | Hero | `01_MAIN_IMAGES/ages-13-15-discovery-page.png` | اصلی | متن در راست، تصویر در چپِ RTL یا مطابق طراحی |
| `/paths/16-18` | Hero | `01_MAIN_IMAGES/ages-16-18-career-path-page.png` | اصلی | رعایت فضای خالی اطراف تصویر |
| `/coaching` | معرفی | `01_MAIN_IMAGES/about-coaching-illustration.png` | اصلی | کنار معرفی رویکرد |
| `/coaching` | مراحل | `02_SECTION_LINE_ART_DETAILS/coaching-process-roadmap.png` | مکمل | صرفاً در صورتی که با UI زنده و دسترس‌پذیر تداخل نکند |
| `/about` | Hero | `04_BRAND/about-bahar-real-photo-transparent.png` | اصلی | زمینه طراحی‌شده با CSS، عکس با contain |
| `/about` | بخش تأمل/تجربه | `02_SECTION_LINE_ART_DETAILS/about-bahar-illustration-mini.png` | تزئینی | فقط در صورت مفیدبودن، بدون القای شباهت چهره ساختگی |
| `/parents` | معرفی | `01_MAIN_IMAGES/parents-guidance-page.png` | اصلی | تصویر مفهوم گفت‌وگو و همراهی |
| `/journal` | Hero | `01_MAIN_IMAGES/magazine-learning-resources.png` | اصلی | کنار متن معرفی مجله |
| `/start` | تمرین | `02_SECTION_LINE_ART_DETAILS/self-discovery-interactive-exercise.png` | مکمل | کنار شروع تمرین؛ روی موبایل با احتیاط |
| `/contact` | Hero | `02_SECTION_LINE_ART_DETAILS/contact-cta-envelope-and-plane.png` | مکمل | تصویر کوچک؛ فرم باید اولویت داشته باشد |

## آیکون‌های مفهومی
همه در `03_SMALL_ICONS/` قرار دارند: `personal-growth-icon.png`, `decision-making-icon.png`, `interests-icon.png`, `strengths-icon.png`, `values-icon.png`, `career-world-icon.png`, `parents-icon.png`, `exercises-tools-icon.png`.

این‌ها در ابعاد ۳۲ تا ۷۲ پیکسل در کنار برچسب متنی استفاده شوند، نه به عنوان تصویر بزرگ Hero. برای آیکون‌های کاربردی منو، Close و Chevron از خانواده‌ای یکنواخت مانند Lucide استفاده شود.

## تصاویر مرجع که نباید بی‌دلیل وارد صفحه شوند
- `04_BRAND/design-reference-unified-line-art-sheet-transparent.png`: مرجع سبک برای طراح و توسعه‌دهنده، نه تصویر پیش‌فرض قابل انتشار.
- `02_SECTION_LINE_ART_DETAILS/home-hero-mini-card.png`: جایگزین اختیاری فقط اگر طراحی آن را نیاز دارد؛ تصویر Hero اصلی اولویت دارد.

## نکات پیاده‌سازی
1. فقط تصاویر موردنیاز هر صفحه بارگیری شوند؛ از lazy loading برای تصاویر زیر خط دید استفاده شود، Hero را با اولویت لود مناسب تنظیم کن.
2. استفاده از `object-fit: contain`، نسبت ابعاد ثابت و عدم افزودن بک‌گراند به خود فایل؛ بک‌گراند کانتینر بر اساس پالت برند.
3. پرتره و لوگو نباید صورت/خطاطی را تغییر دهند یا بیش از حد برش بخورند.
4. حتماً بازبینی دستی روی زمینه کاغذی، سفید و بنفش انجام شود؛ حذف خودکار بک‌گراند ممکن است برخی خطوط کم‌رنگ را حذف کرده باشد.
5. برای تصاویر تزیینی `alt=""` و برای تصاویر محتوایی Alt فارسی واقعی؛ Logo دارای متن جایگزین «بهار کمالی».
6. اگر فایل مکانی تعارض با طراحی واقعی داشت، در گزارش ذکر کن و بی‌اجازه اسم/مسیر را تغییر نده.
