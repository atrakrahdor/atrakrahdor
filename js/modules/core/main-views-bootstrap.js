/* js/main-views-bootstrap.js */
/* Build the original views object after all template chunks have loaded. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) {
  throw new Error('ATRAK views modules were not loaded in index.html order.');
}
/* ATRAK footer full-page information views — standalone routes, not modal dialogs. */
(function () {
  'use strict';
  if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
  function infoPage(title, kicker, lead, sections) {
    return `<section class="atrak-footer-page" dir="rtl">
      <header class="atrak-footer-page-hero">
        <span class="atrak-footer-page-kicker">${kicker}</span>
        <h1>${title}</h1>
        <p>${lead}</p>
      </header>
      <div class="atrak-footer-page-sections">
        ${sections.map(function (item, index) { return `<article class="atrak-footer-page-section">
          <span class="atrak-footer-page-number">${String(index + 1).padStart(2, '0')}</span>
          <div><h2>${item.title}</h2><div class="atrak-footer-page-copy">${item.body}</div></div>
        </article>`; }).join('')}
      </div>
      <div class="atrak-footer-page-bottom"><span>آموزش از راه دور اترک · همراه یادگیری و پیشرفت</span><button type="button" onclick="navigateTo('home')">بازگشت به صفحه اصلی <span aria-hidden="true">←</span></button></div>
    </section>`;
  }
  window.__ATRAK_VIEWS_MODULE_PARTS.push({
    'footer-terms': infoPage('شرایط استفاده از وب‌سایت', 'راهنمای استفاده از خدمات اترک', 'برای استفاده امن، درست و مؤثر از امکانات و محتوای وب‌سایت آموزش از راه دور اترک، لطفاً موارد زیر را مطالعه کنید.', [
      { title: 'استفاده مسئولانه از وب‌سایت', body: '<p>کاربران متعهد می‌شوند از بخش‌ها، ابزارها و محتوای وب‌سایت در چارچوب قوانین و با هدف‌های آموزشی و اطلاع‌رسانی استفاده کنند. هرگونه استفاده‌ای که باعث اختلال در عملکرد سایت، آسیب به اطلاعات یا نقض حقوق دیگران شود، قابل قبول نیست.</p>' },
      { title: 'حساب کاربری و اطلاعات ورود', body: '<p>در بخش‌هایی که ورود به حساب کاربری لازم است، اطلاعات ورود و رمز عبور را محرمانه نگه دارید و آن‌ها را در اختیار دیگران قرار ندهید. مسئولیت فعالیت‌هایی که از طریق حساب شما انجام می‌شود، تا زمان اطلاع‌رسانی و بررسی موضوع بر عهده صاحب حساب خواهد بود.</p>' },
      { title: 'دقت اطلاعات و اطلاعیه‌ها', body: '<p>اطلاعات، شرایط و اطلاعیه‌های آموزشی ممکن است در طول زمان به‌روزرسانی شوند. برای تصمیم‌های مهم، به‌ویژه در زمینه ثبت‌نام و شرایط تحصیلی، جزئیات را از طریق راه‌های ارتباطی رسمی مدرسه تأیید کنید.</p>' },
      { title: 'پایداری و به‌روزرسانی خدمات', body: '<p>برای حفظ امنیت، پایداری و کیفیت خدمات، ممکن است برخی بخش‌ها به‌روزرسانی یا برای مدت محدود از دسترس خارج شوند. تلاش می‌شود این تغییرات با کمترین اختلال انجام شود.</p>' }
    ]),
    'footer-privacy': infoPage('حریم خصوصی کاربران', 'شفافیت در استفاده از اطلاعات', 'حفظ حریم خصوصی کاربران برای اترک اهمیت دارد. لطفاً پیش از واردکردن اطلاعات در فرم‌ها و ابزارهای سایت، نکات زیر را در نظر داشته باشید.', [
      { title: 'اطلاعاتی که خودتان وارد می‌کنید', body: '<p>ممکن است اطلاعاتی که در فرم‌ها، درخواست‌های مشاوره یا گفت‌وگوهای سایت وارد می‌کنید، برای ارائه خدمات، پاسخ‌گویی و پیگیری درخواست شما پردازش شود. فقط اطلاعات لازم برای همان درخواست را ارسال کنید.</p>' },
      { title: 'گفت‌وگو با هوش مصنوعی اترک', body: '<p>پیام‌هایی که برای دریافت پاسخ به هوش مصنوعی اترک می‌فرستید، برای پردازش به سرویس هوش مصنوعی متصل به سایت ارسال می‌شوند. از نوشتن کد ملی، رمز عبور، اطلاعات بانکی، نشانی دقیق منزل یا اطلاعات خصوصی خود و دیگران خودداری کنید.</p>' },
      { title: 'امنیت اطلاعات', body: '<p>از ارسال اطلاعات حساس در پیام‌رسان‌ها یا فرم‌هایی که برای آن اطلاعات ضرورت ندارند خودداری کنید. در صورت مشاهده مورد مشکوک یا نگرانی درباره اطلاعات خود، از طریق شماره‌های رسمی مدرسه موضوع را اطلاع دهید.</p>' },
      { title: 'درخواست راهنمایی درباره حریم خصوصی', body: '<p>برای پرسش درباره اطلاعاتی که در اختیار مدرسه قرار داده‌اید یا دریافت راهنمایی در این زمینه، با مدرسه آموزش از راه دور اترک از طریق شماره‌های تماس درج‌شده در فوتر سایت ارتباط بگیرید.</p><p class="atrak-footer-page-note">این صفحه توضیح عمومی درباره استفاده از سایت است؛ جزئیات مدت نگهداری، حذف و دسترسی به داده‌ها باید مطابق سیاست مصوب و رویه اجرایی مدرسه تکمیل و اعلام شود.</p>' }
    ]),
    'footer-registration': infoPage('شرایط و راهنمای ثبت‌نام', 'مسیر آشنایی و پذیرش', 'برای اطلاع از مقاطع قابل ارائه، شرایط پذیرش و مدارک موردنیاز، از راهنمای زیر استفاده کنید و جزئیات نهایی را از مدرسه بپرسید.', [
      { title: 'شروع فرایند ثبت‌نام', body: '<p>برای آگاهی از شرایط ثبت‌نام، مقاطع تحصیلی، مدارک موردنیاز و مراحل پذیرش، با مدرسه اترک تماس بگیرید یا درخواست مشاوره ثبت کنید. شرایط ممکن است با توجه به پایه، رشته و وضعیت تحصیلی متقاضی متفاوت باشد.</p>' },
      { title: 'آماده‌سازی و ارسال اطلاعات', body: '<p>اطلاعات و مدارک ارائه‌شده باید صحیح، خوانا و متعلق به متقاضی یا سرپرست قانونی او باشد. مدارک هویتی و تحصیلی را فقط از مسیرهایی ارسال کنید که مدرسه به‌صورت رسمی معرفی می‌کند.</p>' },
      { title: 'بررسی و اعلام نتیجه', body: '<p>ارسال پیام، تکمیل فرم یا برقراری تماس به‌تنهایی به معنی ثبت‌نام قطعی نیست. نهایی‌شدن پذیرش پس از بررسی شرایط و مدارک توسط مدرسه و اعلام نتیجه از مسیر رسمی انجام می‌شود.</p>' },
      { title: 'دریافت مشاوره', body: '<p>اگر درباره انتخاب مقطع، مدارک یا مراحل ثبت‌نام سؤال دارید، از بخش «مشاوره و پشتیبانی تحصیلی» کمک بگیرید یا با شماره‌های تماس رسمی اترک ارتباط برقرار کنید.</p><p><a class="atrak-footer-inline-link" href="?page=support" onclick="event.preventDefault();navigateTo(\'support\');">مشاهده بخش مشاوره و پشتیبانی ←</a></p>' }
    ]),
    'footer-content-rights': infoPage('حقوق محتوای آموزشی', 'احترام به حقوق پدیدآورندگان', 'محتوای آموزشی و رسانه‌ای منتشرشده در وب‌سایت اترک برای استفاده و یادگیری کاربران فراهم شده است. لطفاً حقوق پدیدآورندگان و صاحبان محتوا را رعایت کنید.', [
      { title: 'مالکیت محتوا', body: '<p>متن‌ها، تصاویر، ویدئوها، طراحی‌ها، فایل‌ها و دیگر محتوای منتشرشده در وب‌سایت ممکن است متعلق به مدرسه اترک یا اشخاص و مجموعه‌های دارای حق نشر باشند.</p>' },
      { title: 'استفاده شخصی و آموزشی', body: '<p>استفاده شخصی و آموزشی از محتوا باید با رعایت حقوق پدیدآورندگان، ذکر منبع در موارد لازم و حفظ نشانه‌های مالکیت انجام شود. دسترسی به یک محتوا در سایت به معنی انتقال مالکیت آن نیست.</p>' },
      { title: 'بازنشر و استفاده تجاری', body: '<p>بازنشر عمومی، فروش، انتشار دوباره، حذف نشان مالکیت یا استفاده تجاری از محتوا بدون دریافت اجازه صاحب حق مجاز نیست؛ مگر آنکه مجوز یا شرایط استفاده همان محتوا صراحتاً اجازه داده باشد.</p>' },
      { title: 'درخواست اجازه استفاده', body: '<p>برای دریافت اجازه بازنشر یا استفاده از محتوای آموزشی اترک، پیش از انتشار با مدرسه از طریق راه‌های ارتباطی رسمی هماهنگ کنید.</p>' }
    ]),
    'footer-trust': infoPage('اطلاعات اعتبار و نظارت', 'معرفی شفاف اطلاعات مجموعه', 'در این صفحه، اطلاعاتی را که در نسخه فعلی وب‌سایت اترک درج شده است از مدارک یا نشان‌هایی که در فایل‌های سایت موجود نیستند تفکیک می‌کنیم.', [
      { title: 'اطلاعات معرفی‌شده در وب‌سایت', body: '<p>در نسخه فعلی وب‌سایت، عبارت «تحت نظارت رسمی وزارت آموزش و پرورش» درج شده و نام، شماره‌های تماس و نشانی مدرسه نیز در بخش فوتر در دسترس کاربران قرار دارد.</p>' },
      { title: 'مدارک و استعلام‌ها', body: '<p>در فایل‌های فعلی سایت، شماره مجوز یا تصویر مستقلی از مجوز قابل استعلام و نیز نماد اعتماد الکترونیکی پیدا نشد؛ بنابراین در این صفحه شماره یا نشان تأییدنشده‌ای نمایش داده نمی‌شود.</p>' },
      { title: 'دریافت اطلاعات مستند', body: '<p>برای دریافت اطلاعات مستند درباره مجوزها، وضعیت فعالیت یا مدارک قابل استعلام، می‌توانید مستقیماً از مدرسه درخواست اطلاعات و مدرک رسمی کنید.</p>' }
    ]),
    'report-problem': `<section class="atrak-footer-page atrak-footer-report-page atrak-report-compact-page" dir="rtl">
      <header class="atrak-report-compact-heading">
        <span class="atrak-support-eyebrow"><i aria-hidden="true"></i> پشتیبانی فنی اترک</span>
        <h1>ثبت و پیگیری گزارش خطا</h1>
        <p>مشکل فنی سایت را ثبت کنید یا با کد پیگیری، آخرین وضعیت گزارش قبلی را ببینید.</p>
        <a href="?page=support-center" onclick="event.preventDefault();navigateTo('support-center');return false;">سایر راه‌های ارتباط با اترک <span aria-hidden="true">←</span></a>
      </header>
      <div class="atrak-footer-report-contact" aria-hidden="true"></div>
      <div class="atrak-report-compact-bottom"><button type="button" onclick="navigateTo('support-center')">بازگشت به مرکز پشتیبانی <span aria-hidden="true">←</span></button></div>
    </section>`
  });
})();

const views = Object.assign({}, ...window.__ATRAK_VIEWS_MODULE_PARTS);
views.store = `
<section class="atrak-store-page" dir="rtl" aria-labelledby="atrakStoreTitle">
  <header class="atrak-store-hero">
    <span class="atrak-store-kicker" data-editable="store-kicker">فروشگاه و سامانهٔ عضویت اترک</span>
    <h1 class="atrak-store-title" id="atrakStoreTitle" data-editable="store-title">اشتراک‌های اترک</h1>
    <p class="atrak-store-lead" data-editable="store-lead">پنج ردهٔ عضویت با الهام از عنصرهای جدول تناوبی؛ برای انتخابی روشن، منظم و متناسب با پایهٔ تحصیلی شما.</p>
    <div class="atrak-store-meta" aria-label="خلاصهٔ سامانهٔ عضویت">
      <span data-editable="store-meta-count"><b>۰۵</b> ردهٔ عضویت</span>
      <span data-editable="store-meta-symbols">نمادهای استاندارد شیمیایی</span>
      <span data-editable="store-meta-direction">نمایش فارسی و راست‌چین</span>
    </div>
  </header>

  <section class="atrak-store-grade-panel" aria-label="انتخاب پایه تحصیلی">
    <div class="atrak-store-grade-copy">
      <strong data-editable="store-grade-title">انتخاب پایه تحصیلی</strong>
      <span data-editable="store-grade-subtitle">اشتراک‌های موردنظر را بر اساس پایهٔ تحصیلی مشاهده کنید.</span>
    </div>
    <div class="atrak-store-grade-options" role="group" aria-label="پایه تحصیلی">
      <button type="button" class="atrak-store-grade-button is-active" data-store-grade="7" aria-pressed="true" onclick="setAtrakStoreGrade('7')">هفتم</button>
      <button type="button" class="atrak-store-grade-button" data-store-grade="8" aria-pressed="false" onclick="setAtrakStoreGrade('8')">هشتم</button>
      <button type="button" class="atrak-store-grade-button" data-store-grade="9" aria-pressed="false" onclick="setAtrakStoreGrade('9')">نهم</button>
      <button type="button" class="atrak-store-grade-button" data-store-grade="10" aria-pressed="false" onclick="setAtrakStoreGrade('10')">دهم</button>
      <button type="button" class="atrak-store-grade-button" data-store-grade="11" aria-pressed="false" onclick="setAtrakStoreGrade('11')">یازدهم</button>
      <button type="button" class="atrak-store-grade-button" data-store-grade="12" aria-pressed="false" onclick="setAtrakStoreGrade('12')">دوازدهم</button>
    </div>
  </section>
  <p class="atrak-store-selected-grade">پایهٔ انتخاب‌شده: <strong data-store-selected-grade>هفتم</strong></p>

  <section class="atrak-store-period-panel" aria-label="انتخاب مدت اشتراک">
    <div class="atrak-store-period-copy">
      <strong>مدت اعتبار اشتراک</strong>
      <span>قیمت بر اساس پایه و مدت انتخابی به‌صورت خودکار محاسبه می‌شود.</span>
    </div>
    <div class="atrak-store-period-options" role="group" aria-label="مدت اشتراک">
      <button type="button" class="atrak-store-period-button is-active" data-store-period="1" aria-pressed="true" onclick="setAtrakStorePeriod('1')"><strong>یک‌ماهه</strong><small>بدون تخفیف</small></button>
      <button type="button" class="atrak-store-period-button" data-store-period="3" aria-pressed="false" onclick="setAtrakStorePeriod('3')"><strong>سه‌ماهه</strong><small>۱۰٪ تخفیف</small></button>
      <button type="button" class="atrak-store-period-button" data-store-period="6" aria-pressed="false" onclick="setAtrakStorePeriod('6')"><strong>شش‌ماهه</strong><small>۱۵٪ تخفیف</small></button>
      <button type="button" class="atrak-store-period-button" data-store-period="12" aria-pressed="false" onclick="setAtrakStorePeriod('12')"><strong>یک‌ساله</strong><small>۲۰٪ تخفیف</small></button>
    </div>
  </section>

  <div class="atrak-store-section-head">
    <div>
      <h2 data-editable="store-tiers-title">انتخاب اشتراک</h2>
      <p data-editable="store-tiers-subtitle">پنج سطح عضویت؛ هر سطح با امکانات مشخص و متناسب با پایهٔ انتخابی</p>
    </div>
    <span class="atrak-store-section-index" data-editable="store-tiers-index">۰۱ — ۰۵</span>
  </div>

  <div class="atrak-store-tier-grid" aria-label="سطوح اشتراک اترک">
<article class="atrak-store-tier" data-element="carbon" data-symbol="C">
      <div class="atrak-membership-card-head"><div class="atrak-membership-brand"><strong data-editable="store-neon-brand">مدرسه اترک</strong><span data-editable="store-neon-brand-sub">عضویت آموزشی</span></div><span class="atrak-membership-plan" data-editable="store-neon-plan">پایه</span></div>
      <div class="atrak-membership-card-index" data-editable="store-neon-order">C · ۰۱ / ۰۵</div>
      <div class="atrak-membership-card-main"><span class="atrak-membership-overline" data-editable="store-neon-overline">ردهٔ عضویت</span><h3 data-editable="store-neon-title">کربن</h3><p class="atrak-store-tier-description" data-editable="store-neon-description">شروعی ساده و کاربردی با منابع ضروری و منتخب پایهٔ تحصیلی.</p></div>
      <div class="atrak-membership-features"><span class="atrak-membership-features-title">امکانات اشتراک</span><ul><li data-editable="store-neon-feature-1">جزوه‌ها و خلاصه‌درس‌های پایه</li><li data-editable="store-neon-feature-2">نمونه‌سؤال‌های منتخب</li><li data-editable="store-neon-feature-3">دسترسی به منابع پایهٔ انتخاب‌شده</li></ul></div>
<div class="atrak-membership-price"><div class="atrak-membership-price-copy"><span class="atrak-membership-price-label">قیمت اشتراک</span><strong data-store-price="carbon">۱۵۹٬۰۰۰ تومان</strong></div><span class="atrak-membership-price-period" data-store-period-label>یک‌ماهه</span><span class="atrak-membership-price-discount" data-store-discount-label>بدون تخفیف</span></div>
      <div class="atrak-membership-card-foot"><span data-store-grade-label>پایه هفتم</span><span data-editable="store-neon-footer">سطح پایه</span></div>
    </article>
<article class="atrak-store-tier" data-element="hydrogen" data-symbol="H">
      <div class="atrak-membership-card-head"><div class="atrak-membership-brand"><strong data-editable="store-carbon-brand">مدرسه اترک</strong><span data-editable="store-carbon-brand-sub">عضویت آموزشی</span></div><span class="atrak-membership-plan" data-editable="store-carbon-plan">پلاس</span></div>
      <div class="atrak-membership-card-index" data-editable="store-carbon-order">H · ۰۲ / ۰۵</div>
      <div class="atrak-membership-card-main"><span class="atrak-membership-overline" data-editable="store-carbon-overline">ردهٔ عضویت</span><h3 data-editable="store-carbon-title">هیدروژن</h3><p class="atrak-store-tier-description" data-editable="store-carbon-description">گسترش یادگیری با تمرین و منابع تکمیلی بیشتر.</p></div>
      <div class="atrak-membership-features"><span class="atrak-membership-features-title">امکانات اشتراک</span><ul><li data-editable="store-carbon-feature-1">تمام امکانات اشتراک پایه</li><li data-editable="store-carbon-feature-2">بانک سؤال گسترده‌تر</li><li data-editable="store-carbon-feature-3">پاسخ‌نامه‌های تشریحی</li></ul></div>
<div class="atrak-membership-price"><div class="atrak-membership-price-copy"><span class="atrak-membership-price-label">قیمت اشتراک</span><strong data-store-price="neon">۹۹٬۰۰۰ تومان</strong></div><span class="atrak-membership-price-period" data-store-period-label>یک‌ماهه</span><span class="atrak-membership-price-discount" data-store-discount-label>بدون تخفیف</span></div>
      <div class="atrak-membership-card-foot"><span data-store-grade-label>پایه هفتم</span><span data-editable="store-carbon-footer">سطح پلاس</span></div>
    </article>
<article class="atrak-store-tier" data-element="neon" data-symbol="Ne">
      <div class="atrak-membership-card-head"><div class="atrak-membership-brand"><strong data-editable="store-silver-brand">مدرسه اترک</strong><span data-editable="store-silver-brand-sub">عضویت آموزشی</span></div><span class="atrak-membership-plan" data-editable="store-silver-plan">پرو</span></div>
      <div class="atrak-membership-card-index" data-editable="store-silver-order">Ne · ۰۳ / ۰۵</div>
      <div class="atrak-membership-card-main"><span class="atrak-membership-overline" data-editable="store-silver-overline">ردهٔ عضویت</span><h3 data-editable="store-silver-title">نئون</h3><p class="atrak-store-tier-description" data-editable="store-silver-description">آمادگی هدفمند با بانک سؤال و آزمون‌های مبحثی.</p></div>
      <div class="atrak-membership-features"><span class="atrak-membership-features-title">امکانات اشتراک</span><ul><li data-editable="store-silver-feature-1">تمام امکانات اشتراک پلاس</li><li data-editable="store-silver-feature-2">آزمون‌های جامع و دوره‌ای</li><li data-editable="store-silver-feature-3">بسته‌های مرور و جمع‌بندی</li></ul></div>
<div class="atrak-membership-price"><div class="atrak-membership-price-copy"><span class="atrak-membership-price-label">قیمت اشتراک</span><strong data-store-price="silver">۲۴۹٬۰۰۰ تومان</strong></div><span class="atrak-membership-price-period" data-store-period-label>یک‌ماهه</span><span class="atrak-membership-price-discount" data-store-discount-label>بدون تخفیف</span></div>
      <div class="atrak-membership-card-foot"><span data-store-grade-label>پایه هفتم</span><span data-editable="store-silver-footer">سطح پرو</span></div>
    </article>
<article class="atrak-store-tier" data-element="gold" data-symbol="Au">
      <div class="atrak-membership-card-head"><div class="atrak-membership-brand"><strong data-editable="store-gold-brand">مدرسه اترک</strong><span data-editable="store-gold-brand-sub">عضویت آموزشی</span></div><span class="atrak-membership-plan" data-editable="store-gold-plan">مکس</span></div>
      <div class="atrak-membership-card-index" data-editable="store-gold-order">Au · ۰۴ / ۰۵</div>
      <div class="atrak-membership-card-main"><span class="atrak-membership-overline" data-editable="store-gold-overline">ردهٔ عضویت</span><h3 data-editable="store-gold-title">طلا</h3><p class="atrak-store-tier-description" data-editable="store-gold-description">یادگیری گسترده با دوره‌ها و بسته‌های تخصصی منتخب.</p></div>
      <div class="atrak-membership-features"><span class="atrak-membership-features-title">امکانات اشتراک</span><ul><li data-editable="store-gold-feature-1">تمام امکانات اشتراک پرو</li><li data-editable="store-gold-feature-2">دسترسی به دوره‌های آموزشی منتخب</li><li data-editable="store-gold-feature-3">منابع تکمیلی و تخصصی</li></ul></div>
<div class="atrak-membership-price"><div class="atrak-membership-price-copy"><span class="atrak-membership-price-label">قیمت اشتراک</span><strong data-store-price="platinum">۳۶۹٬۰۰۰ تومان</strong></div><span class="atrak-membership-price-period" data-store-period-label>یک‌ماهه</span><span class="atrak-membership-price-discount" data-store-discount-label>بدون تخفیف</span></div>
      <div class="atrak-membership-card-foot"><span data-store-grade-label>پایه هفتم</span><span data-editable="store-gold-footer">سطح مکس</span></div>
    </article>
<article class="atrak-store-tier" data-element="uranium" data-symbol="U">
      <div class="atrak-membership-card-head"><div class="atrak-membership-brand"><strong data-editable="store-uranium-brand">مدرسه اترک</strong><span data-editable="store-uranium-brand-sub">عضویت آموزشی</span></div><span class="atrak-membership-plan" data-editable="store-uranium-plan">اولترا</span></div>
      <div class="atrak-membership-card-index" data-editable="store-uranium-order">U · ۰۵ / ۰۵</div>
      <div class="atrak-membership-card-main"><span class="atrak-membership-overline" data-editable="store-uranium-overline">ردهٔ عضویت</span><h3 data-editable="store-uranium-title">اورانیوم</h3><p class="atrak-store-tier-description" data-editable="store-uranium-description">بالاترین سطح دسترسی به مجموعهٔ منابع و خدمات اترک.</p></div>
      <div class="atrak-membership-features"><span class="atrak-membership-features-title">امکانات اشتراک</span><ul><li data-editable="store-uranium-feature-1">تمام امکانات اشتراک مکس</li><li data-editable="store-uranium-feature-2">دسترسی گسترده به آرشیو منابع مشمول</li><li data-editable="store-uranium-feature-3">پشتیبانی با اولویت</li></ul></div>
<div class="atrak-membership-price"><div class="atrak-membership-price-copy"><span class="atrak-membership-price-label">قیمت اشتراک</span><strong data-store-price="uranium">۵۲۹٬۰۰۰ تومان</strong></div><span class="atrak-membership-price-period" data-store-period-label>یک‌ماهه</span><span class="atrak-membership-price-discount" data-store-discount-label>بدون تخفیف</span></div>
      <div class="atrak-membership-card-foot"><span data-store-grade-label>پایه هفتم</span><span data-editable="store-uranium-footer">سطح اولترا</span></div>
    </article>
</div>

  <div class="atrak-store-bottom">
    <div class="atrak-store-bottom-copy"><strong data-editable="store-bottom-title">برای انتخاب اشتراک راهنمایی می‌خواهید؟</strong><span data-editable="store-bottom-description">برای دریافت اطلاعات و راهنمایی دربارهٔ شرایط عضویت با بخش پشتیبانی اترک در ارتباط باشید.</span></div>
    <a class="atrak-store-support-link" href="?page=support-center" onclick="event.preventDefault();navigateTo('support-center');return false;"><span data-editable="store-support-link">ارتباط با پشتیبانی</span> <span aria-hidden="true">←</span></a>
  </div>
</section>`;

views['support-center'] = `
<section class="atrak-support-hub" dir="rtl" aria-labelledby="atrakSupportHubTitle">
  <header class="atrak-support-hub-head">
    <span class="atrak-support-eyebrow"><i aria-hidden="true"></i><span data-editable="support-hub-kicker">مرکز ارتباط اترک</span></span>
    <div class="atrak-support-hub-title-row">
      <div>
        <h1 id="atrakSupportHubTitle" data-editable="support-hub-title">پشتیبانی اترک</h1>
        <p data-editable="support-hub-intro">برای دریافت راهنمایی، گفت‌وگو با پشتیبان یا گزارش مشکل فنی، مسیر مناسب را انتخاب کنید.</p>
      </div>
      <span class="atrak-support-hub-mark" aria-hidden="true">A</span>
    </div>
  </header>

  <section class="atrak-support-hub-section" aria-labelledby="atrakSupportDirectTitle">
    <div class="atrak-support-section-heading"><div><span>۰۱</span><h2 id="atrakSupportDirectTitle" data-editable="support-hub-direct-title">ارتباط مستقیم</h2></div><p data-editable="support-hub-direct-desc">تماس تلفنی یا مراجعه به مدرسه</p></div>
    <div class="atrak-support-method-grid atrak-support-direct-grid">
      <a class="atrak-support-method is-phone" href="tel:+989905117017">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L9.1 10.8a16 16 0 0 0 4.2 4.2l1.3-1.3a2 2 0 0 1 2.1-.5c.9.4 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></svg></span>
        <span class="atrak-support-method-copy"><small data-editable="support-hub-phone1-label">تماس با اترک</small><strong dir="ltr">۰۹۹۰۵۱۱۷۰۱۷</strong><em>تماس تلفنی</em></span><b aria-hidden="true">←</b>
      </a>
      <a class="atrak-support-method is-phone" href="tel:+989397069089">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L9.1 10.8a16 16 0 0 0 4.2 4.2l1.3-1.3a2 2 0 0 1 2.1-.5c.9.4 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></svg></span>
        <span class="atrak-support-method-copy"><small data-editable="support-hub-phone2-label">شماره تماس دوم</small><strong dir="ltr">۰۹۳۹۷۰۶۹۰۸۹</strong><em>تماس تلفنی</em></span><b aria-hidden="true">←</b>
      </a>
      <a class="atrak-support-method is-location" href="?page=contact-us" onclick="event.preventDefault();navigateTo('contact-us');return false;">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg></span>
        <span class="atrak-support-method-copy"><small>مراجعه حضوری</small><strong>نشانی مدرسه اترک</strong><em>بجنورد، صد متر بالاتر از میدان شهید به سمت هفده‌شهریور، سمت راست خیابان، طبقه دوم</em></span><b aria-hidden="true">←</b>
      </a>
    </div>
  </section>

  <section class="atrak-support-hub-section" aria-labelledby="atrakSupportOnlineTitle">
    <div class="atrak-support-section-heading"><div><span>۰۲</span><h2 id="atrakSupportOnlineTitle" data-editable="support-hub-online-title">راه‌های ارتباط آنلاین</h2></div><p data-editable="support-hub-online-desc">گفت‌وگو و دریافت راهنمایی در بسترهای اترک</p></div>
    <div class="atrak-support-method-grid atrak-support-online-grid">
      <button class="atrak-support-method is-chat" type="button" onclick="if(typeof toggleChatModal==='function'){toggleChatModal();}else{navigateTo('contact-us');}">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/></svg></span>
        <span class="atrak-support-method-copy"><small>گفت‌وگوی آنلاین</small><strong>چت با پشتیبانی</strong><em>ارسال پیام در سایت</em></span><b aria-hidden="true">←</b>
      </button>
      <button class="atrak-support-method is-consult" type="button" onclick="if(typeof toggleConsultationModal==='function'){toggleConsultationModal();}else{navigateTo('support');}">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M20 8v6m-3-3h6"/></svg></span>
        <span class="atrak-support-method-copy"><small>راهنمایی آموزشی</small><strong>درخواست مشاوره</strong><em>ثبت درخواست مشاوره تحصیلی</em></span><b aria-hidden="true">←</b>
      </button>
      <button class="atrak-support-method is-ai" type="button" onclick="if(window.atrakAiOpen){window.atrakAiOpen();}else{navigateTo('faq');}">
        <span class="atrak-support-method-icon atrak-support-ai-mark" aria-hidden="true">AI</span>
        <span class="atrak-support-method-copy"><small>راهنمای هوشمند</small><strong>هوش مصنوعی اترک</strong><em>پاسخ‌گویی به پرسش‌های سایت</em></span><b aria-hidden="true">←</b>
      </button>
      <a class="atrak-support-method is-telegram" href="https://t.me/atrak_rahdor" target="_blank" rel="noopener noreferrer">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m21.5 3.5-3.2 16.1c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.6.6-1.2.6l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.2L5.5 13.2.6 11.7c-1.1-.3-1.1-1.1.2-1.6L19.9 2.7c.9-.3 1.8.2 1.6.8Z"/></svg></span>
        <span class="atrak-support-method-copy"><small>شبکه اجتماعی</small><strong>تلگرام اترک</strong><em>@atrak_rahdor</em></span><b aria-hidden="true">↗</b>
      </a>
      <a class="atrak-support-method is-instagram" href="https://instagram.com/atrak_rahdor" target="_blank" rel="noopener noreferrer">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg></span>
        <span class="atrak-support-method-copy"><small>شبکه اجتماعی</small><strong>اینستاگرام اترک</strong><em>@atrak_rahdor</em></span><b aria-hidden="true">↗</b>
      </a>
    </div>
  </section>

  <section class="atrak-support-report-panel" aria-labelledby="atrakSupportReportTitle">
    <div class="atrak-support-report-copy"><span class="atrak-support-report-kicker">پشتیبانی فنی</span><h2 id="atrakSupportReportTitle" data-editable="support-hub-report-title">گزارش و پیگیری مشکل سایت</h2><p data-editable="support-hub-report-desc">برای ثبت خطا، اختلال ورود، مشکل نمایش یا پیگیری درخواست قبلی از سامانه گزارش فنی استفاده کنید.</p></div>
    <div class="atrak-support-report-actions">
      <a href="?page=report-problem" onclick="event.preventDefault();navigateTo('report-problem');return false;" class="atrak-support-report-button is-primary"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8 6 6M16 8l2-2M9 3h6M12 3v3"/><rect x="7" y="7" width="10" height="14" rx="5"/><path d="M3 12h4m10 0h4M4 18h4m8 0h4"/></svg>ثبت گزارش خطا</a>
      <button type="button" class="atrak-support-report-button is-secondary" onclick="window.openAtrakIssueLookup()"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7.2"/><path d="m16.2 16.2 5 5"/></svg>پیگیری گزارش ثبت‌شده</button>
    </div>
  </section>

  <footer class="atrak-support-hub-footer"><span>برای اطلاعات بیشتر درباره نشانی و راه‌های تماس مدرسه</span><button type="button" onclick="navigateTo('contact-us')">مشاهده صفحه تماس با ما <b aria-hidden="true">←</b></button></footer>
</section>`;

window.openAtrakIssueLookup = function() {
    if (typeof window.navigateTo === 'function') window.navigateTo('report-problem');
    window.setTimeout(function() {
        var field = document.querySelector('#atrakIssueLookupForm [name="ticket_code"]');
        var form = document.getElementById('atrakIssueLookupForm');
        if (form) form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (field) field.focus({ preventScroll: true });
    }, 420);
};

window.setAtrakStoreGrade = function(grade) {
    var names = {'7':'هفتم','8':'هشتم','9':'نهم','10':'دهم','11':'یازدهم','12':'دوازدهم'};
    var value = String(grade);
    var root = document.querySelector('.atrak-store-page');
    if (!root || !Object.prototype.hasOwnProperty.call(names, value)) return;
    root.setAttribute('data-selected-grade', value);
    root.querySelectorAll('[data-store-grade]').forEach(function(button) {
        var active = button.getAttribute('data-store-grade') === value;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    var selected = root.querySelector('[data-store-selected-grade]');
    if (selected) selected.textContent = names[value];
    root.querySelectorAll('[data-store-grade-label]').forEach(function(label) {
        label.textContent = 'پایه ' + names[value];
    });
    try { sessionStorage.setItem('atrakStoreSelectedGrade', value); } catch (error) {}
    if (typeof window.updateAtrakStorePrices === 'function') window.updateAtrakStorePrices();
};


window.ATRAK_STORE_PRICES = {
  '7':  {carbon:99000,  neon:159000, silver:249000, platinum:369000, uranium:529000},
  '8':  {carbon:109000, neon:169000, silver:269000, platinum:399000, uranium:569000},
  '9':  {carbon:119000, neon:189000, silver:289000, platinum:429000, uranium:619000},
  '10': {carbon:129000, neon:199000, silver:309000, platinum:459000, uranium:659000},
  '11': {carbon:139000, neon:219000, silver:339000, platinum:499000, uranium:719000},
  '12': {carbon:149000, neon:239000, silver:369000, platinum:549000, uranium:789000}
};
window.ATRAK_STORE_PERIODS = {
  '1':  {months:1,  discount:0,  label:'یک‌ماهه',  caption:'بدون تخفیف'},
  '3':  {months:3,  discount:.10,label:'سه‌ماهه', caption:'۱۰٪ تخفیف'},
  '6':  {months:6,  discount:.15,label:'شش‌ماهه', caption:'۱۵٪ تخفیف'},
  '12': {months:12, discount:.20,label:'یک‌ساله', caption:'۲۰٪ تخفیف'}
};
window.updateAtrakStorePrices = function() {
  var root = document.querySelector('.atrak-store-page');
  if (!root) return;
  var grade = root.getAttribute('data-selected-grade') || '7';
  var periodKey = root.getAttribute('data-selected-period') || '1';
  var period = window.ATRAK_STORE_PERIODS[periodKey] || window.ATRAK_STORE_PERIODS['1'];
  var gradePrices = window.ATRAK_STORE_PRICES[grade] || window.ATRAK_STORE_PRICES['7'];
  var formatter = new Intl.NumberFormat('fa-IR');
  root.querySelectorAll('[data-store-price]').forEach(function(node) {
    var tier = node.getAttribute('data-store-price');
    var monthly = gradePrices[tier];
    if (typeof monthly !== 'number') return;
    var rawAmount = monthly * period.months * (1 - period.discount);
    var amount = period.months === 1 ? rawAmount : Math.round(rawAmount / 10000) * 10000;
    node.textContent = formatter.format(amount) + ' تومان';
  });
  root.querySelectorAll('[data-store-period-label]').forEach(function(node) {
    node.textContent = period.label;
  });
  root.querySelectorAll('[data-store-discount-label]').forEach(function(node) {
    node.textContent = period.caption;
  });
  root.querySelectorAll('[data-store-period]').forEach(function(button) {
    var active = button.getAttribute('data-store-period') === periodKey;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
};
window.setAtrakStorePeriod = function(periodKey) {
  var root = document.querySelector('.atrak-store-page');
  var value = String(periodKey);
  if (!root || !Object.prototype.hasOwnProperty.call(window.ATRAK_STORE_PERIODS, value)) return;
  root.setAttribute('data-selected-period', value);
  try { sessionStorage.setItem('atrakStoreSelectedPeriod', value); } catch (error) {}
  window.updateAtrakStorePrices();
};

delete window.__ATRAK_VIEWS_MODULE_PARTS;

/* Offline public-page index for the Atrak instant assistant.
   Only explicitly approved public pages are indexed; private LMS/lesson views are excluded. */
(function buildAtrakPublicAIIndex() {
    'use strict';
    const labels = {
        home: 'صفحهٔ اصلی', school: 'معرفی مدرسهٔ اترک', faq: 'سؤالات متداول',
        'contact-us': 'تماس با ما و اطلاعات ارتباطی', 'online-school': 'مدرسهٔ آنلاین',
        'distance-history': 'تاریخچهٔ آموزش از راه دور', 'virtual-edu': 'آموزش مجازی',
        monitoring: 'نظارت مستمر آموزشی', support: 'مشاوره و پشتیبانی و پشتیبانی آموزشی',
        'support-center': 'مرکز ارتباط و پشتیبانی اترک',
        resources: 'منابع آموزشی',
        store: 'فروشگاه اشتراک‌های اترک',
        certificate: 'صدور مدرک',
        'news-archive': 'آرشیو اخبار و اطلاعیه‌ها', 'news-detail': 'جزئیات خبر',
        'report-problem': 'گزارش مشکل فنی', services: 'خدمات آموزشی اترک',
        maghta: 'مقاطع و مسیرهای تحصیلی', honors: 'افتخارآفرینان اترک',
        'maghta-m1': 'متوسطهٔ اول', 'maghta-m2': 'متوسطهٔ دوم', 'maghta-kardanesh': 'شاخهٔ کاردانش',
        'maghta-m1-p7': 'پایهٔ هفتم', 'maghta-m1-p8': 'پایهٔ هشتم', 'maghta-m1-p9': 'پایهٔ نهم',
        'maghta-m2-p10': 'پایهٔ دهم', 'maghta-m2-p11': 'پایهٔ یازدهم', 'maghta-m2-p12': 'پایهٔ دوازدهم',
        'lms-portal': 'سامانهٔ محتوای دانش‌آموزی', 'lms-theory': 'دروس نظری سامانه',
        'lms-theory-m1': 'دروس نظری متوسطهٔ اول', 'lms-theory-m2': 'دروس نظری متوسطهٔ دوم',
        'lms-kardanesh': 'محتوای آموزشی کاردانش',
        'm1-p7': 'درس‌های پایهٔ هفتم', 'm1-p8': 'درس‌های پایهٔ هشتم', 'm1-p9': 'درس‌های پایهٔ نهم',
        'm1-p7-lesson1': 'درس اول پایهٔ هفتم', 'm1-p7-lesson2': 'درس دوم پایهٔ هفتم',
        'm1-p7-lesson3': 'درس سوم پایهٔ هفتم', 'm1-p7-lesson4': 'درس چهارم پایهٔ هفتم',
        'm1-p7-lesson5': 'درس پنجم پایهٔ هفتم', 'm1-p7-lesson6': 'درس ششم پایهٔ هفتم',
        'm1-p7-lesson7': 'درس هفتم پایهٔ هفتم', 'm1-p7-lesson8': 'درس هشتم پایهٔ هفتم',
        'm1-p8-lesson1': 'درس اول پایهٔ هشتم', 'm1-p8-lesson2': 'درس دوم پایهٔ هشتم',
        'm1-p8-lesson3': 'درس سوم پایهٔ هشتم', 'm1-p8-lesson4': 'درس چهارم پایهٔ هشتم',
        'm1-p8-lesson5': 'درس پنجم پایهٔ هشتم', 'm1-p8-lesson6': 'درس ششم پایهٔ هشتم',
        'm1-p8-lesson7': 'درس هفتم پایهٔ هشتم', 'm1-p8-lesson8': 'درس هشتم پایهٔ هشتم',
        'm1-p9-lesson1': 'درس اول پایهٔ نهم', 'm1-p9-lesson2': 'درس دوم پایهٔ نهم',
        'm1-p9-lesson3': 'درس سوم پایهٔ نهم', 'm1-p9-lesson4': 'درس چهارم پایهٔ نهم',
        'm1-p9-lesson5': 'درس پنجم پایهٔ نهم', 'm1-p9-lesson6': 'درس ششم پایهٔ نهم',
        'm1-p9-lesson7': 'درس هفتم پایهٔ نهم', 'm1-p9-lesson8': 'درس هشتم پایهٔ نهم',
        'm2-riazi': 'رشتهٔ ریاضی', 'm2-tajrobi': 'رشتهٔ علوم تجربی', 'm2-ensani': 'رشتهٔ علوم انسانی',
        'm2-p10-riazi': 'پایهٔ دهم رشتهٔ ریاضی', 'm2-p11-riazi': 'پایهٔ یازدهم رشتهٔ ریاضی', 'm2-p12-riazi': 'پایهٔ دوازدهم رشتهٔ ریاضی',
        'm2-p10-tajrobi': 'پایهٔ دهم رشتهٔ تجربی', 'm2-p11-tajrobi': 'پایهٔ یازدهم رشتهٔ تجربی', 'm2-p12-tajrobi': 'پایهٔ دوازدهم رشتهٔ تجربی',
        'm2-p10-ensani': 'پایهٔ دهم رشتهٔ انسانی', 'm2-p11-ensani': 'پایهٔ یازدهم رشتهٔ انسانی', 'm2-p12-ensani': 'پایهٔ دوازدهم رشتهٔ انسانی',
        'footer-terms': 'شرایط استفاده از سایت', 'footer-privacy': 'حریم خصوصی کاربران',
        'footer-registration': 'راهنمای ثبت‌نام', 'footer-content-rights': 'حقوق محتوای آموزشی', 'footer-trust': 'اعتبار و نظارت'
    };
    const entries = [];
    Object.keys(labels).forEach(function (key) {
        const html = views && views[key];
        if (typeof html !== 'string' || !html.trim()) return;
        const holder = document.createElement('div');
        holder.innerHTML = html;
        holder.querySelectorAll('script,style,noscript,svg,button,input,textarea,select').forEach(function (node) { node.remove(); });
        const titleNode = holder.querySelector('h1,h2,h3');
        const title = titleNode ? (titleNode.textContent || '').replace(/\s+/g, ' ').trim() : labels[key];
        const text = (holder.innerText || holder.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 16000);
        const faqs = Array.from(holder.querySelectorAll('.faq-item')).map(function (item) {
            const questionNode = item.querySelector('.faq-question');
            const answerNode = item.querySelector('.faq-answer');
            return {
                question: (questionNode ? questionNode.textContent : '').replace(/\s+/g, ' ').trim(),
                answer: (answerNode ? answerNode.textContent : '').replace(/\s+/g, ' ').trim()
            };
        }).filter(function (item) { return item.question && item.answer; }).slice(0, 30);
        const requiresLogin = key === 'lms-portal' || key === 'lms-theory' || key === 'lms-theory-m1' || key === 'lms-theory-m2' || key === 'lms-kardanesh' || /^m1-p[789]/.test(key) || /^m2-/.test(key);
        entries.push({ key: key, label: labels[key], title: title, text: text, faqs: faqs, requiresLogin: requiresLogin });
    });
    window.AtrakPublicPages = entries;
})();

;
