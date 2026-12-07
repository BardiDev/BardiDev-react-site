const guides = {
  fa: [
    ['یک صفحه یا مطلب انتخاب کن', 'در گوشی، ابتدا «بخش‌های پنل» را باز کن. برای تغییر متن و کاور از «صفحه‌های سایت» شروع کن. برای پست تازه در «پروژه‌ها» یا «مقاله‌ها» روی دکمهٔ افزودن بزن. پروژهٔ تازه به یک دستهٔ منتشرشده نیاز دارد.'],
    ['محتوا را بچین و پیش‌نمایش بگیر', 'عنوان، متن معرفی و کاور را اضافه کن. زبان محتوا را عوض کن تا ترجمهٔ همان مطلب را وارد کنی. در «چیدمان صفحه» می‌توانی بلوک متن، تصویر، ویدئو یا لینک را اضافه و جابه‌جا کنی.'],
    ['اسلایدهای منتخب را انتخاب کن', 'از «خانه» یا «پورتفولیو» روی «انتخاب پروژه‌های اسلاید» بزن. «نمایش در آثار منتخب» را فعال کن، کاور بگذار و پروژه را منتشر کن. اسلاید خانه خودکار است و در پورتفولیو با دکمه‌ها جابه‌جا می‌شود. در مجموعهٔ مقالات، ابزارها یا بازی‌ها هم برای هر مطلب گزینهٔ منتخب دارد. هر بخش تا چهار مورد منتشرشده را نشان می‌دهد.'],
    ['متن دعوت و راه‌های ارتباطی را تنظیم کن', 'در «خانه»، بخش «متن دعوت به همکاری» را باز کن. در «ارتباط»، ایمیل عمومی و لینک‌های ویژهٔ تماس بالای فرم ویرایش قرار دارند. عنوان و متن معرفی را در فیلدهای خود صفحه و برچسب دکمه‌ها را در «متن عنوان‌ها و دکمهٔ ارتباط» ویرایش کن.'],
    ['فایل‌ها را سبک نگه دار', 'برای ویدئو لینک YouTube و Aparat را در همان بلوک وارد کن. در بخش «ابزارها و بازی‌ها»، نوع مورد را مشخص کن و لینک GitHub، Drive یا صفحهٔ بازی در پلتفرم انتشار را اضافه کن. فایل بزرگ را در سرویس خودش نگه دار.'],
    ['ذخیره و انتشار', '«ذخیرهٔ پیش‌نویس» تغییرات را در همین مرورگر نگه می‌دارد. برای نمایش عمومی، گزینهٔ «در انتشار بعدی نمایش داده شود» را در مطلب فعال کن و در پنل آنلاین «انتشار تغییرات» را بزن. پس از موفقیت جریان GitHub Pages، نسخهٔ جدید در سایت دیده می‌شود.'],
    ['نسخهٔ عمومی و پیش‌نویس قبلی', '«بارگیری نسخهٔ فعلی سایت» نسخهٔ عمومی را در پنل باز می‌کند و پیش‌نویس کنونی را نگه می‌دارد. با «بازیابی پیش‌نویس قبلی» می‌توانی به همان ویرایش‌ها برگردی. راهنمای نصب، دامنه و اولین انتشار در فایل GUIDE-FA.md کنار پروژه است.']
  ],
  en: [
    ['Choose a page or create a post', 'On mobile, open Editor sections first. Use Site pages to edit a main page. To create a post, open Projects or Articles and select Add. A new project needs a published category.'],
    ['Arrange and preview the content', 'Enter a title, introduction and cover. Switch the content language to enter the translation for that item. Add or rearrange text, image, video and link blocks under Page layout.'],
    ['Choose items for the featured slides', 'In Home or Portfolio, select Choose featured projects. Enable Show in selected work, add a cover and publish the project. The homepage rotates automatically. Portfolio visitors move through the slides with the controls. Articles, tools and games have their own featured checkbox. Each carousel shows up to four published entries.'],
    ['Set collaboration copy and contact details', 'Under Home, open Collaboration invitation text. In Contact, the public email and page links are near the top. Edit the main title and introduction in the page fields and change button labels under Contact headings and button text.'],
    ['Keep large files on their own platforms', 'Paste the YouTube and Aparat URLs into the same video block. Under Tools and games, choose the item type and add a link to GitHub, Drive or the game’s platform listing.'],
    ['Save the draft, then publish', 'Save draft keeps the edits in this browser. To make a post public, select Include in the next publication. Select Publish changes in the online editor and wait for the GitHub Pages workflow.'],
    ['Load or restore a draft', 'Load the current site opens the public content and keeps the current draft. Restore the previous draft brings your earlier edits back. GUIDE-FA.md covers installation, connecting the domain, and publishing for the first time.']
  ]
};

export default function StudioGuide({ language }) {
  return <div className="editor-guide">
    <ol>
      {guides[language].map(([title, body]) => <li key={title}><h2>{title}</h2><p>{body}</p></li>)}
    </ol>
  </div>;
}
