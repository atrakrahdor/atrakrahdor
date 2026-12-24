/* Atrak v90 — one clear Persian message for every known user-facing failure. */
(function () {
  'use strict';

  function normalize(value) {
    return String(value == null ? '' : value)
      .replace(/\r/g, '')
      .replace(/[\u200e\u200f]/g, '')
      .trim();
  }

  function classifyFeedback(raw) {
    const text = normalize(raw);
    const lower = text.toLowerCase();
    const make = (kind, title, message, hint) => ({ kind, title, message, hint: hint || '' });

    if (!text) return make('info', 'پیام سایت', 'درخواستی برای نمایش پیام وجود ندارد.');

    // Success / pending actions are not presented as errors.
    if (/با موفقیت|حالت مدیریت فعال شد|تغییرات با موفقیت ذخیره/.test(text))
      return make('success', 'انجام شد', text.replace(/\s+/g, ' '));
    if (/درخواست ثبت.?نام ثبت شد|برای بررسی مدیر ارسال شد/.test(text))
      return make('info', 'درخواست ثبت شد', 'درخواستت به مدرسه رسید. پس از بررسی و تأیید مدیریت، امکان ورود به سامانه فعال می‌شود.', 'برای پیگیری، بعداً دوباره از همین بخش وارد شو.');

    // A slow, interrupted, or partial response must never be reported as missing registration.
    if (/atrak_request_timeout|aborterror|timed?\s*out|request timeout|gateway timeout|پاسخ.*(?:طولانی|کامل دریافت نشد|پاسخ کامل)|کندی یا ناپایداری اینترنت|ناپایداری اینترنت|ارتباط اینترنت.*پایدار نبود|ارتباط با سرویس.*برقرار نشد|پاسخ سرور.*(?:کامل یا قابل.?خواندن|وضعیت درخواست)|وضعیت ثبت اطلاعات هنوز مشخص نیست|وضعیت درخواست هنوز مشخص نیست|وضعیت حساب هنوز مشخص نیست|\b(?:408|502|503|504)\b/i.test(lower))
      return make('warning', 'پاسخ سامانه کامل دریافت نشد', 'به‌دلیل کندی یا ناپایداری اینترنت، پاسخ کامل به دست نرسید. این پیام به معنی ثبت‌نشدن حساب یا اطلاعات نیست؛ وضعیت درخواست هنوز مشخص نشده است.', 'اتصال اینترنت را بررسی کن و دوباره تلاش کن.');

    // Student account / login.
    if (/کد ملی باید|national.?id|\b\d{10}\b/.test(text) && /کد ملی|national/i.test(text))
      return make('warning', 'کد ملی را بررسی کن', 'کد ملی باید دقیقاً ۱۰ رقم باشد و بدون فاصله یا خط تیره وارد شود.');
    if (/رمز عبور باید حداقل|password.*(length|weak)|رمز.*۸ نویسه/.test(lower))
      return make('warning', 'رمز عبور کوتاه است', 'برای امنیت حساب، رمز عبور باید دست‌کم ۸ نویسه داشته باشد.');
    if (/invalid login credentials|invalid_credentials|ایمیل یا رمز عبور اشتباه|رمز عبور نادرست|اطلاعات ورود.*درست نیست|wrong password/.test(lower))
      return make('error', 'اطلاعات ورود درست نیست', 'کد ملی یا رمز عبور با حساب ثبت‌شده مطابقت ندارد. هر دو را دوباره بررسی کن.');
    if (/already registered|already exists|قبلاً ثبت|قبلاً حساب|حساب قبلی|تکراری/.test(lower) && /کد ملی|حساب|کاربر|ثبت/.test(lower))
      return make('info', 'این حساب قبلاً ثبت شده', 'برای ورود، حالت «ورود» را انتخاب کن و رمز همان حساب را وارد کن. اگر رمز را نداری، با مدرسه تماس بگیر.');
    if (/student-national-id-auth|سرویس ثبت.?نام.*(منتشر|supabase)|منتشر نشده|اجازهٔ ارتباط با سرویس ثبت.?نام/.test(lower))
      return make('error', 'ثبت‌نام در حال حاضر در دسترس نیست', 'در حال حاضر امکان تکمیل ثبت‌نام وجود ندارد. لطفاً کمی بعد دوباره تلاش کنید یا با مدرسه تماس بگیرید.');
    if (/student_access|جدول دسترسی دانش.?آموزان|فهرست دسترسی ذخیره نشد|ثبت درخواست.*فهرست/.test(lower))
      return make('error', 'ثبت درخواست کامل نشد', 'در ثبت درخواست مشکلی پیش آمد. لطفاً دوباره تلاش کنید؛ اگر مشکل ادامه داشت با مدرسه تماس بگیرید.');
    if (/تنظیمات سرویس ثبت.?نام در سرور|تنظیمات.*supabase.*سرور/.test(lower))
      return make('error', 'ثبت‌نام موقتاً امکان‌پذیر نیست', 'سرویس ثبت‌نام در حال حاضر آماده پاسخ‌گویی نیست. لطفاً کمی بعد دوباره تلاش کنید.');
    if (/دسترسی lms فعال نیست|تأیید نشده|تایید نشده|هنوز توسط مدیریت|فهرست مدیران|admins? table|دسترسی مدیریت این حساب|امکان تأیید دسترسی مدیریت/.test(lower))
      return make('warning', 'دسترسی هنوز فعال نیست', 'حساب یا دسترسی این بخش هنوز تأیید نشده است. در صورت نیاز با دفتر مدرسه اترک تماس بگیرید.');
    if (/نشست مدیریت پیدا نشد|ابتدا وارد پنل مدیریت شوید|برای تأیید ثبت.?نام.*وارد پنل مدیریت/.test(lower))
      return make('warning', 'ورود به مدیریت لازم است', 'برای انجام این کار، ابتدا با حساب مدیریت وارد شوید.');
    if (/ذخیره آنلاین فقط از حساب مدیر|ذخیره آنلاین.*حساب مدیر/.test(lower))
      return make('warning', 'ورود به حساب مدیریت لازم است', 'برای ذخیره این تغییرات در سامانه، ابتدا با حساب مدیریت وارد شوید.');
    if (/روی (?:همین )?دستگاه ذخیره شدند|ذخیره.*این دستگاه.*اما.*(?:آنلاین|سرور)|اما ذخیره آنلاین تأیید نشد/.test(lower))
      return make('warning', 'همگام‌سازی کامل نشد', 'تغییرات روی همین دستگاه ذخیره شدند، اما هنوز به سامانه منتقل نشده‌اند. اتصال اینترنت را بررسی کنید و دوباره ذخیره کنید.');
    if (/حساب.*پیدا نشد|user not found|no user found|کد ملی.*ثبت نشده/.test(lower))
      return make('error', 'حسابی پیدا نشد', 'با این کد ملی حسابی پیدا نکردیم. کد ملی را بررسی کن یا از بخش ثبت‌نام درخواست ساخت حساب بده.');
    if (/too many requests|rate.?limit|تعداد درخواست/.test(lower))
      return make('warning', 'تلاش‌های زیادی انجام شده', 'برای امنیت حساب، ورود موقتاً محدود شده است. چند دقیقه بعد دوباره امتحان کن.');
    if (/نشست ورود دریافت نشد|اطلاعات حساب دریافت نشد/.test(text))
      return make('error', 'ورود کامل نشد', 'اطلاعات حساب از سامانه دریافت نشد. دوباره وارد شو؛ اگر مشکل ادامه داشت با مدرسه تماس بگیر.');

    // Hide implementation details (database names, migrations, function names and HTTP internals) from visitors.
    if (/supabase|edge functions?|row.?level security|\brls\b|\bvapid\b|service.?worker|pushmanager|push api|\bjwt\b|مهاجرت دیتابیس|تابع ذخیره آنلاین|تابع ذخیره cloud|rest\/v1|http(?:\s|_)?[45]\d\d/.test(lower))
      return make('error', 'ارتباط با سامانه برقرار نشد', 'در انجام درخواست مشکلی پیش آمد. لطفاً اتصال اینترنت را بررسی کنید و دوباره تلاش کنید. اگر مشکل ادامه داشت، با پشتیبانی مدرسه تماس بگیرید.');

    // Network / cloud / service.
    if (/failed to (send|fetch)|networkerror|network request failed|err_internet|load failed|اتصال اینترنت|اتصال و تنظیمات supabase|supabase.*(تنظیم|بارگذاری|لود)|کتابخانه.*احراز هویت|تنظیمات اتصال/.test(lower))
      return make('error', 'اتصال به سامانه برقرار نشد', 'ارتباط با سرویس آنلاین برقرار نشد. اینترنت گوشی یا رایانه را بررسی کن و دوباره تلاش کن.', 'اگر اینترنت وصل است و مشکل ادامه دارد، کمی بعد دوباره امتحان کن.');
    if (/401|403|permission denied|row-level security|دسترسی.*مجاز|اجازه.*دسترسی|مجوز مدیر|دسترسی مدیریت/.test(lower))
      return make('warning', 'اجازهٔ دسترسی وجود ندارد', 'این عملیات برای حساب فعلی مجاز نیست. با حساب دارای دسترسی وارد شو یا از مدیریت راهنمایی بگیر.');

    // Files, images and browser storage.
    if (/فایل تصویری|فایل.*تصویر|image\/|فرمت.*تصویر|یک فایل تصویری/.test(lower))
      return make('warning', 'فایل انتخاب‌شده تصویر نیست', 'لطفاً یک تصویر با فرمت رایج مانند JPG، PNG یا WEBP انتخاب کن.');
    if (/حافظه.*پر|quota|storage.*full|ذخیره.?سازی.*پر/.test(lower))
      return make('error', 'فضای ذخیره‌سازی کافی نیست', 'فضای ذخیره‌سازی مرورگر پر شده است. چند فایل یا تصویر قدیمی را پاک کن و دوباره تلاش کن.');
    if (/آپلود|upload/.test(lower))
      return make('error', 'بارگذاری فایل انجام نشد', 'فایل به سرور نرسید. اتصال اینترنت و حجم فایل را بررسی کن و دوباره بارگذاری کن.');

    // Lessons, questions and cloud data.
    if (/سوالات.*(سرور|دریافت)|دریافت سوالات/.test(text))
      return make('error', 'سؤال‌ها بارگذاری نشدند', 'دریافت سؤال‌های این درس با مشکل روبه‌رو شد. اتصال اینترنت را بررسی کن و دوباره وارد درس شو.');
    if (/ذخیره سوال|ذخیره سؤال|حذف سوال|حذف سؤال/.test(text))
      return make('error', 'ذخیرهٔ سؤال انجام نشد', 'تغییرات سؤال در سامانه ثبت نشد. اتصال اینترنت و دسترسی مدیریت را بررسی کن و دوباره تلاش کن.');
    if (/ذخیره.*این دستگاه|روی دستگاه ذخیره شدند|اما ذخیره آنلاین انجام نشد|در سرور ذخیره نشد/.test(text))
      return make('warning', 'ذخیرهٔ آنلاین کامل نشد', 'تغییر روی همین دستگاه باقی مانده، اما هنوز به سرور منتقل نشده است. اتصال اینترنت را بررسی کن و دوباره ذخیره کن.');
    if (/ذخیره خبر|ذخیره انجام نشد|ذخیره در سرور/.test(text))
      return make('error', 'ذخیره‌سازی انجام نشد', 'اطلاعات ثبت نشد. اتصال اینترنت، فضای ذخیره‌سازی و حجم تصویر را بررسی کن و دوباره تلاش کن.');
    if (/دریافت|بارگذاری|لود/.test(lower) && /(درس|سوال|سؤال|محتوا|اطلاعات|سرور)/.test(lower))
      return make('error', 'محتوا بارگذاری نشد', 'دریافت اطلاعات با مشکل روبه‌رو شد. اینترنت را بررسی کن و صفحه را دوباره باز کن.');

    // Common form and navigation errors.
    if (/ابتدا وارد حالت مدیریت شوید|ابتدا وارد حالت مدیریت/.test(text))
      return make('warning', 'ورود مدیر لازم است', 'برای انجام این تغییر، ابتدا از دکمهٔ ورود مدیریت وارد حساب مدیر شو.');
    if (/شناسه درس فعلی پیدا نشد/.test(text))
      return make('warning', 'درس انتخاب نشده است', 'ابتدا وارد صفحهٔ یکی از درس‌ها شو و سپس این عملیات را انجام بده.');
    if (/تیتر خبر/.test(text)) return make('warning', 'عنوان خبر را وارد کن', 'برای ادامه، تیتر خبر را در کادر مربوط بنویس.');
    if (/تاریخ خبر/.test(text)) return make('warning', 'تاریخ خبر مشخص نیست', 'تاریخ انتشار خبر را انتخاب کن.');
    if (/متن کامل خبر/.test(text)) return make('warning', 'متن خبر خالی است', 'متن کامل خبر را وارد کن تا ذخیره شود.');
    if (/متن سوال|متن سؤال|متن را وارد/.test(text)) return make('warning', 'متن لازم است', 'متن موردنظر را در کادر وارد کن و دوباره ذخیره را بزن.');
    if (/نام و شماره تماس/.test(text)) return make('warning', 'اطلاعات تماس کامل نیست', 'نام و شماره تماس را وارد کن تا درخواستت ثبت شود.');
    if (/همه اطلاعات|عکس، نام|دانشگاه/.test(text)) return make('warning', 'اطلاعات فرم کامل نیست', 'همهٔ کادرهای ضروری، از جمله تصویر و مشخصات، را تکمیل کن.');
    if (/آدرس تصویر|تصویر را انتخاب/.test(text)) return make('warning', 'تصویری انتخاب نشده', 'یک تصویر انتخاب کن یا نشانی مستقیم تصویر را وارد کن.');
    if (/آیکون کلیک|روی یک آیکون|روی متن مورد نظر کلیک/.test(text))
      return make('info', 'ابتدا یک مورد را انتخاب کن', 'روی متن یا آیکونی که می‌خواهی ویرایش کنی بزن، سپس ابزار ویرایش را اجرا کن.');
    if (/این بخش.*(در دسترس نیست|به.?زودی فعال)|هنوز فعال نشده/.test(text))
      return make('info', 'این بخش هنوز فعال نشده', 'این امکان در حال آماده‌سازی است و در نسخهٔ بعدی در دسترس قرار می‌گیرد.');
    if (/این صفحه در حال حاضر در دسترس نیست|این صفحه.*در دسترس نیست/.test(text))
      return make('warning', 'صفحه پیدا نشد', 'این صفحه در حال حاضر وجود ندارد یا نشانی آن تغییر کرده است. از منوی سایت بخش دیگری را انتخاب کن.');
    if (/شناسه|پیدا نشد/.test(text))
      return make('warning', 'اطلاعات موردنیاز پیدا نشد', 'صفحه را دوباره باز کن. اگر مشکل ادامه داشت، از پیوندهای اصلی سایت استفاده کن.');

    if (/رمز عبور|رمز ورود/.test(lower))
      return make('error', 'رمز ورود درست نیست', 'رمز واردشده را بررسی کن و دوباره امتحان کن.');
    if (/ذخیره|ثبت/.test(lower))
      return make('error', 'ثبت اطلاعات انجام نشد', 'اطلاعات ذخیره نشد. موارد واردشده و اتصال اینترنت را بررسی کن و دوباره تلاش کن.');
    if (/دریافت|بارگذاری/.test(lower))
      return make('error', 'دریافت اطلاعات ناموفق بود', 'اطلاعات موردنیاز دریافت نشد. اتصال اینترنت را بررسی و دوباره تلاش کن.');

    return make('error', 'انجام این کار ممکن نشد', 'در انجام درخواست مشکلی پیش آمد. اتصال اینترنت و اطلاعات واردشده را بررسی کن و دوباره تلاش کن.', 'اگر مشکل ادامه داشت، با پشتیبانی مدرسه اترک تماس بگیر.');
  }

  let root, card, hideTimer;
  function ensureUI() {
    if (root) return;
    root = document.createElement('div');
    root.id = 'atrakFeedbackRoot';
    root.setAttribute('aria-live', 'polite');
    root.setAttribute('aria-relevant', 'additions text');
    root.innerHTML = '<section class="atrak-feedback-card" role="status" data-kind="info" dir="rtl">' +
      '<span class="atrak-feedback-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 8v4m0 4h.01M10.3 3.9 2.8 17.2A1.8 1.8 0 0 0 4.4 20h15.2a1.8 1.8 0 0 0 1.6-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg></span>' +
      '<div class="atrak-feedback-copy"><strong class="atrak-feedback-title"></strong><p class="atrak-feedback-message"></p><small class="atrak-feedback-hint"></small></div>' +
      '<button class="atrak-feedback-close" type="button" aria-label="بستن پیام">×</button></section>';
    document.body.appendChild(root);
    card = root.querySelector('.atrak-feedback-card');
    root.querySelector('.atrak-feedback-close').addEventListener('click', hideNotice);
  }
  function hideNotice() {
    if (!card) return;
    clearTimeout(hideTimer);
    card.classList.remove('is-visible');
    window.setTimeout(function () { if (card && !card.classList.contains('is-visible')) root.style.display = 'none'; }, 240);
  }
  function showNotice(raw, forcedKind) {
    if (!document.body) return;
    const result = classifyFeedback(raw);
    if (forcedKind && ['success','info','warning','error'].includes(forcedKind)) result.kind = forcedKind;
    ensureUI();
    clearTimeout(hideTimer);
    root.style.display = 'flex';
    card.dataset.kind = result.kind;
    card.setAttribute('role', result.kind === 'error' || result.kind === 'warning' ? 'alert' : 'status');
    card.querySelector('.atrak-feedback-title').textContent = result.title;
    card.querySelector('.atrak-feedback-message').textContent = result.message;
    const hint = card.querySelector('.atrak-feedback-hint');
    hint.textContent = result.hint;
    hint.hidden = !result.hint;
    card.querySelector('.atrak-feedback-icon').innerHTML = result.kind === 'success'
      ? '<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>'
      : result.kind === 'info'
        ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>'
        : result.kind === 'warning'
          ? '<svg viewBox="0 0 24 24"><path d="M12 8v4m0 4h.01M10.3 3.9 2.8 17.2A1.8 1.8 0 0 0 4.4 20h15.2a1.8 1.8 0 0 0 1.6-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg>'
          : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/></svg>';
    requestAnimationFrame(function () { card.classList.add('is-visible'); });
    const duration = result.kind === 'success' ? 4200 : result.kind === 'info' ? 5200 : 7600;
    hideTimer = window.setTimeout(hideNotice, duration);
  }

  // Replace browser alert boxes with a consistent, readable Persian message.
  window.alert = function (message) { showNotice(message); };
  window.showToast = function (message, kind) { showNotice(message, kind); };
  window.atrakShowMessage = showNotice;
  window.atrakClassifyMessage = classifyFeedback;

  // Student login errors are translated into student-friendly guidance.
  window.showStudentAuthError = function (message) {
    const element = document.getElementById('studentLoginError');
    if (!element) return;
    const result = classifyFeedback(message);
    element.textContent = result.title + ' — ' + result.message + (result.hint ? ' ' + result.hint : '');
    element.dataset.feedbackKind = result.kind;
    element.classList.toggle('is-success', result.kind === 'success');
    element.classList.toggle('is-info', result.kind === 'info');
    element.style.display = 'block';
  };

  // Translate admin inline errors without exposing backend details.
  function watchInlineError(id) {
    const el = document.getElementById(id);
    if (!el || typeof MutationObserver === 'undefined') return;
    let lastRaw = '';
    const observer = new MutationObserver(function () {
      const raw = normalize(el.textContent);
      if (!raw || raw === lastRaw || el.dataset.feedbackMapped === raw) return;
      lastRaw = raw;
      const result = classifyFeedback(raw);
      const friendly = result.title + ' — ' + result.message;
      if (friendly !== raw) {
        el.dataset.feedbackMapped = friendly;
        el.textContent = friendly;
      }
    });
    observer.observe(el, { childList: true, characterData: true, subtree: true });
  }
  function init() {
    watchInlineError('adminCodeError');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
