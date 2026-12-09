# راه‌اندازی BardiDev روی GitHub Pages

فایل‌های عمومی روی GitHub Pages منتشر می‌شوند. Cloudflare Worker ورود مدیر، انتشار محتوا و انتخاب پخش‌کننده بر اساس IP را انجام می‌دهد. برای فرم تماس خصوصی هم می‌توانی از Cloudflare Email استفاده کنی. فروشگاه در این نسخه دانلود رایگان ارائه می‌کند. [شرایط GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [سقف Workers Free](https://developers.cloudflare.com/workers/platform/limits/) · [سقف D1](https://developers.cloudflare.com/d1/platform/limits/)

## ۱. میزبانی و اتصال دامنه

1. در حساب نهایی GitHub یک مخزن عمومی بساز و سورس را طبق [راهنمای آپلود](../README.md#آپلود-روی-حساب-github-خودت) منتقل کن. از **Settings → Pages** منبع را روی **GitHub Actions** بگذار و جریان **Publish GitHub Pages** را اجرا کن. اگر ابتدا با نشانی پیش‌فرض آزمایش می‌کنی، نشانی دقیق خود Pages را از تنظیمات بردار.
2. برای `BardiDev.ir`، ابتدا دامنه را در **Settings → Pages** حساب GitHub تأیید کن. GitHub رکورد TXT برای اثبات مالکیت می‌دهد. سپس در **Settings → Pages** خود مخزن، در **Custom domain** مقدار `bardidev.ir` را ذخیره کن.
3. در سرویس DNS دامنه، چهار رکورد A برای `@` با مقادیر `185.199.108.153`، `185.199.109.153`، `185.199.110.153` و `185.199.111.153` بساز. اگر `www` را هم می‌خواهی، CNAME آن را روی `ACCOUNT.github.io` بگذار. اگر DNS دامنه در Cloudflare است، این رکوردهای Pages را روی **DNS only** بگذار و رکوردهای ایمیل یا سرویس‌هایی را که هنوز استفاده می‌کنی حفظ کن. برای پنل به انتخاب یک زیر‌دامنهٔ آزاد مانند `studio.bardidev.ir` نیاز داری. Cloudflare هنگام اتصال Worker رکورد و گواهی زیر‌دامنه را می‌سازد.
   برای دامنهٔ عمومی Pages، **Proxy را خاموش نگه دار**. پروکسی یا چالش‌های Cloudflare ممکن است اسکریپت چالش را به HTML تزریق کنند؛ این کد در CSP سایت مجاز نیست و هشدارهای `script-src-elem` ایجاد می‌کند. این هشدار را با افزودن `unsafe-inline` یا `unsafe-eval` برطرف نکن. Web Analytics را طوری تنظیم کن که اسکریپت را خودکار تزریق نکند. در طرح Free، Bot Fight Mode اسکریپت JavaScript Detections را به همهٔ صفحه‌های HTML اضافه می‌کند و استثنای مسیرپذیر ندارد؛ برای این Zone خاموشش کن. CSP پاسخ Worker برای HTML از nonce تصادفی استفاده می‌کند تا اسکریپت تزریقی را بدون بازکردن اجرای inline مجاز کند. قاعدهٔ `BardiDev Worker compatibility` فقط Browser Integrity و Security Level را برای `studio.bardidev.ir` رد می‌کند؛ Managed WAF، محدودسازی درخواست و کنترل‌های احراز هویت برنامه همچنان فعال‌اند.
   پس از تنظیم DNS، پاسخ دامنهٔ اصلی را بررسی کن: `curl -I https://bardidev.ir/` نباید `CF-RAY` داشته باشد و HTML نباید اسکریپت `/cdn-cgi/challenge-platform/` یا `static.cloudflareinsights.com` را اضافه کند. وجود این موارد یعنی درخواست هنوز از پروکسی یا تزریق Cloudflare عبور می‌کند.
4. وقتی گواهی GitHub آماده شد، **Enforce HTTPS** را فعال کن و جریان Pages را دوباره اجرا کن. سپس `https://bardidev.ir/` و نشانی مستقیم یک پروژه را باز کن. اگر سایت به آدرس پیش‌فرض منتقل شد یا فایل‌هایش باز نشدند، مقدار Custom domain و خروجیِ آخرین جریان Pages را بررسی کن.

[تأیید دامنه در GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) · [DNS و دامنهٔ Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [HTTPS روی Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)

## ۲. ورود و انتشار از پنل

1. برای استفاده از `studio.bardidev.ir`، دامنه را به‌عنوان یک Zone فعال به Cloudflare اضافه کن. مسیر **Custom Domain** در فایل نمونه تنظیم شده است. اگر فعلاً DNS دامنه را جابه‌جا نمی‌کنی، می‌توانی از نشانی `workers.dev` استفاده کنی. در آن حالت مقدار `workers_dev` را `true` کن، ورودی `routes` را بردار و نشانی واقعی `workers.dev` را در `WORKER_ORIGIN`، Callback و متغیر GitHub وارد کن. [دامنهٔ اختصاصی Worker](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
2. در حساب نهایی GitHub از **Settings → Developer settings → GitHub Apps → New GitHub App** یک App خصوصی بساز. Homepage را نشانی Pages و Callback را `https://studio.bardidev.ir/auth/callback` بگذار. Webhook را غیرفعال کن و دسترسی **Repository permissions → Contents → Read & write** بده. App را روی همان مخزن نصب کن. **Client ID** و یک **Client secret** لازم‌اند. برای حساب مدیر یک passkey یا کلید امنیتی در GitHub فعال کن. [ورود با GitHub App](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app) · [Passkey در GitHub](https://docs.github.com/en/authentication/authenticating-with-a-passkey/about-passkeys)
3. شناسهٔ عددی حساب مدیر و شناسهٔ عددی مخزن را بردار. با GitHub CLI و حساب مقصد می‌توانی این دو مقدار را با `gh api user --jq .id` و `gh api repos/ACCOUNT/REPO --jq .id` بخوانی. `worker/wrangler.example.jsonc` را با نام `worker/wrangler.jsonc` کپی کن. `ADMIN_GITHUB_ID`، `GITHUB_REPOSITORY_ID`، `GITHUB_CLIENT_ID`، نام مخزن و شاخهٔ اصلی را وارد کن. `SITE_URL` نشانی دقیق HTTPS سایت با اسلش پایانی و `WORKER_ORIGIN` نشانی HTTPS پنل بدون اسلش پایانی است.
4. از ریشهٔ پروژه وارد Cloudflare شو و پایگاه D1 را بساز. UUID خروجی را در فیلد `database_id` فایل تنظیمات جایگزین کن.

```sh
npm ci
npx wrangler@4 login
npx wrangler@4 d1 create bardidev-sessions
```

5. جدول نشست را بساز و Worker را مستقر کن. **Client secret** را در ورودی مخفی Wrangler وارد کن. مقدار تازه‌ای که فرمان Node می‌سازد را برای `SESSION_KEY` وارد کن. هر دو مقدار در Secrets خود Worker ذخیره می‌شوند.

```sh
npx wrangler@4 d1 migrations apply SESSION_DB --remote --config worker/wrangler.jsonc
npx wrangler@4 deploy --minify --config worker/wrangler.jsonc
npx wrangler@4 secret put GITHUB_CLIENT_SECRET --config worker/wrangler.jsonc
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
npx wrangler@4 secret put SESSION_KEY --config worker/wrangler.jsonc
```

6. در تنظیمات مخزن GitHub از **Secrets and variables → Actions → Variables** مقدار `VITE_API_ORIGIN` را روی `https://studio.bardidev.ir` بگذار و جریان Pages را دوباره اجرا کن.
7. برای نشانی ورود، بخش مدیریت آنلاین در README را ببین. با حساب مجاز وارد شو و یک تغییر کوچک منتشر کن. ثبت commit و اجرای موفق Actions را بررسی کن. برای جلوگیری از درج ایمیل شخصی در تاریخچه، **Keep my email addresses private** را در حساب GitHub بررسی کن. [تنظیم ایمیل commit](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address)

### امنیت پنل

Worker شناسهٔ عددی کاربر و مخزن را در سمت سرور تأیید می‌کند. توکن GitHub با AES‑256‑GCM در D1 رمز می‌شود. مرورگر فقط شناسهٔ تصادفی نشست را با کوکی امن دریافت می‌کند. نشست حداکثر یک ساعت اعتبار دارد و ورود جدید یا خروج، نشست قبلی را در پایگاه غیرفعال می‌کند. در صورت تعویض `SESSION_KEY`، دوباره وارد پنل شو.

Cloudflare در اتصال TLS 1.3 مرورگرهای سازگار به دامنهٔ Worker از توافق کلید ترکیبی `X25519MLKEM768` پشتیبانی می‌کند. این پوشش به همان مرحلهٔ ارتباطی محدود است. امنیت کل سامانه همچنان به GitHub، گواهی، حساب‌ها و دستگاه مدیر وابسته است. [پوشش پساکوانتومی Cloudflare](https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-cloudflare-products/)

## ۳. ایمیل و فرم تماس خصوصی

برای دکمهٔ «ارسال ایمیل»، در پنل از **صفحه‌های سایت → ارتباط** آدرس عمومی دلخواهت را وارد و تغییر را منتشر کن. این دکمه برنامهٔ ایمیل بازدیدکننده را باز می‌کند و آدرس مقصد در لینک قابل مشاهده است.

برای دریافت پیام از فرم خصوصی، این مراحل را انجام بده.

1. یک **Turnstile widget** برای میزبان عمومی سایت مانند `bardidev.ir` بساز. Site key را در متغیر عمومی Actions به نام `VITE_TURNSTILE_SITE_KEY` وارد کن.
2. در Cloudflare Email Service دامنهٔ فرستنده را ثبت و نشانی مقصد را تأیید کن. در طرح رایگان، ارسال به مقصدهای تأییدشده انجام می‌شود.
3. به `worker/wrangler.jsonc` اتصال `"send_email": [{"name": "EMAIL"}]` را اضافه کن و Worker را دوباره مستقر کن.
4. `TURNSTILE_SECRET`، `CONTACT_FROM` و `CONTACT_TO` را با `wrangler secret put` در Secrets خود Worker وارد کن. `CONTACT_FROM` روی دامنهٔ ثبت‌شده و `CONTACT_TO` همان مقصد تأییدشده است.
5. Pages را دوباره بساز و تحویل آزمایشی را بررسی کن. پاسخ به پیام باید به نشانی بازدیدکننده برود.

[Cloudflare Email](https://developers.cloudflare.com/email-service/) · [Send binding](https://developers.cloudflare.com/email-service/configuration/send-bindings/) · [Turnstile](https://developers.cloudflare.com/turnstile/get-started/)

## ۴. آزمون پس از انتقال

- خانه، یک صفحهٔ دسته، یک پروژه، دانلود نمونه، ۴۰۴ و پنل را با نشانی مستقیم باز کن.
- فارسی و انگلیسی را امتحان کن. برای پروژه‌ای با هر دو لینک واقعی، پخش از ایران و خارج از ایران را بررسی کن.
- ورود با حساب مدیر و رد شدن حساب دیگر را بررسی کن. بعد از خروج، عملیات تغییر محتوا باید دوباره ورود بخواهد.
- محتوا و رسانهٔ منتشرشده در مخزن عمومی قرار می‌گیرند. پیش‌نویس‌ها در مرورگر و روی دستگاهی می‌مانند که با آن ویرایش می‌کنی.
