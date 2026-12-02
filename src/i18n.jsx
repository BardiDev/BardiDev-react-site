import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const messages = {
  en: {
    navWork: 'Portfolio', navJournal: 'Journal', navStore: 'Store', navAbout: 'About', navContact: 'Contact', navSupport: 'Support',
    heroEyebrow: 'GAME · VISUAL · INTERACTIVE', heroTitleA: 'Creating worlds,', heroTitleB: 'assets & experiences.', heroText: 'A multidisciplinary practice across 3D art, environment design and technical problem-solving.',
    exploreWork: 'Explore portfolio', contactMe: 'Get in touch', scroll: 'SCROLL TO EXPLORE',
    selectedWork: 'SELECTED WORK', portfolioTitle: 'A closer look at the work.', portfolioDescription: 'Projects, experiments and production breakdowns — organized by discipline.',
    all: 'All work', viewProject: 'Explore project', noProjects: 'The portfolio is being curated.', noProjectsText: 'New work and breakdowns will appear here as they are ready to share.',
    disciplines: 'DISCIPLINES', disciplinesTitle: 'A multidisciplinary practice.', disciplineText: 'Explore the different parts of my creative and technical work.',
    aboutEyebrow: 'ABOUT THE WORK', aboutTitle: 'Art meets', aboutTitleAccent: 'implementation.', aboutText: 'From visual development to implementation, I work across the creative and technical sides of production — shaping ideas into clear, purposeful experiences.',
    journalEyebrow: 'NOTES FROM THE PROCESS', journalTitle: 'Journal & breakdowns', journalText: 'Thoughts, tutorials and practical notes about art, tools and making things.',
    storeEyebrow: 'TOOLS, FILES & RESOURCES', storeTitle: 'The BardiDev shelf', storeText: 'A home for digital resources, useful files and small tools.',
    viewJournal: 'Explore journal', viewStore: 'Visit the store', readArticle: 'Read article', viewProduct: 'View resource',
    noArticles: 'New notes are on the way.', noArticlesText: 'Articles and production breakdowns will be published here.', noProducts: 'The shelf is being prepared.', noProductsText: 'Free resources and digital products will be added here.',
    contactTitle: 'Have a project in mind?', contactText: 'For work opportunities, collaborations or a thoughtful conversation, send a message.',
    footerTag: 'Independent artist. Thoughtful worlds.', footerExplore: 'Explore', footerConnect: 'Connect', footerRights: '© BardiDev. All rights reserved.',
    backHome: 'Back home', backToWork: 'Back to portfolio', backToJournal: 'Back to journal', backToStore: 'Back to store',
    projectOverview: 'Overview', contribution: 'Role & contribution', challenge: 'The challenge', process: 'Process & decisions', outcome: 'Outcome & reflection', tools: 'Software & tools', skills: 'Skills', gallery: 'Project breakdown', videos: 'Watch the process', nextProject: 'Next project',
    articlePublished: 'PUBLISHED', readingTime: 'min read', relatedArticles: 'More from the journal',
    free: 'Free', paid: 'Paid', download: 'Download', purchase: 'Get this resource', productDetails: 'Resource details', requirements: 'Requirements', features: 'What is included', version: 'Version', fileSize: 'File size',
    contactPageKicker: 'PRIVATE MESSAGE', contactPageTitle: 'Say hello.', contactPageText: 'Send a message about a role, collaboration or project. Messages are stored privately on the site server.',
    nameLabel: 'Your name', emailLabel: 'Email address', subjectLabel: 'Subject (optional)', messageLabel: 'Your message', sendMessage: 'Send message', sending: 'Sending…', privacyNotice: 'Please do not include passwords, financial details or other sensitive information.',
    messageSent: 'Thanks — your message was received.', messageError: 'The message could not be sent right now. Please try again later.', emailNotSet: 'Email address not configured yet.',
    supportTitlePage: 'Support independent work.', supportTextPage: 'Choose a support method after a real payment link has been configured.', supportNotConfigured: 'Link not configured yet', donate: 'Support this work',
    notFoundTitle: 'This page is off the map.', notFoundText: 'The page may have moved, or the address may be incorrect.',
    menuOpen: 'Open menu', menuClose: 'Close menu', language: 'فا', videoLoading: 'Choosing the video source…', videoUnavailable: 'The video embed is not configured for this region yet.',
    categoriesAll: 'All disciplines', latest: 'LATEST', exploreAll: 'Explore all', draftHint: 'Only items marked as published appear on the live site.'
  },
  fa: {
    navWork: 'پورتفولیو', navJournal: 'جورنال', navStore: 'فروشگاه', navAbout: 'درباره من', navContact: 'ارتباط', navSupport: 'حمایت',
    heroEyebrow: 'بازی · تصویر · تجربه تعاملی', heroTitleA: 'ساخت جهان‌ها،', heroTitleB: 'دارایی‌ها و تجربه‌ها.', heroText: 'فعالیتی چندرشته‌ای در حوزه هنر سه‌بعدی، طراحی محیط و حل مسئله‌های فنی.',
    exploreWork: 'مشاهده پورتفولیو', contactMe: 'ارتباط با من', scroll: 'برای کشف بیشتر اسکرول کن',
    selectedWork: 'آثار منتخب', portfolioTitle: 'نگاهی نزدیک‌تر به کارها.', portfolioDescription: 'پروژه‌ها، تجربه‌ها و روند تولید؛ دسته‌بندی‌شده بر اساس حوزه کاری.',
    all: 'همه آثار', viewProject: 'مشاهده پروژه', noProjects: 'پورتفولیو در حال گردآوری است.', noProjectsText: 'آثار جدید و روند ساخت آن‌ها پس از آماده شدن در این بخش قرار می‌گیرند.',
    disciplines: 'حوزه‌های کاری', disciplinesTitle: 'یک فعالیت چندرشته‌ای.', disciplineText: 'بخش‌های مختلف کارهای هنری و فنی را از اینجا دنبال کن.',
    aboutEyebrow: 'درباره رویکرد کاری', aboutTitle: 'از هنر تا', aboutTitleAccent: 'پیاده‌سازی.', aboutText: 'از توسعه بصری تا پیاده‌سازی، در بخش‌های خلاقانه و فنی تولید فعالیت می‌کنم؛ ایده‌ها را به تجربه‌هایی روشن و هدفمند تبدیل می‌کنم.',
    journalEyebrow: 'یادداشت‌هایی از فرایند کار', journalTitle: 'جورنال و بررسی پروژه‌ها', journalText: 'یادداشت‌ها، آموزش‌ها و نکته‌های کاربردی درباره هنر، ابزارها و فرایند ساخت.',
    storeEyebrow: 'ابزارها، فایل‌ها و منابع', storeTitle: 'قفسه BardiDev', storeText: 'محلی برای منابع دیجیتال، فایل‌های کاربردی و ابزارهای کوچک.',
    viewJournal: 'ورود به جورنال', viewStore: 'مشاهده فروشگاه', readArticle: 'خواندن مقاله', viewProduct: 'مشاهده محصول',
    noArticles: 'یادداشت‌های تازه در راه‌اند.', noArticlesText: 'مقاله‌ها و بررسی‌های فرایند تولید در این بخش منتشر می‌شوند.', noProducts: 'قفسه در حال آماده‌سازی است.', noProductsText: 'منابع رایگان و محصولات دیجیتال به‌تدریج اینجا قرار می‌گیرند.',
    contactTitle: 'پروژه‌ای در ذهن داری؟', contactText: 'برای فرصت کاری، همکاری یا یک گفت‌وگوی حرفه‌ای پیام بفرست.',
    footerTag: 'هنرمند مستقل؛ جهان‌هایی فکرشده.', footerExplore: 'کاوش', footerConnect: 'ارتباط', footerRights: '© BardiDev. تمامی حقوق محفوظ است.',
    backHome: 'بازگشت به خانه', backToWork: 'بازگشت به پورتفولیو', backToJournal: 'بازگشت به جورنال', backToStore: 'بازگشت به فروشگاه',
    projectOverview: 'معرفی پروژه', contribution: 'نقش و مشارکت', challenge: 'چالش اصلی', process: 'فرایند و تصمیم‌ها', outcome: 'نتیجه و بازنگری', tools: 'نرم‌افزارها و ابزارها', skills: 'مهارت‌ها', gallery: 'جزئیات و روند ساخت', videos: 'تماشای روند ساخت', nextProject: 'پروژه بعدی',
    articlePublished: 'منتشرشده', readingTime: 'دقیقه مطالعه', relatedArticles: 'یادداشت‌های بیشتر',
    free: 'رایگان', paid: 'پولی', download: 'دریافت فایل', purchase: 'تهیه محصول', productDetails: 'جزئیات منبع', requirements: 'پیش‌نیازها', features: 'محتویات محصول', version: 'نسخه', fileSize: 'حجم فایل',
    contactPageKicker: 'پیام خصوصی', contactPageTitle: 'سلام کن.', contactPageText: 'برای فرصت شغلی، همکاری یا پروژه پیام بفرست. پیام‌ها به شکل خصوصی روی سرور سایت ذخیره می‌شوند.',
    nameLabel: 'نام شما', emailLabel: 'آدرس ایمیل', subjectLabel: 'موضوع (اختیاری)', messageLabel: 'پیام شما', sendMessage: 'ارسال پیام', sending: 'در حال ارسال…', privacyNotice: 'لطفاً رمز عبور، اطلاعات مالی یا اطلاعات حساس را داخل پیام ننویسید.',
    messageSent: 'ممنون؛ پیام شما دریافت شد.', messageError: 'در حال حاضر پیام ارسال نشد. کمی بعد دوباره تلاش کن.', emailNotSet: 'آدرس ایمیل هنوز تنظیم نشده است.',
    supportTitlePage: 'حمایت از کار مستقل.', supportTextPage: 'بعد از تنظیم یک لینک پرداخت واقعی می‌توانی از روش‌های موجود استفاده کنی.', supportNotConfigured: 'هنوز لینکی تنظیم نشده', donate: 'حمایت از این کار',
    notFoundTitle: 'این صفحه روی نقشه نیست.', notFoundText: 'ممکن است صفحه جابه‌جا شده باشد یا نشانی اشتباه باشد.',
    menuOpen: 'باز کردن منو', menuClose: 'بستن منو', language: 'EN', videoLoading: 'در حال انتخاب منبع ویدئو…', videoUnavailable: 'پخش‌کننده ویدئو برای این منطقه هنوز تنظیم نشده است.',
    categoriesAll: 'همه حوزه‌ها', latest: 'تازه‌ترین', exploreAll: 'مشاهده همه', draftHint: 'فقط مواردی که وضعیت انتشار آن‌ها فعال است در سایت نمایش داده می‌شوند.'
  }
};

const LanguageContext = createContext(null);
export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('bardidev-language') === 'fa' ? 'fa' : 'en'; }
    catch { return 'en'; }
  });
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    try { localStorage.setItem('bardidev-language', lang); } catch { /* storage may be unavailable */ }
  }, [lang]);
  const value = useMemo(() => ({ lang, t: messages[lang], toggleLanguage: () => setLang(v => v === 'en' ? 'fa' : 'en') }), [lang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
