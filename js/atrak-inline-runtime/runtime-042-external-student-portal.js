/* ATRAK — External Student Portal v1.0
 * Separate email-based identity, profile onboarding, and a future-ready lifetime plan.
 * School-student national-ID authentication is intentionally untouched.
 */
(function () {
  'use strict';

  var FUNCTION_NAME = 'external-student-portal';
  var STORAGE_KEY = 'atrak-external-student-auth-v1';
  var ROOT_ID = 'atrakExternalStudentPortal';
  var state = {
    client: null,
    profile: null,
    membership: null,
    accessStatus: 'unknown',
    email: '',
    busy: false,
    currentView: 'overview',
    draftName: '',
    mode: 'login',
    lastTrigger: null
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function getClient() {
    if (state.client) return state.client;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      throw new Error('کتابخانهٔ اتصال حساب‌ها بارگذاری نشده است. صفحه را تازه‌سازی کنید.');
    }
    var url = typeof SUPABASE_URL !== 'undefined' ? SUPABASE_URL : '';
    var key = typeof SUPABASE_ANON_KEY !== 'undefined' ? SUPABASE_ANON_KEY : '';
    if (!url || !key) throw new Error('تنظیمات اتصال حساب‌های دانش‌آموز آزاد کامل نیست.');
    state.client = window.supabase.createClient(url, key, {
      auth: {
        storageKey: STORAGE_KEY,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
    state.client.auth.onAuthStateChange(function (event) {
      if (event === 'PASSWORD_RECOVERY') {
        setTimeout(openRecoveryPortal, 0);
      }
    });
    return state.client;
  }

  function getRoot() {
    var root = document.getElementById(ROOT_ID);
    if (root) return root;
    root = document.createElement('div');
    root.id = ROOT_ID;
    root.className = 'atrak-ext-overlay';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML =
      '<section class="atrak-ext-shell" role="dialog" aria-modal="true" aria-label="فضای دانش‌آموزان آزاد">' +
        '<header class="atrak-ext-mobile-head"><span class="atrak-ext-brand-mini"><b>ATRAK</b><i>LEARNING PORTAL</i></span>' +
        '<button type="button" class="atrak-ext-icon-btn" data-ext-close aria-label="بستن">×</button></header>' +
        '<main id="atrakExtMain" class="atrak-ext-main"></main>' +
      '</section>';
    document.body.appendChild(root);
    root.addEventListener('click', handleClick);
    root.addEventListener('submit', handleSubmit);
    root.addEventListener('change', handleChange);
    root.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closePortal();
    });
    return root;
  }

  function openPortal(trigger) {
    if (trigger && typeof trigger.focus === 'function') state.lastTrigger = trigger;
    else if (document.activeElement && document.activeElement !== document.body) state.lastTrigger = document.activeElement;
    var root = getRoot();
    root.classList.add('is-open');
    root.setAttribute('aria-hidden', 'false');
    document.body.classList.add('atrak-ext-portal-open');
    var main = document.getElementById('atrakExtMain');
    state.membership = null;
    state.accessStatus = 'preview';
    renderOnboarding();
    var closeButton = root.querySelector('[data-ext-close]');
    if (closeButton) closeButton.focus();
  }

  function closePortal() {
    var root = document.getElementById(ROOT_ID);
    if (!root) return;
    root.classList.remove('is-open');
    root.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('atrak-ext-portal-open');
    var trigger = state.lastTrigger;
    state.lastTrigger = null;
    if (trigger && document.documentElement.contains(trigger) && typeof trigger.focus === 'function') trigger.focus();
  }

  function showMessage(message, type) {
    var target = document.querySelector('#atrakExtMain [data-ext-message]');
    if (!target) return;
    target.textContent = message || '';
    target.className = 'atrak-ext-message' + (type ? ' is-' + type : '');
    target.hidden = !message;
  }

  function setBusy(busy, buttonLabel) {
    state.busy = !!busy;
    var main = document.getElementById('atrakExtMain');
    if (!main) return;
    main.querySelectorAll('button[type="submit"], [data-ext-busy]').forEach(function (button) {
      button.disabled = state.busy;
      button.setAttribute('aria-busy', state.busy ? 'true' : 'false');
    });
    var submit = main.querySelector('button[type="submit"] span');
    if (submit && state.busy) submit.textContent = buttonLabel || 'در حال بررسی…';
  }

  async function getFunctionError(error) {
    try {
      var response = error && error.context;
      if (response && typeof response.clone === 'function') {
        var payload = await response.clone().json();
        if (payload && payload.message) return String(payload.message);
      }
    } catch (ignore) {}
    var message = String(error && (error.message || error.name) || '');
    if (/network|fetch|timeout|load failed/i.test(message)) {
      return 'ارتباط با سامانه برقرار نشد. اینترنت را بررسی کنید و دوباره تلاش کنید.';
    }
    return message || 'درخواست کامل نشد. دوباره تلاش کنید.';
  }

  async function invokePortal(payload) {
    var client = getClient();
    var result = await client.functions.invoke(FUNCTION_NAME, { body: payload });
    if (result.error) {
      var message = await getFunctionError(result.error);
      throw new Error(message);
    }
    if (!result.data || result.data.ok !== true) {
      throw new Error(result.data && result.data.message ? result.data.message : 'پاسخ سامانه کامل دریافت نشد.');
    }
    return result.data;
  }

  function renderAuth(mode, message, messageType) {
    state.mode = mode === 'register' ? 'register' : 'login';
    var register = state.mode === 'register';
    var main = document.getElementById('atrakExtMain');
    if (!main) return;
    main.innerHTML =
      '<div class="atrak-ext-auth-layout">' +
        '<aside class="atrak-ext-auth-brand">' +
          '<div class="atrak-ext-brand-row"><span class="atrak-ext-brand-mark">A</span><span><b>ATRAK</b><small>OPEN STUDENT ACCESS</small></span></div>' +
          '<div class="atrak-ext-brand-art" aria-hidden="true"><span class="art-ring ring-one"></span><span class="art-ring ring-two"></span><span class="art-book">▱</span><i></i><b></b></div>' +
          '<div class="atrak-ext-brand-copy"><small>فضای آموزشی مستقل</small><h2>مسیر یادگیری<br><em>از اینجا آغاز می‌شود.</em></h2>' +
          '<p>برای دانش‌آموزانی که خارج از حساب‌های رسمی مدرسه اترک، از محتوای آموزشی سامانه استفاده می‌کنند.</p></div>' +
          '<div class="atrak-ext-brand-foot"><span class="online-dot"></span> حساب مستقل دانش‌آموز آزاد</div>' +
        '</aside>' +
        '<section class="atrak-ext-auth-panel" dir="rtl">' +
          '<div class="atrak-ext-auth-top"><span class="atrak-ext-eyebrow">ATRAK · STUDENT SPACE</span><span class="atrak-ext-secure"><span>⌑</span> اتصال امن</span></div>' +
          '<div class="atrak-ext-auth-heading"><span class="atrak-ext-step">۰' + (register ? '۱' : '۲') + ' / ACCOUNT</span>' +
            '<h1>' + (register ? 'ایجاد حساب دانش‌آموز آزاد' : 'ورود به حساب دانش‌آموز آزاد') + '</h1>' +
            '<p>' + (register ? 'حساب جداگانه بسازید؛ سپس پایه و رشتهٔ تحصیلی خود را تکمیل کنید.' : 'با ایمیل و رمز عبور حساب مستقل خود وارد شوید.') + '</p></div>' +
          '<div class="atrak-ext-message" data-ext-message hidden></div>' +
          '<form class="atrak-ext-form" data-ext-auth-form novalidate>' +
            (register ? '<label class="atrak-ext-field"><span>نام و نام خانوادگی</span><input name="full_name" type="text" autocomplete="name" maxlength="80" minlength="3" placeholder="نام کامل دانش‌آموز" required></label>' : '') +
            '<label class="atrak-ext-field"><span>نشانی ایمیل</span><input name="email" type="email" autocomplete="email" maxlength="254" placeholder="name@example.com" required></label>' +
            '<label class="atrak-ext-field"><span>رمز عبور</span><input name="password" type="password" autocomplete="' + (register ? 'new-password' : 'current-password') + '" minlength="8" maxlength="128" placeholder="حداقل ۸ نویسه" required></label>' +
            (register ? '<label class="atrak-ext-field"><span>تکرار رمز عبور</span><input name="password_confirm" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="رمز عبور را دوباره وارد کنید" required></label>' : '') +
            (register ? '<label class="atrak-ext-consent"><input name="privacy_ack" type="checkbox" required><span>می‌دانم اطلاعات حساب و پایهٔ تحصیلی فقط برای ارائهٔ خدمات آموزشی استفاده می‌شود. برای خرید و امور مالی، با والد یا سرپرست قانونی هماهنگ می‌کنم.</span></label>' : '') +
            '<button class="atrak-ext-primary" type="submit"><span>' + (register ? 'ایجاد حساب مستقل' : 'ورود به داشبورد') + '</span><b>←</b></button>' +
          '</form>' +
          '<div class="atrak-ext-auth-switch">' +
            (register ? 'قبلاً حساب ساخته‌اید؟ <button type="button" data-ext-action="login">ورود به حساب</button>' : 'حساب دانش‌آموز آزاد ندارید؟ <button type="button" data-ext-action="register">ایجاد حساب</button>') +
          '</div>' +
          (!register ? '<button class="atrak-ext-text-btn" type="button" data-ext-action="forgot">رمز عبور را فراموش کرده‌اید؟</button>' : '') +
          '<div class="atrak-ext-auth-divider"><span>یا</span></div>' +
          '<button class="atrak-ext-back-btn" type="button" data-ext-action="school-login">بازگشت به ورود دانش‌آموزان اترک</button>' +
          '<p class="atrak-ext-privacy-note">برای این مسیر، کد ملی دریافت نمی‌شود. اطلاعات حساس بانکی نیز در این حساب ذخیره نخواهد شد.</p>' +
        '</section>' +
      '</div>';
    if (message) {
      var box = main.querySelector('[data-ext-message]');
      box.className = 'atrak-ext-message is-' + (messageType || 'info');
      box.textContent = message;
    }
    var firstInput = main.querySelector('input');
    if (firstInput) firstInput.focus();
  }

  function renderCheckEmail(email, message) {
    var main = document.getElementById('atrakExtMain');
    main.innerHTML =
      '<div class="atrak-ext-confirm-wrap" dir="rtl">' +
        '<div class="atrak-ext-confirm-icon">✉</div><span class="atrak-ext-eyebrow">EMAIL VERIFICATION</span>' +
        '<h1>یک مرحله تا ورود باقی مانده</h1>' +
        '<p>پیام تأیید حساب به نشانی زیر ارسال شده است:</p><strong class="atrak-ext-confirm-email">' + escapeHtml(email) + '</strong>' +
        '<div class="atrak-ext-info-box">' + escapeHtml(message || 'صندوق ورودی و پوشهٔ هرزنامه را بررسی کنید. پس از تأیید ایمیل، به این صفحه برگردید و وارد شوید.') + '</div>' +
        '<button class="atrak-ext-primary" type="button" data-ext-action="login"><span>رفتن به صفحهٔ ورود</span><b>←</b></button>' +
        '<button class="atrak-ext-text-btn" type="button" data-ext-action="login">بازگشت به ورود</button>' +
      '</div>';
    state.email = email;
  }

  function openRecoveryPortal() {
    var root = getRoot();
    root.classList.add('is-open');
    root.setAttribute('aria-hidden', 'false');
    document.body.classList.add('atrak-ext-portal-open');
    renderPasswordRecovery();
  }

  function renderPasswordRecovery(message, type) {
    var main = document.getElementById('atrakExtMain');
    if (!main) return;
    main.innerHTML =
      '<div class="atrak-ext-confirm-wrap" dir="rtl">' +
        '<div class="atrak-ext-confirm-icon">⌑</div>' +
        '<span class="atrak-ext-eyebrow">PASSWORD RECOVERY</span>' +
        '<h1>تعیین رمز عبور تازه</h1>' +
        '<p>برای حساب دانش‌آموز آزاد خود یک رمز تازه انتخاب کنید.</p>' +
        '<div class="atrak-ext-message" data-ext-message hidden></div>' +
        '<form class="atrak-ext-form" data-ext-recovery-form>' +
          '<label class="atrak-ext-field"><span>رمز عبور جدید</span><input name="new_password" type="password" minlength="8" maxlength="128" autocomplete="new-password" required></label>' +
          '<label class="atrak-ext-field"><span>تکرار رمز عبور جدید</span><input name="confirm_password" type="password" minlength="8" maxlength="128" autocomplete="new-password" required></label>' +
          '<button class="atrak-ext-primary" type="submit"><span>ذخیرهٔ رمز جدید</span><b>←</b></button>' +
        '</form>' +
      '</div>';
    if (message) {
      var box = main.querySelector('[data-ext-message]');
      box.className = 'atrak-ext-message is-' + (type || 'info');
      box.textContent = message;
      box.hidden = false;
    }
  }

  async function restoreExternalSession() {
    try {
      var client = getClient();
      var sessionResult = await client.auth.getSession();
      if (sessionResult.error) throw sessionResult.error;
      var session = sessionResult.data && sessionResult.data.session;
      if (!session || !session.access_token) {
        state.profile = null;
        state.membership = null;
        renderAuth('login');
        return;
      }
      state.email = (session.user && session.user.email) || '';
      state.draftName = normalizeDisplayName(session.user && session.user.user_metadata && session.user.user_metadata.full_name);
      await loadProfile();
    } catch (error) {
      console.warn('Atrak external student session restore failed:', error);
      renderAuth('login', error.message || 'بازیابی نشست انجام نشد. دوباره وارد شوید.', 'error');
    }
  }

  async function loadProfile() {
    var main = document.getElementById('atrakExtMain');
    if (main) main.innerHTML = '<div class="atrak-ext-loading"><span class="atrak-ext-spinner"></span><strong>در حال بارگذاری پروفایل آموزشی…</strong></div>';
    try {
      var data = await invokePortal({ action: 'profile_get' });
      state.profile = data.profile || null;
      state.membership = data.membership || null;
      state.accessStatus = data.access_status || 'awaiting_payment';
      state.email = data.email || state.email;
      if (!state.profile) {
        renderOnboarding();
      } else {
        renderDashboard(state.currentView || 'overview');
      }
    } catch (error) {
      var text = error.message || '';
      if (/تأیید ایمیل|ایمیل حساب/.test(text)) {
        renderAuth('login', text, 'error');
      } else {
        renderAuth('login', text || 'دریافت اطلاعات حساب انجام نشد.', 'error');
      }
    }
  }

  function normalizeDisplayName(value) {
    return String(value || '').trim().replace(/\\s+/g, ' ').slice(0, 80);
  }

  function trackOptions(grade, selected) {
    var low = Number(grade) <= 9;
    var values = low ? ['عمومی'] : ['ریاضی فیزیک', 'علوم تجربی', 'علوم انسانی', 'فنی و حرفه‌ای', 'کاردانش', 'معارف اسلامی'];
    return values.map(function (value) {
      return '<option value="' + escapeHtml(value) + '"' + (value === selected ? ' selected' : '') + '>' + escapeHtml(value) + '</option>';
    }).join('');
  }

  function renderOnboarding(message) {
    state.currentView = 'profile';
    var main = document.getElementById('atrakExtMain');
    var profile = state.profile || {};
    var grade = Number(profile.grade || 9);
    var field = profile.field_of_study || (grade <= 9 ? 'عمومی' : 'علوم تجربی');
    main.innerHTML =
      '<div class="atrak-ext-onboard-wrap" dir="rtl">' +
        '<div class="atrak-ext-onboard-brand"><span class="atrak-ext-brand-mark">A</span><span><b>ATRAK</b><small>STUDENT PROFILE</small></span></div>' +
        '<div class="atrak-ext-onboard-progress"><span class="done"></span><span class="active"></span><span></span></div>' +
        '<span class="atrak-ext-eyebrow">پیش‌نمایش فضای دانش‌آموز آزاد</span>' +
        '<h1>پایه و رشتهٔ تحصیلی‌ات را انتخاب کن</h1>' +
        '<p class="atrak-ext-muted">بدون ورود، ایمیل، رمز عبور یا ساخت حساب؛ فقط دو گزینهٔ آموزشی را انتخاب کن.</p>' +
        '<div class="atrak-ext-message is-info">این پیش‌نمایش موقت است و اطلاعات پس از بستن یا تازه‌سازی صفحه ذخیره نمی‌شوند.</div>' +
        '<form class="atrak-ext-profile-form" data-ext-profile-form>' +
          '<div class="atrak-ext-field-grid">' +
            '<label class="atrak-ext-field"><span>پایهٔ تحصیلی</span><select name="grade" id="atrakExtGrade" required>' +
              [7,8,9,10,11,12].map(function (n) { return '<option value="' + n + '"' + (grade === n ? ' selected' : '') + '>پایهٔ ' + ['هفتم','هشتم','نهم','دهم','یازدهم','دوازدهم'][n-7] + '</option>'; }).join('') +
            '</select></label>' +
            '<label class="atrak-ext-field"><span>رشته / شاخه</span><select name="field_of_study" id="atrakExtField"' + (grade <= 9 ? ' disabled' : '') + ' required>' + trackOptions(grade, field) + '</select></label>' +
          '</div>' +
          '<div class="atrak-ext-message" data-ext-message hidden></div>' +
          '<div class="atrak-ext-profile-note"><b>حالت پیش‌نمایش</b><span>در این مرحله فقط ظاهر داشبورد را می‌بینید؛ حساب واقعی یا اشتراک خریداری‌شده ایجاد نمی‌شود.</span></div>' +
          '<button class="atrak-ext-primary" type="submit"><span>مشاهدهٔ داشبورد</span><b>←</b></button>' +
        '</form>' +
        '<button class="atrak-ext-text-btn" type="button" data-ext-action="close">بازگشت به سایت</button>' +
      '</div>';
  }

  function membershipLabel() {
    if (state.accessStatus === 'active') return 'اشتراک مادام‌العمر فعال';
    if (state.accessStatus === 'suspended') return 'اشتراک غیرفعال';
    if (state.accessStatus === 'refunded') return 'اشتراک بازپرداخت‌شده';
    if (state.accessStatus === 'expired') return 'اشتراک پایان‌یافته';
    return 'در انتظار فعال‌سازی اشتراک';
  }

  function membershipNotice() {
    if (state.accessStatus === 'preview') {
      return '<div class="atrak-ext-status-card is-pending"><span class="status-symbol">◷</span><div><b>حالت پیش‌نمایش موقت</b><small>این صفحه فقط برای مشاهدهٔ ظاهر داشبورد است و حساب یا اشتراک واقعی ایجاد نشده است.</small></div></div>';
    }
    if (state.accessStatus === 'active') {
      return '<div class="atrak-ext-status-card is-active"><span class="status-symbol">✓</span><div><b>اشتراک مادام‌العمر فعال است</b><small>دسترسی ثبت‌شده برای پایهٔ ' + escapeHtml(state.membership.grade) + ' · ' + escapeHtml(state.membership.field_of_study) + '</small></div></div>';
    }
    return '<div class="atrak-ext-status-card is-pending"><span class="status-symbol">◷</span><div><b>حساب شما ساخته شده است</b><small>پس از اتصال درگاه و تأیید پرداخت از سمت سرور، اشتراک فعال خواهد شد.</small></div></div>';
  }

  var viewLabels = {
    overview: 'نمای کلی',
    courses: 'درس‌های من',
    resources: 'منابع آموزشی',
    progress: 'پیشرفت تحصیلی',
    support: 'پشتیبانی',
    subscription: 'اشتراک و پرداخت',
    profile: 'پروفایل آموزشی'
  };

  function renderView(view) {
    var profile = state.profile || {};
    var gradeText = 'پایهٔ ' + escapeHtml(profile.grade || '—');
    var fieldText = escapeHtml(profile.field_of_study || '—');
    var active = state.accessStatus === 'active';
    var lock = '<div class="atrak-ext-lock-panel"><span>⌑</span><b>' + (state.accessStatus === 'preview' ? 'بخش نمایشی' : 'این بخش هنوز فعال نیست') + '</b><p>' + (state.accessStatus === 'preview' ? 'در پیش‌نمایش، فقط چیدمان داشبورد را می‌بینید؛ محتوای واقعی درس‌ها هنوز به این حساب آزمایشی متصل نشده است.' : (active ? 'اشتراک شما ثبت شده، اما اتصال محتوای اختصاصی این بخش در حال آماده‌سازی است.' : 'پس از تکمیل اتصال درگاه و تأیید پرداخت، این بخش برای حساب شما فعال می‌شود.')) + '</p><button type="button" data-ext-action="subscription">مشاهدهٔ وضعیت اشتراک</button></div>';

    if (view === 'courses') {
      return '<div class="atrak-ext-view-heading"><span class="atrak-ext-eyebrow">MY LEARNING</span><h1>درس‌های من</h1><p>محتوای متناسب با ' + gradeText + ' · ' + fieldText + '</p></div>' +
        '<div class="atrak-ext-feature-grid"><article><i>01</i><b>ویدیوهای آموزشی</b><span>جلسه‌ها و آموزش‌های درس‌به‌درس</span></article><article><i>02</i><b>درس‌نامه و جزوه</b><span>یادداشت‌ها و منابع تکمیلی</span></article><article><i>03</i><b>پرسش‌های کتاب</b><span>تمرین و پرسش‌های آموزشی</span></article></div>' + lock;
    }
    if (view === 'resources') {
      return '<div class="atrak-ext-view-heading"><span class="atrak-ext-eyebrow">LEARNING LIBRARY</span><h1>منابع آموزشی</h1><p>کتاب‌ها، جزوه‌ها، واژه‌نامه و فایل‌های موردنیاز</p></div>' +
        '<div class="atrak-ext-feature-grid"><article><i>PDF</i><b>کتاب‌ها و جزوه‌ها</b><span>دسترسی به منابع درسی</span></article><article><i>VID</i><b>ویدیو و کلاس</b><span>محتوای چندرسانه‌ای آموزشی</span></article><article><i>Q/A</i><b>بانک پرسش‌ها</b><span>تمرین و مرور درس‌ها</span></article></div>' + lock;
    }
    if (view === 'progress') {
      return '<div class="atrak-ext-view-heading"><span class="atrak-ext-eyebrow">LEARNING ANALYTICS</span><h1>پیشرفت تحصیلی</h1><p>گزارش فعالیت و روند یادگیری شما</p></div>' +
        '<div class="atrak-ext-progress-empty"><span>↗</span><b>گزارش‌های آموزشی پس از فعال شدن سامانه ثبت فعالیت نمایش داده می‌شوند.</b><small>در این بخش، فقط داده‌های واقعی حساب شما نمایش داده خواهد شد.</small></div>' + lock;
    }
    if (view === 'support') {
      return '<div class="atrak-ext-view-heading"><span class="atrak-ext-eyebrow">STUDENT SUPPORT</span><h1>پشتیبانی دانش‌آموز</h1><p>راهنمای ورود، پروفایل و استفاده از سامانه</p></div>' +
        '<div class="atrak-ext-support-card"><b>نیاز به راهنمایی دارید؟</b><p>برای پیگیری درخواست‌های آموزشی و مشکلات حساب، از بخش پشتیبانی سایت اترک استفاده کنید.</p><button type="button" data-ext-action="open-support">رفتن به پشتیبانی سایت</button></div>';
    }
    if (view === 'subscription') {
      var statusClass = active ? 'is-active' : 'is-pending';
      return '<div class="atrak-ext-view-heading"><span class="atrak-ext-eyebrow">MEMBERSHIP</span><h1>اشتراک و پرداخت</h1><p>مدیریت دسترسی حساب دانش‌آموز آزاد</p></div>' +
        '<article class="atrak-ext-plan-card"><div class="atrak-ext-plan-top"><span class="atrak-ext-plan-tag">ATRAK · LIFETIME</span><span class="atrak-ext-plan-icon">∞</span></div>' +
          '<h2>اشتراک مادام‌العمر</h2><p>یک‌بار فعال‌سازی برای دسترسی بلندمدت به محتوای آموزشیِ پایه و رشتهٔ انتخاب‌شده.</p>' +
          '<div class="atrak-ext-plan-facts"><span><small>پایه</small><b>' + escapeHtml(profile.grade || '—') + '</b></span><span><small>رشته / شاخه</small><b>' + fieldText + '</b></span><span><small>وضعیت</small><b>' + escapeHtml(membershipLabel()) + '</b></span></div>' +
          '<div class="atrak-ext-payment-placeholder"><div><b>درگاه پرداخت هنوز متصل نشده است</b><small>قیمت و روش پرداخت پس از معرفی درگاه مشخص خواهد شد. هیچ تراکنشی در حال حاضر انجام نمی‌شود.</small></div><button type="button" disabled aria-disabled="true">پرداخت به‌زودی فعال می‌شود</button></div>' +
          '<div class="atrak-ext-discount"><label for="atrakExtDiscountCode">کد تخفیف آمادهٔ ثبت</label><div><input id="atrakExtDiscountCode" type="text" readonly value="atrak.lms.schol.31173159"><button type="button" data-ext-action="copy-discount">کپی کد</button></div><small>کد در سامانه ثبت شده، اما درصد یا مبلغ تخفیف هنوز تعیین و فعال نشده است؛ اعتبار آن هنگام اتصال درگاه به‌صورت سروری بررسی می‌شود.</small></div>' +
        '</article><div class="atrak-ext-message ' + statusClass + '" data-ext-message hidden></div>';
    }
    if (view === 'profile') {
      return '<div class="atrak-ext-view-heading"><span class="atrak-ext-eyebrow">MY PROFILE</span><h1>پروفایل آموزشی</h1><p>مشخصات آموزشی حساب خود را مدیریت کنید.</p></div>' +
        '<div class="atrak-ext-profile-card"><div class="atrak-ext-message" data-ext-message hidden></div>' +
        '<form data-ext-edit-profile class="atrak-ext-profile-form">' +
          '<label class="atrak-ext-field"><span>نام و نام خانوادگی</span><input name="full_name" required minlength="3" maxlength="80" value="' + escapeHtml(profile.full_name || '') + '"></label>' +
          '<div class="atrak-ext-field-grid"><label class="atrak-ext-field"><span>پایه</span><select name="grade" id="atrakExtGrade" ' + (active ? 'disabled' : '') + '>' + [7,8,9,10,11,12].map(function(n){return '<option value="'+n+'"'+(Number(profile.grade)===n?' selected':'')+'>پایهٔ '+['هفتم','هشتم','نهم','دهم','یازدهم','دوازدهم'][n-7]+'</option>';}).join('') + '</select></label>' +
          '<label class="atrak-ext-field"><span>رشته / شاخه</span><select name="field_of_study" id="atrakExtField" ' + (active || Number(profile.grade) <= 9 ? 'disabled' : '') + '>' + trackOptions(profile.grade, profile.field_of_study) + '</select></label></div>' +
          '<label class="atrak-ext-field"><span>نام مدرسه (اختیاری)</span><input name="school_name" maxlength="100" value="' + escapeHtml(profile.school_name || '') + '"></label>' +
          (active ? '<p class="atrak-ext-inline-note">برای حفظ تطابق اشتراک، تغییر پایه و رشته پس از فعال‌سازی قفل شده است.</p>' : '') +
          '<button class="atrak-ext-primary" type="submit"><span>ذخیرهٔ تغییرات</span><b>←</b></button></form></div>';
    }
    return '<div class="atrak-ext-welcome"><div class="atrak-ext-welcome-top"><div><span class="atrak-ext-eyebrow">STUDENT DASHBOARD</span><h1>سلام ' + escapeHtml((profile.full_name || 'دانش‌آموز').split(/\s+/)[0]) + '، خوش آمدید.</h1><p>فضای اختصاصی یادگیری شما در اترک</p></div><span class="atrak-ext-welcome-emblem">A</span></div>' +
      membershipNotice() +
      '<div class="atrak-ext-summary-grid"><article><small>پایهٔ تحصیلی</small><b>' + gradeText + '</b></article><article><small>رشته / شاخه</small><b>' + fieldText + '</b></article><article><small>نوع حساب</small><b>دانش‌آموز آزاد</b></article></div>' +
      '<div class="atrak-ext-view-heading compact"><span class="atrak-ext-eyebrow">YOUR LEARNING SPACE</span><h2>فضای یادگیری شما</h2></div>' +
      '<div class="atrak-ext-feature-grid"><article><i>01</i><b>درس‌های من</b><span>محتوای مخصوص پایه و رشته</span><button type="button" data-ext-action="view-courses">مشاهده</button></article><article><i>02</i><b>منابع آموزشی</b><span>کتاب، جزوه و ویدیو</span><button type="button" data-ext-action="view-resources">مشاهده</button></article><article><i>03</i><b>پیشرفت تحصیلی</b><span>گزارش فعالیت‌های یادگیری</span><button type="button" data-ext-action="view-progress">مشاهده</button></article></div>' +
      '<div class="atrak-ext-dashboard-foot"><span>پروفایل مستقل دانش‌آموز آزاد</span><button type="button" data-ext-action="subscription">وضعیت اشتراک <b>←</b></button></div></div>';
  }

  function renderDashboard(view) {
    state.currentView = viewLabels[view] ? view : 'overview';
    var main = document.getElementById('atrakExtMain');
    if (!main) return;
    var profile = state.profile || {};
    var email = state.email || '';
    var nav = Object.keys(viewLabels).map(function (key) {
      return '<button type="button" class="' + (state.currentView === key ? 'is-active' : '') + '" data-ext-view="' + key + '">' +
        '<span class="nav-glyph">' + ({overview:'⌂',courses:'▤',resources:'▧',progress:'↗',support:'?',subscription:'∞',profile:'◉'}[key]) + '</span><span>' + viewLabels[key] + '</span></button>';
    }).join('');
    main.innerHTML =
      '<div class="atrak-ext-dashboard" dir="rtl">' +
        '<aside class="atrak-ext-sidebar" dir="ltr"><div class="atrak-ext-side-brand"><span class="atrak-ext-brand-mark">A</span><span><b>ATRAK</b><small>STUDENT PORTAL</small></span></div>' +
          '<div class="atrak-ext-side-profile" dir="rtl"><span class="atrak-ext-avatar">' + escapeHtml((profile.full_name || 'د').slice(0,1)) + '</span><div><b>' + escapeHtml(profile.full_name || 'دانش‌آموز') + '</b><small>' + (state.accessStatus === 'preview' ? 'پیش‌نمایش موقت' : 'دانش‌آموز آزاد') + '</small></div></div>' +
          '<nav class="atrak-ext-side-nav" aria-label="منوی داشبورد">' + nav + '</nav>' +
          '<div class="atrak-ext-side-bottom"><span class="atrak-ext-sidebar-status"><i></i>' + (state.accessStatus === 'active' ? 'اشتراک فعال' : (state.accessStatus === 'preview' ? 'پیش‌نمایش موقت' : 'حساب آماده‌سازی')) + '</span><button type="button" data-ext-action="logout"><span>↪</span> بازگشت به مشخصات</button></div>' +
        '</aside>' +
        '<section class="atrak-ext-dashboard-content"><header class="atrak-ext-dashboard-header"><div><span>ATRAK / ' + (viewLabels[state.currentView] || 'داشبورد') + '</span><b>' + (state.accessStatus === 'preview' ? 'پیش‌نمایش موقت · اطلاعات ذخیره نمی‌شود' : escapeHtml(email)) + '</b></div><button type="button" class="atrak-ext-icon-btn" data-ext-close aria-label="بستن داشبورد">×</button></header>' +
          '<div class="atrak-ext-view-content">' + renderView(state.currentView) + '</div>' +
        '</section>' +
      '</div>';
  }

  async function handleAuthSubmit(form) {
    if (state.busy) return;
    var data = new FormData(form);
    var email = String(data.get('email') || '').trim().toLowerCase();
    var password = String(data.get('password') || '');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage('نشانی ایمیل را به‌درستی وارد کنید.', 'error');
      return;
    }
    if (password.length < 8 || password.length > 128) {
      showMessage('رمز عبور باید بین ۸ تا ۱۲۸ نویسه باشد.', 'error');
      return;
    }
    setBusy(true, state.mode === 'register' ? 'در حال ساخت حساب…' : 'در حال ورود…');
    try {
      var client = getClient();
      if (state.mode === 'register') {
        var name = String(data.get('full_name') || '').trim().replace(/\s+/g, ' ');
        if (name.length < 3 || name.length > 80) throw new Error('نام و نام خانوادگی باید بین ۳ تا ۸۰ نویسه باشد.');
        if (password !== String(data.get('password_confirm') || '')) throw new Error('تکرار رمز عبور با رمز اصلی یکسان نیست.');
        if (data.get('privacy_ack') !== 'on') throw new Error('برای ادامه، تأیید اطلاعیهٔ حریم خصوصی الزامی است.');
        state.draftName = name;
        var signup = await client.auth.signUp({
          email: email,
          password: password,
          options: {
            data: { account_type: 'external_student', full_name: name },
            emailRedirectTo: window.location.origin + window.location.pathname
          }
        });
        if (signup.error) throw signup.error;
        state.email = email;
        if (!signup.data || !signup.data.session) {
          renderCheckEmail(email, 'برای امنیت حساب، ابتدا نشانی ایمیل خود را از طریق پیام تأیید کنید. سپس به صفحهٔ ورود برگردید.');
          return;
        }
        await loadProfile();
        return;
      }
      var login = await client.auth.signInWithPassword({ email: email, password: password });
      if (login.error) throw login.error;
      state.email = (login.data.user && login.data.user.email) || email;
      state.draftName = normalizeDisplayName(login.data.user && login.data.user.user_metadata && login.data.user.user_metadata.full_name);
      await loadProfile();
    } catch (error) {
      renderAuth(state.mode, error.message || 'ورود یا ثبت‌نام انجام نشد.', 'error');
    } finally {
      state.busy = false;
    }
  }

  async function handlePasswordRecoverySubmit(form) {
    if (state.busy) return;
    var data = new FormData(form);
    var password = String(data.get('new_password') || '');
    var confirmation = String(data.get('confirm_password') || '');
    if (password.length < 8 || password.length > 128) {
      showMessage('رمز عبور باید بین ۸ تا ۱۲۸ نویسه باشد.', 'error');
      return;
    }
    if (password !== confirmation) {
      showMessage('تکرار رمز عبور با رمز جدید یکسان نیست.', 'error');
      return;
    }
    setBusy(true, 'در حال ذخیرهٔ رمز…');
    try {
      var result = await getClient().auth.updateUser({ password: password });
      if (result.error) throw result.error;
      await getClient().auth.signOut();
      renderAuth('login', 'رمز عبور با موفقیت تغییر کرد. با رمز تازه وارد شوید.', 'success');
    } catch (error) {
      renderPasswordRecovery(error.message || 'تغییر رمز انجام نشد.', 'error');
    } finally {
      state.busy = false;
    }
  }

  async function handleProfileSave(form) {
    var data = new FormData(form);
    var grade = Number(data.get('grade'));
    var field = String(data.get('field_of_study') || '');
    var fullName = normalizeDisplayName(data.get('full_name'));
    var schoolName = String(data.get('school_name') || '').trim().replace(/\s+/g, ' ').slice(0, 100);

    if (!Number.isInteger(grade) || grade < 7 || grade > 12) {
      showMessage('لطفاً پایهٔ تحصیلی را انتخاب کنید.', 'error');
      return;
    }
    if (grade <= 9) field = 'عمومی';
    if (grade >= 10 && !field) {
      showMessage('لطفاً رشته یا شاخهٔ تحصیلی را انتخاب کنید.', 'error');
      return;
    }

    state.profile = {
      full_name: fullName || 'دانش‌آموز',
      grade: grade,
      field_of_study: field,
      school_name: schoolName || null
    };
    state.membership = null;
    state.accessStatus = 'preview';
    renderDashboard('overview');
  }

  async function handleClick(event) {
    var close = event.target.closest('[data-ext-close]');
    if (close) { closePortal(); return; }
    var actionButton = event.target.closest('[data-ext-action]');
    if (actionButton) {
      var action = actionButton.dataset.extAction;
      if (action === 'register' || action === 'login') { renderAuth(action); return; }
      if (action === 'school-login') {
        closePortal();
        if (typeof window.promptStudentLogin === 'function') window.promptStudentLogin();
        return;
      }
      if (action === 'logout') {
        state.profile = null;
        state.membership = null;
        state.email = '';
        state.accessStatus = 'preview';
        renderOnboarding();
        return;
      }
      if (action === 'close') {
        closePortal();
        return;
      }
      if (action === 'forgot') {
        var emailInput = document.querySelector('#atrakExtMain input[name="email"]');
        var email = String(emailInput && emailInput.value || state.email || '').trim();
        if (!email) { showMessage('ابتدا ایمیل حساب خود را وارد کنید.', 'error'); if (emailInput) emailInput.focus(); return; }
        try {
          var response = await getClient().auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + window.location.pathname
          });
          if (response.error) throw response.error;
          showMessage('در صورت وجود حساب با این ایمیل، پیام بازیابی ارسال می‌شود. صندوق ورودی و هرزنامه را بررسی کنید.', 'success');
        } catch (error) { showMessage(error.message || 'ارسال پیام بازیابی انجام نشد.', 'error'); }
        return;
      }
      if (action === 'resend-confirmation') {
        renderAuth('login', 'برای ارسال مجدد پیام تأیید، دوباره با همان ایمیل ثبت‌نام را انجام دهید. اگر حساب ساخته شده باشد، پیام وضعیت حساب توسط سامانه نمایش داده می‌شود.', 'info');
        return;
      }
      if (action === 'subscription') { renderDashboard('subscription'); return; }
      if (action === 'open-support') {
        closePortal();
        if (typeof window.navigateTo === 'function') window.navigateTo('support-center');
        else window.location.href = '?page=support-center';
        return;
      }
      if (action.indexOf('view-') === 0) { renderDashboard(action.slice(5)); return; }
      if (action === 'copy-discount') {
        var code = 'atrak.lms.schol.31173159';
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(code);
          else {
            var temp = document.createElement('textarea'); temp.value = code; document.body.appendChild(temp); temp.select(); document.execCommand('copy'); temp.remove();
          }
          showMessage('کد تخفیف کپی شد. فعال شدن تخفیف پس از تعیین شرایط و اتصال درگاه انجام می‌شود.', 'success');
        } catch (error) { showMessage('کپی خودکار انجام نشد؛ کد را از کادر انتخاب و کپی کنید.', 'error'); }
        return;
      }
    }
    var viewButton = event.target.closest('[data-ext-view]');
    if (viewButton) { renderDashboard(viewButton.dataset.extView); return; }
  }

  async function handleSubmit(event) {
    var authForm = event.target.closest('[data-ext-auth-form]');
    var recoveryForm = event.target.closest('[data-ext-recovery-form]');
    var profileForm = event.target.closest('[data-ext-profile-form], [data-ext-edit-profile]');
    if (recoveryForm) {
      event.preventDefault();
      await handlePasswordRecoverySubmit(recoveryForm);
      return;
    }
    if (authForm) {
      event.preventDefault();
      await handleAuthSubmit(authForm);
      return;
    }
    if (profileForm) {
      event.preventDefault();
      await handleProfileSave(profileForm);
    }
  }

  function handleChange(event) {
    if (event.target && event.target.id === 'atrakExtGrade') {
      var field = document.getElementById('atrakExtField');
      if (field) {
        var selected = Number(event.target.value) <= 9 ? 'عمومی' : (field.value === 'عمومی' ? 'علوم تجربی' : field.value);
        field.innerHTML = trackOptions(Number(event.target.value), selected);
        field.disabled = Number(event.target.value) <= 9;
      }
    }
  }

  function installHomePreviewEntry() {
    var host = document.getElementById('mainAppContent');
    if (!host) return;
    var storeSection = host.querySelector('.atrak-home-store-entry');
    if (!storeSection) return;
    var section = document.getElementById('atrakExternalStudentEntry');
    if (!section) {
      section = document.createElement('section');
      section.id = 'atrakExternalStudentEntry';
      section.className = 'atrak-ext-home-preview';
      section.setAttribute('dir', 'rtl');
      section.setAttribute('aria-labelledby', 'atrakExtHomePreviewTitle');
      section.innerHTML =
        '<div class="atrak-ext-home-preview-copy"><span class="atrak-ext-home-preview-kicker">ATRAK · OPEN LEARNING</span>' +
        '<h2 id="atrakExtHomePreviewTitle">دانش‌آموز آزاد هستی؟</h2>' +
        '<p>پایه و رشتهٔ تحصیلی‌ات را انتخاب کن و پیش‌نمایش فضای آموزشی اترک را ببین.</p></div>' +
        '<button type="button" class="atrak-ext-home-preview-button" aria-haspopup="dialog"><span>انتخاب پایه و رشته</span><b aria-hidden="true">←</b></button>';
      var button = section.querySelector('button');
      button.addEventListener('click', function () { openPortal(button); });
    }
    if (storeSection.nextElementSibling !== section) storeSection.insertAdjacentElement('afterend', section);
  }

  function boot() {
    installHomePreviewEntry();
    var host = document.getElementById('mainAppContent');
    if (!host || !window.MutationObserver) return;
    var observer = new MutationObserver(function () { installHomePreviewEntry(); });
    observer.observe(host, { childList: true, subtree: true });
  }

  window.openExternalStudentPortal = openPortal;
  window.closeExternalStudentPortal = closePortal;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();