# راهنمای مدیریت محتوا در BardiDev

تمام محتوا از کد رابط جدا شده است. برای اضافه‌کردن مطلب جدید فقط فایل داده و تصاویرش را ویرایش می‌کنی. لازم نیست ظاهر کارت‌ها یا صفحه‌های جزئیات را دوباره طراحی کنی.

## ۱) افزودن پروژه به پورتفولیو

فایل `src/data/contentTemplates.js` را باز کن و `projectExample` را کپی کن. آن را داخل آرایه `projects` در `src/data/projects.js` قرار بده. این موارد مهم‌اند:

- `slug`: شناسه انگلیسی و یکتا؛ در URL استفاده می‌شود.
- `published`: تا وقتی `false` باشد در سایت عمومی دیده نمی‌شود.
- `featured`: اگر `true` باشد در صفحه اصلی هم نمایش داده می‌شود.
- `category`: یکی از `characters`, `rendering`, `props`, `texturing`, `environment`, `technical`, `two-d`.
- `title`, `subtitle`, `excerpt`, `overview`, `contribution`, `challenge`, `process`, `outcome`: متن دوزبانه با کلیدهای `en` و `fa`.
- `coverImage`: تصویر اصلی کارت و صفحه پروژه.
- `gallery`: آرایه تصاویر جزئیات.
- `videos`: آرایه ویدئوها؛ هر ویدئو می‌تواند `youtubeUrl` و `aparatEmbedUrl` داشته باشد.
- `tools` و `skills`: نرم‌افزارها و مهارت‌های واقعی استفاده‌شده.

نمونه کوتاه:

```js
export const projects = [
  {
    slug: 'my-first-project',
    published: true,
    featured: true,
    category: 'environment',
    year: '2026',
    title: { en: 'My First Project', fa: 'اولین پروژه من' },
    subtitle: { en: 'Environment study', fa: 'مطالعه محیط' },
    excerpt: { en: 'A concise project summary.', fa: 'خلاصه کوتاه پروژه.' },
    coverImage: '/images/projects/my-first-project/cover.webp',
    role: { en: 'Environment Artist', fa: 'هنرمند طراحی محیط' },
    tools: ['Maya', 'Substance 3D Painter', 'Unreal Engine'],
    skills: { en: ['Modeling', 'Texturing'], fa: ['مدلسازی', 'تکسچرینگ'] },
    overview: { en: 'Project overview...', fa: 'معرفی پروژه...' },
    contribution: { en: 'My contribution...', fa: 'مشارکت من...' },
    challenge: { en: 'Main challenge...', fa: 'چالش اصلی...' },
    process: { en: 'Production process...', fa: 'فرایند تولید...' },
    outcome: { en: 'Final outcome...', fa: 'نتیجه نهایی...' },
    gallery: [],
    videos: []
  }
];
```

هر پروژه می‌تواند هر تعداد تصویر و ویدئو داشته باشد. اگر ویدئو نداری، `videos: []` بگذار یا فیلد را حذف کن.

## ۲) افزودن مقاله به جورنال

فایل `src/data/articles.js` را ویرایش کن و یک شیء جدید به آرایه `articles` اضافه کن. متن مقاله در `body` به شکل بلوک‌های مرتب قرار می‌گیرد:

- `paragraph`: پاراگراف
- `heading`: تیتر بخش
- `list`: فهرست نکته‌ها
- `quote`: نقل‌قول یا جمله برجسته
- `image`: تصویر همراه کپشن
- `video`: ویدئو با انتخاب منطقه‌ای آپارات / YouTube

برای همه متن‌ها از `{ en: '...', fa: '...' }` استفاده کن. تاریخ را به صورت `YYYY-MM-DD` بنویس. فیلد `readingTime` زمان تقریبی مطالعه به دقیقه است.

## ۳) افزودن محصول یا فایل دانلودی به فروشگاه

فایل `src/data/products.js` را باز کن و از `productExample` در `src/data/contentTemplates.js` الگو بگیر.

- محصول رایگان: `type: 'free'` و `downloadUrl` را وارد کن.
- محصول پولی: `type: 'paid'`، `price`، `currency` و `purchaseUrl` را وارد کن.
- لینک دریافت یا خرید می‌تواند به صفحه‌ای در سرویس فروشگاهی/پرداختی مورداعتماد خودت اشاره کند.

سبد خرید و پردازش پرداخت داخلی در این نسخه وجود ندارد؛ سایت نقش کاتالوگ و صفحه معرفی محصول را دارد و اقدام نهایی از طریق لینک خارجی انجام می‌شود.

## ۴) تصاویر و نام‌گذاری پوشه‌ها

برای هر مورد پوشه جدا بساز:

```text
public/images/projects/my-project/cover.webp
public/images/projects/my-project/detail-01.webp
public/images/articles/my-article/cover.webp
public/images/articles/my-article/diagram.webp
public/images/store/my-resource/cover.webp
```

در داده‌ها مسیر با `/images/...` شروع می‌شود. از مسیرهایی مثل `C:\Users\...` یا `/home/...` استفاده نکن؛ این مسیرها روی سرور سایت قابل دسترسی نیستند.

## ۵) تنظیم لینک‌ها و اطلاعات شخصی

فایل `src/data/siteConfig.js` محل تنظیم ایمیل، لینک یوتیوب، لینکدین، آرت‌استیشن، گیت‌هاب و لینک‌های حمایت است. لینک‌های خالی در سایت نمایش داده نمی‌شوند.

## ۶) منطق منطقه‌ای ویدئو

API با درخواست `/api/video-source` کشور IP را از هدر `CF-IPCountry` می‌خواند. مقدار `IR` باعث انتخاب Aparat می‌شود؛ کشور دیگر یا هدر ناموجود باعث انتخاب YouTube خواهد شد. برای فعال شدن هدر، در Cloudflare گزینه Network → IP Geolocation را روشن کن. در صورت استفاده از Managed Transform، گزینه Add visitor location headers نیز همین اطلاعات را به مبدأ می‌رساند.

برای هر ویدئو، هر دو نسخه را بارگذاری کن. برای Aparat آدرس Embed رسمی را وارد کن، نه آدرس صفحه Watch. اگر نشانی embed برای یک ویدئو تنظیم نشده باشد، برای آن منطقه پیام «پخش‌کننده تنظیم نشده» نمایش داده می‌شود.

## ۷) انتشار

بعد از ویرایش محتوا:

```bash
npm run build
```

فایل‌های خروجی در `dist/` قرار می‌گیرند. راهنمای انتقال به `/var/www/bardidev/dist` در `deploy/DEPLOY-FA.md` است. قبل از جایگزینی نسخه زنده، از نسخه فعلی پشتیبان تهیه کن.
