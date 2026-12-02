// Copy an example into the matching data file, edit it, then set published: true.
export const projectExample = {
  slug: 'example-environment-study',
  published: false,
  featured: true,
  category: 'environment', // characters | rendering | props | texturing | environment | technical | two-d
  year: '2026',
  title: { en: 'Environment Study', fa: 'مطالعه محیط' },
  subtitle: { en: 'A focused world-building study', fa: 'یک مطالعه متمرکز در جهان‌سازی' },
  excerpt: { en: 'A short introduction for the project card.', fa: 'معرفی کوتاه برای کارت پروژه.' },
  coverImage: '/images/projects/example-environment-study/cover.webp',
  role: { en: 'Environment Artist', fa: 'هنرمند طراحی محیط' },
  tools: ['Maya', 'Substance 3D Painter', 'Unreal Engine'],
  skills: { en: ['Environment Art', 'Modeling', 'Lighting'], fa: ['طراحی محیط', 'مدلسازی', 'نورپردازی'] },
  overview: { en: 'Explain the goal, context and visual direction.', fa: 'هدف، زمینه و جهت‌گیری بصری پروژه را توضیح بده.' },
  contribution: { en: 'Describe exactly what you created and what was handled by others.', fa: 'دقیق توضیح بده کدام بخش‌ها را خودت ساختی و چه بخش‌هایی بر عهده دیگران بود.' },
  challenge: { en: 'Describe the main creative or technical challenge.', fa: 'چالش اصلی خلاقانه یا فنی پروژه را توضیح بده.' },
  process: { en: 'Describe the workflow and important production decisions.', fa: 'روند کار و تصمیم‌های مهم حین تولید را شرح بده.' },
  outcome: { en: 'Summarize the result and lessons learned.', fa: 'نتیجه و آموخته‌های پروژه را جمع‌بندی کن.' },
  gallery: [
    { src: '/images/projects/example-environment-study/detail-01.webp', alt: { en: 'Environment detail', fa: 'نمای جزئیات محیط' }, caption: { en: 'A close-up of the material and set dressing.', fa: 'نمای نزدیک متریال و چیدمان صحنه.' } }
  ],
  videos: [
    { title: { en: 'Project breakdown', fa: 'بررسی روند ساخت پروژه' }, youtubeUrl: 'https://youtu.be/REPLACE_ME', aparatEmbedUrl: 'https://www.aparat.com/video/video/embed/videohash/REPLACE_ME/vt/frame' }
  ],
  links: [{ label: 'ArtStation', url: 'https://www.artstation.com/' }]
};

export const articleExample = {
  slug: 'example-production-notes',
  published: false,
  category: 'Workflow',
  date: '2026-11-05',
  readingTime: 5,
  title: { en: 'Notes from the Process', fa: 'یادداشت‌هایی از فرایند کار' },
  excerpt: { en: 'A concise summary of the article.', fa: 'خلاصه‌ای کوتاه از مقاله.' },
  coverImage: '/images/articles/example-production-notes/cover.webp',
  tags: ['Workflow', 'Environment Art'],
  body: [
    { type: 'paragraph', text: { en: 'Start with the main idea of the article.', fa: 'مقاله را با ایده اصلی شروع کن.' } },
    { type: 'heading', level: 2, text: { en: 'A section heading', fa: 'عنوان یک بخش' } },
    { type: 'paragraph', text: { en: 'Expand on the idea with a useful explanation.', fa: 'ایده را با توضیح کاربردی گسترش بده.' } },
    { type: 'list', items: { en: ['First point', 'Second point'], fa: ['نکته اول', 'نکته دوم'] } },
    { type: 'image', src: '/images/articles/example-production-notes/detail.webp', alt: { en: 'Process image', fa: 'تصویر فرایند کار' }, caption: { en: 'An image caption.', fa: 'توضیح تصویر.' } },
    { type: 'quote', text: { en: 'A sentence worth highlighting.', fa: 'جمله‌ای که ارزش برجسته شدن دارد.' } }
  ]
};

export const productExample = {
  slug: 'example-trim-sheet',
  published: false,
  type: 'free', // free | paid
  category: 'Materials',
  version: '1.0',
  date: '2026-11-05',
  title: { en: 'Trim Sheet Starter', fa: 'تریم‌شیت نمونه' },
  excerpt: { en: 'A short explanation of what this download contains.', fa: 'توضیح کوتاه درباره محتوای این دانلود.' },
  description: { en: 'Describe the file, intended use and any limitations.', fa: 'فایل، کاربرد موردنظر و محدودیت‌های آن را توضیح بده.' },
  coverImage: '/images/store/example-trim-sheet/cover.webp',
  price: 0,
  currency: 'USD',
  fileSize: '—',
  requirements: ['Substance 3D Designer'],
  features: { en: ['Feature one', 'Feature two'], fa: ['ویژگی اول', 'ویژگی دوم'] },
  downloadUrl: '',
  purchaseUrl: ''
};
