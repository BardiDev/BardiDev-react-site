# استقرار نسخه جدید BardiDev روی Kali + Nginx + Cloudflare Tunnel

این نسخه همان معماری قبلی را نگه می‌دارد: Cloudflare Tunnel به Nginx روی `http://localhost:80` متصل است؛ Nginx فایل‌های React را سرو می‌کند و مسیر `/api/` را به Node روی `127.0.0.1:3001` می‌فرستد. برای انتشار سایت، نیازی به حذف یا ساخت دوباره Tunnel نیست.

## ۱) ساخت خروجی روی سیستم توسعه یا Kali

```bash
node -v
npm -v
npm install
npm run build
```

خروجی در `dist/` ساخته می‌شود.

## ۲) پشتیبان‌گیری قبل از جایگزینی نسخه فعلی

روی Kali:

```bash
sudo mkdir -p /opt/backups
sudo tar -czf /opt/backups/bardidev-before-update-$(date +%F-%H%M).tar.gz \
  /opt/bardidev /var/www/bardidev/dist /etc/nginx/sites-available/bardidev 2>/dev/null
```

اگر مسیر یا فایل Nginx شما نام دیگری دارد، همان مسیر واقعی را در دستور پشتیبان وارد کن.

## ۳) انتقال و نصب نسخه جدید

ZIP را به Kali منتقل و استخراج کن. سپس از داخل پوشه `bardidev-react-site`:

```bash
cd /path/to/bardidev-react-site
npm install
npm run build
```

کپی نسخه جدید به محل برنامه:

```bash
sudo mkdir -p /opt/bardidev
sudo rsync -a --delete ./ /opt/bardidev/ \
  --exclude node_modules --exclude dist
```

ساخت خروجی نهایی در مسیر برنامه:

```bash
cd /opt/bardidev
sudo npm install
sudo npm run build
```

کپی خروجی برای Nginx:

```bash
sudo mkdir -p /var/www/bardidev/dist
sudo rsync -a --delete /opt/bardidev/dist/ /var/www/bardidev/dist/
```

دقت کن `--delete` فقط فایل‌های پوشه مقصد `dist` را با خروجی جدید همسان می‌کند. مسیر مقصد را قبل از اجرا بررسی کن.

## ۴) اطمینان از دسترسی ذخیره پیام‌ها

```bash
sudo mkdir -p /opt/bardidev/server/data
sudo chown -R www-data:www-data /opt/bardidev/server/data
sudo chmod 700 /opt/bardidev/server/data
```

## ۵) سرویس API

اگر سرویس API قبلاً ساخته شده، لازم نیست دوباره ایجادش کنی. فایل نمونه در `deploy/bardidev-api.service` است. برای نصب یا به‌روزرسانی:

```bash
sudo cp /opt/bardidev/deploy/bardidev-api.service /etc/systemd/system/bardidev-api.service
sudo systemctl daemon-reload
sudo systemctl enable --now bardidev-api
sudo systemctl restart bardidev-api
sudo systemctl status bardidev-api --no-pager
```

تست API:

```bash
curl -sS http://127.0.0.1:3001/api/health
curl -sS http://127.0.0.1:3001/api/video-source
```

در تست مستقیم محلی، چون هدر Cloudflare وجود ندارد، پاسخ `video-source` باید به‌صورت پیش‌فرض `youtube` باشد.

## ۶) Nginx

نسخه نمونه در `deploy/nginx-bardidev.conf` مسیر API را به `127.0.0.1:3001` می‌فرستد و هدر `CF-IPCountry` را هم عبور می‌دهد. قبل از جایگزینی فایل فعال، بکاپ بگیر:

```bash
sudo cp /etc/nginx/sites-available/bardidev /etc/nginx/sites-available/bardidev.backup
sudo cp /opt/bardidev/deploy/nginx-bardidev.conf /etc/nginx/sites-available/bardidev
sudo nginx -t
```

فقط اگر تست موفق بود:

```bash
sudo systemctl reload nginx
```

اگر در حال حاضر فایل فعال Nginx تنظیمات اضافه‌ای دارد، آن‌ها را از نسخه پشتیبان به فایل جدید منتقل کن؛ بی‌دلیل تنظیمات قبلی را حذف نکن.

## ۷) فعال‌سازی تشخیص کشور در Cloudflare

برای اینکه سایت بداند بازدیدکننده از ایران است یا کشور دیگر:

1. در پنل Cloudflare دامنه `bardidev.ir` را باز کن.
2. به **Network** برو.
3. **IP Geolocation** را روشن کن؛ یا Managed Transform با عنوان **Add visitor location headers** را فعال کن.
4. پس از آن درخواست‌های ورودی باید هدر `CF-IPCountry` داشته باشند.

Nginx هدر را به API عبور می‌دهد و API مقدار `IR` را به Aparat و باقی مقادیر را به YouTube نگاشت می‌کند.

## ۸) ویدئوها

در فایل پروژه یا مقاله، هر ویدئو باید شامل `youtubeUrl` یا `youtubeId` و `aparatEmbedUrl` باشد. نسخه‌ها را جداگانه در هر دو سرویس بارگذاری کن و آدرس Embed رسمی آپارات را از تنظیمات اشتراک‌گذاری/Embed همان ویدئو قرار بده. برای کشور ناشناخته یا خطای سرویس منطقه‌ای، سایت YouTube را به‌عنوان fallback انتخاب می‌کند.

موقعیت IP دقیق و قطعی نیست. VPN با IP خروجی خارج از ایران معمولاً به عنوان کشور خروجی دیده می‌شود؛ بنابراین YouTube انتخاب خواهد شد.

## ۹) تست نهایی

```bash
curl -I http://127.0.0.1/
curl -sS http://127.0.0.1/api/health
curl -sS http://127.0.0.1/api/video-source
sudo nginx -t
sudo systemctl is-active nginx bardidev-api
```

سپس در مرورگر بررسی کن:

- `https://bardidev.ir/`
- `https://www.bardidev.ir/`
- `https://bardidev.ir/work`
- `https://bardidev.ir/journal`
- `https://bardidev.ir/store`
- `https://bardidev.ir/contact`

مسیر صفحه‌های جزئیات را با یک پروژه/مقاله/محصول منتشرشده تست کن و همان URL را مستقیم refresh کن.

## نکات امنیت و نگهداری

- فایل `server/data/messages.jsonl` عمومی نیست؛ آن را داخل `public/` یا `dist/` قرار نده.
- فایل تنظیمات SMTP را فقط در `/etc/bardidev/bardidev.env` نگه دار و دسترسی آن را محدود کن.
- اطلاعات محرمانه، توکن Cloudflare یا رمز ایمیل را داخل فایل‌های frontend یا مخزن عمومی قرار نده.
- قبل از تغییرهای بزرگ بعدی، از `/opt/bardidev`، `dist` و فایل‌های Nginx بکاپ بگیر.
