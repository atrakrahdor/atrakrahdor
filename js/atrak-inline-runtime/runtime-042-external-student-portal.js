/* ATRAK — External Student Portal v1.0
 * Separate email-based identity, profile onboarding, and a future-ready lifetime plan.
 * School-student national-ID authentication is intentionally untouched.
 */
(function () {
  'use strict';

  var FUNCTION_NAME = 'external-student-portal';
  var STORAGE_KEY = 'atrak-external-student-auth-v1';
  var ROOT_ID = 'atrakExternalStudentPortal';
  var PROFILE_STORAGE_KEY = 'atrak_external_student_preview_profile_v1';
  var LIBRARY_PERSONAL_KEY = 'atrak_subject_library_personal_v1';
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
    lastTrigger: null,
    sharedCourseImages: null,
    sharedCourseImagesPromise: null,
    newsFetchAttempted: false,
    newsFetchPromise: null,
    newsLoading: false,
    newsRefreshTimer: null,
    newsUpdatedAt: 0,
    newsFetchError: '',
    currentSitePage: null,
    sitePageReturnView: 'overview',
    currentNewsItem: null
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }


  // Dashboard-local theme: intentionally independent from the public site's theme.
  var DASHBOARD_THEME_KEY = 'atrak-ext-dashboard-theme-v1';
  var DASHBOARD_READER_RETURN_KEY = 'atrak-ext-student-portal-return-v1';
  function getDashboardTheme() {
    try { return localStorage.getItem(DASHBOARD_THEME_KEY) === 'dark' ? 'dark' : 'white'; }
    catch (error) { return 'white'; }
  }
  function applyDashboardTheme(theme) {
    theme = theme === 'dark' ? 'dark' : 'white';
    var root = document.getElementById(ROOT_ID);
    if (root) root.setAttribute('data-ext-theme', theme);
    // The subject library has its own legacy theme selectors; scope them to its mount
    // so the dashboard theme works without changing the public website theme.
    var learningMount = root && root.querySelector('#atrakExtLearningMount');
    if (learningMount) {
      var learningTheme = theme === 'dark' ? 'dark' : 'light';
      learningMount.setAttribute('data-theme', learningTheme);
      learningMount.style.colorScheme = learningTheme;
    }
    try { localStorage.setItem(DASHBOARD_THEME_KEY, theme); } catch (error) {}
    var button = root && root.querySelector('.atrak-ext-topbar-theme');
    var icon = button && button.querySelector('svg');
    if (icon) {
      icon.innerHTML = theme === 'dark'
        ? '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z"></path>'
        : '<circle cx="12" cy="12" r="4" fill="currentColor"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path>';
    }
    if (button) {
      var label = theme === 'dark' ? 'تم تیره؛ برای تغییر به تم سفید کلیک کنید' : 'تم سفید؛ برای تغییر به تم تیره کلیک کنید';
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    }
    var frame = root && root.querySelector('#atrakExtSiteFrame');
    if (frame) {
      try {
        var doc = frame.contentDocument;
        if (doc && doc.documentElement) {
          var frameTheme = theme === 'dark' ? 'dark' : 'light';
          doc.documentElement.setAttribute('data-theme', frameTheme);
          if (doc.body) doc.body.setAttribute('data-theme', frameTheme);
          doc.documentElement.style.colorScheme = frameTheme;
          var whiteStyle = doc.getElementById('atrakStudentFrameWhiteTheme');
          if (theme === 'white') {
            if (!whiteStyle && doc.head) {
              whiteStyle = doc.createElement('style');
              whiteStyle.id = 'atrakStudentFrameWhiteTheme';
              doc.head.appendChild(whiteStyle);
            }
            if (whiteStyle) whiteStyle.textContent = 'html,body{background:#fff!important;background-image:none!important;}#mainAppContent{background:#fff!important;}';
          } else if (whiteStyle) {
            whiteStyle.remove();
          }
        }
      } catch (error) {}
    }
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
    root.addEventListener('input', handleInput);
    root.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        var dashboard = document.querySelector('#atrakExtMain .atrak-ext-dashboard');
        if (dashboard && dashboard.classList.contains('is-mobile-nav-open')) setMobileNavOpen(false);
        else closePortal();
      }
    });
    return root;
  }

  function openPortal(trigger) {
    if (trigger && typeof trigger.focus === 'function') state.lastTrigger = trigger;
    else if (document.activeElement && document.activeElement !== document.body) state.lastTrigger = document.activeElement;
    var root = getRoot();
    root.classList.add('is-open');
    applyDashboardTheme(getDashboardTheme());
    root.setAttribute('aria-hidden', 'false');
    document.body.classList.add('atrak-ext-portal-open');
    if (state.newsRefreshTimer) window.clearInterval(state.newsRefreshTimer);
    state.newsRefreshTimer = window.setInterval(function () {
      var activeRoot = document.getElementById(ROOT_ID);
      if (activeRoot && activeRoot.classList.contains('is-open') && document.visibilityState !== 'hidden') {
        loadDashboardNews(true);
      }
    }, 180000);
    state.profile = readPreviewProfile();
    state.membership = null;
    state.accessStatus = 'preview';
    state.currentCourse = null;
    if (state.profile && Number(state.profile.grade) >= 7 && Number(state.profile.grade) <= 12) {
      renderDashboard('overview');
      loadSharedCourseImages();
      loadDashboardNews(true);
    } else renderOnboarding();
    var closeButton = root.querySelector('[data-ext-close]');
    if (closeButton) closeButton.focus();
  }

  function closePortal() {
    var root = document.getElementById(ROOT_ID);
    if (!root) return;
    root.classList.remove('is-open');
    root.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('atrak-ext-portal-open');
    if (state.newsRefreshTimer) {
      window.clearInterval(state.newsRefreshTimer);
      state.newsRefreshTimer = null;
    }
    var trigger = state.lastTrigger;
    state.lastTrigger = null;
    if (trigger && document.documentElement.contains(trigger) && typeof trigger.focus === 'function') trigger.focus();
  }

  function restoreStudentPortalAfterReader() {
    var stored = '';
    try {
      stored = sessionStorage.getItem(DASHBOARD_READER_RETURN_KEY) || '';
      if (stored) sessionStorage.removeItem(DASHBOARD_READER_RETURN_KEY);
    } catch (error) { return; }
    if (!stored) return;

    var context = null;
    try { context = JSON.parse(stored); } catch (error) { context = null; }
    if (!context || context.source !== 'student-portal' || !context.lessonId) return;

    var root = document.getElementById(ROOT_ID);
    if (root && root.classList.contains('is-open') &&
        state.currentView === 'library' && state.currentCourse &&
        String(state.currentCourse.id) === String(context.lessonId)) {
      return;
    }

    if (!root || !root.classList.contains('is-open')) openPortal();

    if (context.profile && typeof context.profile === 'object') state.profile = context.profile;
    if (context.membership && typeof context.membership === 'object') state.membership = context.membership;
    if (context.accessStatus) state.accessStatus = context.accessStatus;

    if (state.profile && Number(state.profile.grade) >= 7 && Number(state.profile.grade) <= 12) {
      renderDashboard('overview');
      window.setTimeout(function () {
        var course = getCoursesForProfile().find(function (item) {
          return String(item.id) === String(context.lessonId);
        });
        if (course) {
          openCourseLibrary(course, context.category || '', context.questionGroup || '', context.chapter || '');
        }
      }, 180);
    }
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
    applyDashboardTheme(getDashboardTheme());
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
        '<div class="atrak-ext-message is-info">انتخاب‌ها و پروفایل فقط روی همین مرورگر ذخیره می‌شوند؛ حساب آنلاین، اشتراک یا پرداخت واقعی ایجاد نمی‌شود.</div>' +
        '<form class="atrak-ext-profile-form" data-ext-profile-form>' +
          '<div class="atrak-ext-field-grid">' +
            '<label class="atrak-ext-field"><span>پایهٔ تحصیلی</span><select name="grade" id="atrakExtGrade" required>' +
              [7,8,9,10,11,12].map(function (n) { return '<option value="' + n + '"' + (grade === n ? ' selected' : '') + '>پایهٔ ' + ['هفتم','هشتم','نهم','دهم','یازدهم','دوازدهم'][n-7] + '</option>'; }).join('') +
            '</select></label>' +
            '<label class="atrak-ext-field"><span>رشته / شاخه</span><select name="field_of_study" id="atrakExtField"' + (grade <= 9 ? ' disabled' : '') + ' required>' + trackOptions(grade, field) + '</select></label>' +
          '</div>' +
          '<div class="atrak-ext-message" data-ext-message hidden></div>' +
          '<div class="atrak-ext-profile-note"><b>پیش‌نمایش محلی</b><span>پس از انتخاب پایه و رشته، درس‌ها و منابع منتشرشدهٔ همان مسیر در LMS اصلی نمایش داده می‌شوند.</span></div>' +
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
    overview: 'داشبورد',
    courses: 'درس‌های من',
    resources: 'کتابخانه و منابع',
    progress: 'گزارش پیشرفت',
    announcements: 'اخبار و اطلاعیه‌ها',
    support: 'پشتیبانی و مشاوره',
    subscription: 'اشتراک و خدمات',
    profile: 'تنظیمات',
    library: 'کتابخانهٔ درس',
    'site-page': 'صفحات داخلی اترک',
    'news-detail': 'جزئیات خبر'
  };
  var dashboardNavKeys = ['overview','courses','resources','progress','announcements','support','profile'];
  var embeddedSitePages = [
    { route:'home', title:'صفحهٔ اصلی اترک', icon:'⌂' },
    { route:'services', title:'خدمات اترک', icon:'✦' },
    { route:'maghta', title:'مقاطع تحصیلی', icon:'▤' },
    { route:'maghta-m1', title:'متوسطهٔ اول', icon:'▧' },
    { route:'maghta-m2', title:'متوسطهٔ دوم', icon:'▥' },
    { route:'maghta-kardanesh', title:'شاخهٔ کاردانش', icon:'▣' },
    { route:'virtual-edu', title:'آموزش مجازی', icon:'◫' },
    { route:'online-school', title:'مدرسه آنلاین', icon:'⌂' },
    { route:'honors', title:'افتخارات اترک', icon:'🏆' },
    { route:'store', title:'فروشگاه و خدمات', icon:'▣' },
    { route:'support-center', title:'مرکز ارتباط', icon:'☏' },
    { route:'faq', title:'سؤالات متداول', icon:'?' },
    { route:'contact-us', title:'تماس با ما', icon:'✉' },
    { route:'distance-history', title:'تاریخچه آموزش از راه دور', icon:'◷' },
    { route:'report-problem', title:'گزارش مشکل', icon:'⚑' },
    { route:'news-archive', title:'آرشیو رسمی اخبار', icon:'▤' },
    { route:'school', title:'معرفی مدرسه', icon:'⌂' }
  ];
  function readPreviewProfile() {
    try {
      var value = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || 'null');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    } catch (error) { return null; }
  }

  function savePreviewProfile() {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(state.profile || {}));
      return true;
    } catch (error) { return false; }
  }

  function getCoursesForProfile() {
    var profile = state.profile || {};
    var grade = String(Number(profile.grade || 0));
    var map = window.ATRAK_EXTERNAL_COURSE_MAP || {};
    if (Number(grade) >= 7 && Number(grade) <= 9) {
      return (map.middle && map.middle[grade] || []).slice();
    }
    var trackMap = {
      'ریاضی فیزیک': 'riazi',
      'ریاضی‌فیزیک': 'riazi',
      'علوم تجربی': 'tajrobi',
      'علوم انسانی': 'ensani'
    };
    var track = trackMap[String(profile.field_of_study || '')];
    if (!track) return [];
    return (((map.upper || {})[grade] || {})[track] || []).slice();
  }

  function getLessonResources(course) {
    if (!course || !window.AtrakSubjectLibrary || typeof window.AtrakSubjectLibrary.getResources !== 'function') return [];
    try {
      var rows = window.AtrakSubjectLibrary.getResources(course.id, course.name) || [];
      return rows.filter(function (resource) { return resource && resource.type !== 'audio' && resource.type !== 'worksheet'; });
    } catch (error) { return []; }
  }

  function getAllProfileResources() {
    var all = [];
    getCoursesForProfile().forEach(function (course) {
      getLessonResources(course).forEach(function (resource) {
        all.push({ course: course, resource: resource });
      });
    });
    return all;
  }

  function readLibraryPersonal() {
    try {
      var data = JSON.parse(localStorage.getItem(LIBRARY_PERSONAL_KEY) || 'null');
      if (!data || typeof data !== 'object' || Array.isArray(data)) data = {};
      ['favorites','completed','recent','inProgress'].forEach(function (key) {
        if (!Array.isArray(data[key])) data[key] = [];
      });
      return data;
    } catch (error) {
      return { favorites: [], completed: [], recent: [], inProgress: [], notes: {} };
    }
  }

  function countResourceTypes(resources) {
    var counts = { book:0, note:0, video:0, question:0, link:0 };
    (resources || []).forEach(function (item) {
      if (counts[item.type] !== undefined) counts[item.type] += 1;
    });
    return counts;
  }

  function getCourseById(id) {
    return getCoursesForProfile().find(function (course) { return course.id === id; }) || null;
  }

  function formatResourceType(type) {
    return ({book:'کتاب',note:'جزوه',video:'ویدیو',question:'پرسش',link:'منبع تکمیلی'})[type] || 'منبع';
  }

  function parseSharedImageMap(value) {
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
    try {
      var parsed = JSON.parse(String(value || '{}'));
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function getCourseImageStorageKey(course) {
    var id = String(course && course.id || '');
    var middle = id.match(/^m1-p([789])-lesson([0-9]+)$/);
    if (middle) return 'img-m1-p' + middle[1] + '-' + middle[2];
    // در متوسطهٔ دوم، شناسهٔ کارت LMS همان شناسهٔ درس است.
    return String(course && (course.imageKey || course.id) || '');
  }

  function getCourseCardImage(course) {
    var images = state.sharedCourseImages;
    if (!images) {
      try { images = parseSharedImageMap(localStorage.getItem('atrak_saved_images')); }
      catch (error) { images = {}; }
    }
    var key = getCourseImageStorageKey(course);
    var uploaded = String(images && images[key] || '').trim();
    if (uploaded) {
      try {
        var uploadedUrl = new URL(uploaded, window.location.href);
        var pathname = uploadedUrl.pathname.toLowerCase();
        var isVideo = ['.mp4', '.webm', '.mov', '.m4v', '.ogg'].some(function (ext) { return pathname.endsWith(ext); });
        if ((uploadedUrl.protocol === 'https:' || uploadedUrl.protocol === 'http:') && !isVideo) return uploadedUrl.href;
      } catch (error) {}
    }
    return String(course && course.image || '');
  }

  function loadSharedCourseImages() {
    // ابتدا cache محلی را نمایش می‌دهیم؛ سپس نسخهٔ مشترک Supabase را می‌خوانیم.
    try {
      state.sharedCourseImages = parseSharedImageMap(localStorage.getItem('atrak_saved_images'));
    } catch (error) {
      state.sharedCourseImages = {};
    }
    if (state.sharedCourseImagesPromise) return state.sharedCourseImagesPromise;

    state.sharedCourseImagesPromise = (async function () {
      try {
        var projectUrl = typeof SUPABASE_URL !== 'undefined' ? String(SUPABASE_URL || '').replace(/\/$/, '') : '';
        var publicKey = typeof SUPABASE_ANON_KEY !== 'undefined' ? String(SUPABASE_ANON_KEY || '') : '';
        var rowId = typeof SUPABASE_ROW_ID !== 'undefined' ? String(SUPABASE_ROW_ID || 'main') : 'main';
        if (!projectUrl || !publicKey) return;

        var response = await fetch(projectUrl + '/rest/v1/site_state?id=eq.' + encodeURIComponent(rowId) + '&select=data', {
          method: 'GET',
          headers: { apikey: publicKey },
          cache: 'no-store'
        });
        if (!response.ok) throw new Error('خواندن تصاویر مشترک درس‌ها انجام نشد: ' + response.status);
        var rows = await response.json();
        var data = rows && rows[0] && rows[0].data;
        if (!data || data.images == null) return;

        var raw = typeof data.images === 'string' ? data.images : JSON.stringify(data.images);
        var images = parseSharedImageMap(raw);
        state.sharedCourseImages = images;
        try { localStorage.setItem('atrak_saved_images', JSON.stringify(images)); } catch (error) {}

        var root = document.querySelector('#atrakExtMain .atrak-ext-dashboard');
        if (root && state.currentView === 'courses') renderDashboard('courses');
      } catch (error) {
        console.warn('دریافت تصویرهای مشترک LMS برای داشبورد دانش‌آموز آزاد ناموفق بود:', error);
      } finally {
        state.sharedCourseImagesPromise = null;
      }
    })();
    return state.sharedCourseImagesPromise;
  }

  function renderCourseCards(courses) {
    if (!courses || !courses.length) {
      var field = String((state.profile || {}).field_of_study || '');
      var unavailable = /کاردانش|فنی|معارف/.test(field)
        ? 'برای این شاخه هنوز صفحهٔ درس و منابع قابل‌استفاده‌ای در LMS اصلی منتشر نشده است.'
        : 'فهرست درس‌های این مسیر در دسترس نیست؛ تنظیمات پایه و رشته را بررسی کنید.';
      return '<div class="atrak-ext-empty"><span>▤</span><b>محتوای این مسیر هنوز آماده نیست</b><p>' + escapeHtml(unavailable) + '</p><button type="button" data-ext-action="view-profile">بررسی پروفایل آموزشی</button></div>';
    }
    return '<div class="atrak-ext-course-grid">' + courses.map(function (course, index) {
      var resources = getLessonResources(course);
      var counts = countResourceTypes(resources);
      var types = [
        counts.video ? '<span>ویدیو ' + counts.video + '</span>' : '',
        counts.note ? '<span>جزوه ' + counts.note + '</span>' : '',
        counts.question ? '<span>پرسش ' + counts.question + '</span>' : '',
        counts.book ? '<span>کتاب ' + counts.book + '</span>' : ''
      ].filter(Boolean).join('');
      var level = Number((state.profile || {}).grade) <= 9 ? 'متوسطهٔ اول' : 'متوسطهٔ دوم';
      return '<article class="atrak-ext-course-card" style="--course-card-index:' + Math.min(index, 15) + '">' +
        '<button class="atrak-ext-course-cover" type="button" data-ext-course-open data-ext-course-id="' + escapeHtml(course.id) + '" aria-label="ورود به درس ' + escapeHtml(course.name) + '">' +
          '<span class="atrak-ext-course-cover-grade">' + escapeHtml(level) + '</span>' +
          (getCourseCardImage(course) ? '<img src="' + escapeHtml(getCourseCardImage(course)) + '" alt="تصویر کتاب ' + escapeHtml(course.name) + '" loading="lazy" decoding="async">' : '<span class="atrak-ext-course-cover-fallback" aria-hidden="true">AT</span>') +
          '<span class="atrak-ext-course-cover-open">مشاهدهٔ درس <b>←</b></span>' +
        '</button>' +
        '<div class="atrak-ext-course-card-body">' +
          '<div class="atrak-ext-course-card-meta"><span>' + escapeHtml(course.id.split('-').slice(0,3).join(' · ').toUpperCase()) + '</span><small>' + (resources.length ? String(resources.length) + ' منبع' : 'آمادهٔ یادگیری') + '</small></div>' +
          '<h3>' + escapeHtml(course.name) + '</h3>' +
          '<div class="atrak-ext-course-counts">' + (types || '<span>منبعی ثبت نشده</span>') + '</div>' +
          '<button class="atrak-ext-course-enter" type="button" data-ext-course-open data-ext-course-id="' + escapeHtml(course.id) + '"><span>ورود به کتابخانهٔ درس</span><b>←</b></button>' +
        '</div></article>';
    }).join('') + '</div>';
  }

  function renderResourceResults(query, type) {
    var rows = getAllProfileResources();
    var q = String(query || '').trim().toLowerCase();
    if (type && type !== 'all') rows = rows.filter(function (item) { return item.resource.type === type; });
    if (q) rows = rows.filter(function (item) {
      return [item.resource.title,item.resource.description,item.course.name,item.resource.source,item.resource.format]
        .join(' ').toLowerCase().indexOf(q) !== -1;
    });
    if (!rows.length) {
      return '<div class="atrak-ext-empty"><span>⌕</span><b>منبعی پیدا نشد</b><p>برای این فیلتر، منبع منتشرشده‌ای در کتابخانهٔ درس‌های انتخابی وجود ندارد.</p></div>';
    }
    return '<div class="atrak-ext-resource-grid">' + rows.map(function (item) {
      return '<article class="atrak-ext-resource-card">' +
        '<span class="atrak-ext-resource-type">' + escapeHtml(formatResourceType(item.resource.type)) + '</span>' +
        '<h3>' + escapeHtml(item.resource.title || 'منبع آموزشی') + '</h3>' +
        '<p>' + escapeHtml(item.course.name) + (item.resource.chapter ? ' · درس ' + escapeHtml(item.resource.chapter) : '') + '</p>' +
        '<small>' + escapeHtml(item.resource.source || item.resource.format || 'کتابخانهٔ اترک') + '</small>' +
        '<button type="button" data-ext-resource-open data-ext-course-id="' + escapeHtml(item.course.id) + '" data-ext-resource-type="' + escapeHtml(item.resource.type) + '" data-ext-question-group="' + escapeHtml(item.resource.questionGroup || 'textbook') + '">بازکردن منبع <b>←</b></button></article>';
    }).join('') + '</div>';
  }

  function getProgressSummary() {
    var personal = readLibraryPersonal();
    var courses = getCoursesForProfile();
    var resources = [];
    courses.forEach(function (course) {
      getLessonResources(course).forEach(function (item) {
        resources.push({ id:item.id, lessonId:course.id, courseName:course.name, title:item.title || 'منبع آموزشی' });
      });
    });
    var completed = resources.filter(function (item) { return personal.completed.indexOf(item.id) !== -1; });
    var saved = resources.filter(function (item) { return personal.favorites.indexOf(item.id) !== -1; });
    var percent = resources.length ? Math.round((completed.length / resources.length) * 100) : 0;
    var recent = (personal.recent || []).slice().filter(function (item) {
      return item && courses.some(function (course) { return course.id === item.lessonId; });
    }).slice(0,5);
    return { total:resources.length, completed:completed.length, saved:saved.length, percent:percent, recent:recent, courses:courses };
  }

  function openCourseLibrary(course, category, questionGroup, chapter) {
    if (!course) return;
    state.libraryReturnView = state.currentView === 'resources' ? 'resources' : 'courses';
    state.currentCourse = course;
    state.libraryCategory = category || '';
    state.libraryQuestionGroup = questionGroup || '';
    state.libraryChapter = chapter || '';
    window.__atrakExtStudentPortalReturnContext = {
      profile: state.profile ? {
        full_name: state.profile.full_name || '',
        grade: state.profile.grade || '',
        field_of_study: state.profile.field_of_study || ''
      } : null,
      membership: state.membership ? {
        grade: state.membership.grade || '',
        field_of_study: state.membership.field_of_study || ''
      } : null,
      accessStatus: state.accessStatus || 'preview'
    };
    renderDashboard('library');
  }


  function dashboardNewsItems() {
    var items = window.__atrakNewsCloudItems;
    if (!Array.isArray(items)) {
      try { items = JSON.parse(localStorage.getItem('atrak_school_news_v1') || '[]'); }
      catch (error) { items = []; }
    }
    if (!Array.isArray(items)) return [];
    return items.filter(function (item) { return item && typeof item.title === 'string' && item.title.trim(); }).slice().sort(function (a,b) {
      var at = Date.parse(a.date || '') || 0;
      var bt = Date.parse(b.date || '') || 0;
      return bt - at;
    });
  }
  function dashboardText(value, limit) {
    var text = String(value == null ? '' : value).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
    return limit && text.length > limit ? text.slice(0, limit).trim() + '…' : text;
  }
  function openSitePage(route, title) {
    var page = embeddedSitePages.find(function (item) { return item.route === String(route || ''); });
    if (!page) return false;
    var target = new URL(window.location.pathname, window.location.origin);
    target.searchParams.set('page', page.route);
    target.searchParams.delete('student-frame');
    target.searchParams.delete('student-dashboard');
    target.searchParams.delete('student-view');
    target.searchParams.delete('student-feature');
    window.open(target.toString(), '_blank', 'noopener,noreferrer');
    return true;
  }

  function openDashboardViewTab(view) {
    var allowed = dashboardNavKeys.concat(['subscription']);
    if (allowed.indexOf(String(view || '')) < 0) return false;
    var target = new URL(window.location.pathname, window.location.origin);
    target.searchParams.set('student-dashboard', '1');
    target.searchParams.set('student-view', String(view));
    target.searchParams.delete('student-feature');
    window.open(target.toString(), '_blank', 'noopener,noreferrer');
    return true;
  }

  function openDashboardFeatureTab(feature) {
    var allowed = ['ai','calendar','age','calculator','math-center','lab','route','support','consultation','notifications'];
    if (allowed.indexOf(String(feature || '')) < 0) return false;
    var target = new URL(window.location.pathname, window.location.origin);
    target.searchParams.set('student-feature', String(feature));
    target.searchParams.delete('student-dashboard');
    target.searchParams.delete('student-view');
    target.searchParams.delete('page');
    window.open(target.toString(), '_blank', 'noopener,noreferrer');
    return true;
  }
  function dashboardDate() {
    try { return new Intl.DateTimeFormat('fa-IR', {weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Tehran'}).format(new Date()); } catch(e) { return 'تقویم اترک'; }
  }

  function dashboardMiniCalendar() {
    try {
      var now = new Date();
      var persian = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {year:'numeric',month:'numeric',day:'numeric',timeZone:'Asia/Tehran'});
      var gregorian = new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn', {year:'numeric',month:'numeric',day:'numeric',timeZone:'Asia/Tehran'});
      function parts(formatter, date) {
        var result = {};
        formatter.formatToParts(date).forEach(function (part) { if (part.type !== 'literal') result[part.type] = Number(part.value); });
        return result;
      }
      var todayParts = parts(persian, now);
      var todayGregorian = parts(gregorian, now);
      var first = new Date(Date.UTC(todayGregorian.year, todayGregorian.month - 1, todayGregorian.day - todayParts.day + 1, 12));
      var monthKey = todayParts.year + '-' + todayParts.month;
      var weekdayNames = ['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
      var weekdayShort = ['Sat','Sun','Mon','Tue','Wed','Thu','Fri'];
      var weekday = new Intl.DateTimeFormat('en-US', {weekday:'short',timeZone:'Asia/Tehran'}).format(first);
      var offset = Math.max(0, weekdayShort.indexOf(weekday));
      var count = 0;
      for (var n = 0; n < 32; n++) {
        var candidate = new Date(first.getTime() + n * 86400000);
        var p = parts(persian, candidate);
        if (p.year + '-' + p.month !== monthKey) break;
        count++;
      }
      var nf = new Intl.NumberFormat('fa-IR');
      var cells = '';
      var total = Math.ceil((offset + count) / 7) * 7;
      for (var cell = 0; cell < total; cell++) {
        var day = cell - offset + 1;
        if (day < 1 || day > count) { cells += '<span class="atrak-ext-mini-day is-empty" aria-hidden="true"></span>'; continue; }
        cells += '<span class="atrak-ext-mini-day' + (day === todayParts.day ? ' is-today' : '') + '">' + nf.format(day) + '</span>';
      }
      return '<div class="atrak-ext-mini-calendar"><div class="atrak-ext-mini-calendar-title"><b>' + escapeHtml(new Intl.DateTimeFormat('fa-IR-u-ca-persian', {month:'long',year:'numeric',timeZone:'Asia/Tehran'}).format(now)) + '</b><small>امروز · ' + nf.format(todayParts.day) + '</small></div><div class="atrak-ext-mini-weekdays">' + weekdayNames.map(function (name) { return '<span>' + name + '</span>'; }).join('') + '</div><div class="atrak-ext-mini-days">' + cells + '</div></div>';
    } catch (error) {
      return '<div class="atrak-ext-mini-calendar-fallback">تقویم شمسی اترک در دسترس است. برای مشاهدهٔ تاریخ و مناسبت‌ها، تقویم را باز کن.</div>';
    }
  }

  function dashboardIcon(key) {
    var p = {
      overview:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
      home:'<path d="m3.5 10 8.5-6.5 8.5 6.5M5.5 9v10.5h13V9M9.5 19.5v-6h5v6"/>',
      courses:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21zM4 5.5v15.5M8 7h8M8 11h7"/>',
      resources:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21zM4 5.5v15.5M8 7h8M8 11h6M8 15h8"/>',
      progress:'<path d="M4 20V11M10 20V4M16 20v-7M22 20H2"/>',
      announcements:'<path d="m4 10 13-5v14L4 14zM4 10H2.8A1.8 1.8 0 0 0 1 11.8v.4A1.8 1.8 0 0 0 2.8 14H4l2 6h3l-2-5.2M17 9a4 4 0 0 1 0 6"/>',
      support:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-4.8A2.5 2.5 0 0 1 4 13zM8 8h8M8 11.5h5"/>',
      profile:'<circle cx="12" cy="8" r="3.2"/><path d="M5 20a7 7 0 0 1 14 0"/>',
      'tool-honors':'<path d="m12 3.2 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
      'tool-support':'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-4.8A2.5 2.5 0 0 1 4 13zM8 8h8M8 11.5h5"/>',
      'tool-ai':'<path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
      'tool-calendar':'<rect x="3.5" y="5" width="17" height="16" rx="2.2"/><path d="M7.5 3v4M16.5 3v4M3.5 9.5h17M8 13h2M14 13h2M8 17h2"/>',
      'tool-calculator':'<rect x="4" y="2.8" width="16" height="18.4" rx="2.3"/><path d="M8 7h8M8 11.5h.1M12 11.5h.1M16 11.5h.1M8 16h.1M12 16h.1M16 16h.1"/>',
      'tool-math-center':'<path d="M6 5h12M6 19h12M9 5l6 14M15 5 9 19"/>',
      'view-resources':'<path d="M3.5 5.5A2.5 2.5 0 0 1 6 3h14v16H6a2.5 2.5 0 0 0-2.5 2.5zM3.5 5.5V21M8 7h8M8 11h7"/>',
      'view-courses':'<path d="m2.5 8.5 9.5-5 9.5 5-9.5 5zM6 11v5.5c3.5 2.5 8.5 2.5 12 0V11M21.5 9v6"/>',
      'virtual-edu':'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M10 8.5l5 2.5-5 2.5z"/>',
      maghta:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
      'maghta-m1':'<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21zM8 7h8M8 11h7M8 15h5"/>',
      'maghta-m2':'<path d="m12 2.8 9 4.8-9 4.8-9-4.8zM5 11v5.5c4 3 10 3 14 0V11M21 8v7"/>',
      'maghta-kardanesh':'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h4v4H7zM14 8h3M14 12h3M7 16h10"/>',
      'online-school':'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M10 8.5l5 2.5-5 2.5z"/>',
      services:'<path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/><circle cx="12" cy="12" r="4"/>',
      store:'<path d="M4 8h16l-1 12H5zM8 8V6a4 4 0 0 1 8 0v2"/>',
      faq:'<circle cx="12" cy="12" r="9"/><path d="M9.7 9a2.4 2.4 0 1 1 4.1 1.7c-1.1 1.1-1.8 1.3-1.8 3M12 17.5v.1"/>',
      'support-center':'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-4.8A2.5 2.5 0 0 1 4 13zM8 8h8M8 11.5h5"/>',
      'contact-us':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
      'distance-history':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
      'report-problem':'<path d="M12 3 22 20H2zM12 9v5M12 17v.1"/>',
      'news-archive':'<path d="M5 4h15v16H5zM8 8h9M8 12h9M8 16h5M2.5 7v12.5A1.5 1.5 0 0 0 4 21h14"/>',
      school:'<path d="m3 9 9-5 9 5-9 5zM6 11v5.5c3.5 2.5 8.5 2.5 12 0V11M21 9v6"/>',
      'tool-age':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      'tool-lab':'<path d="M9 3h6M10 3v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3M7.5 16h9"/>',
      'tool-route':'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
      'tool-consultation':'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-4.8A2.5 2.5 0 0 1 4 13zM8 8h8M8 11.5h5"/>',
      'tool-notifications':'<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + (p[key] || '<circle cx="12" cy="12" r="8"/>') + '</svg>';
  }

  function dashboardTool(action, icon, title, caption, cls) {
    var glyph = dashboardIcon(action);
    return '<button type="button" class="atrak-ext-tool-card ' + (cls || '') + '" data-ext-action="' + action + '"><span class="atrak-ext-tool-glyph">' + glyph + '</span><b>' + title + '</b><small>' + caption + '</small></button>';
  }
  function dashboardPageTool(route, icon, title, caption, cls) {
    return '<button type="button" class="atrak-ext-tool-card atrak-ext-page-tool ' + (cls || '') + '" data-ext-site-route="' + route + '"><span class="atrak-ext-tool-glyph">' + dashboardIcon(route) + '</span><b>' + title + '</b><small>' + caption + '</small></button>';
  }
  function dashboardNewsImage(value) {
    var url = String(value || '').trim();
    if (/^https:\/\//i.test(url)) return url;
    if (/^(?:\.\/)?assets\/[A-Za-z0-9._/-]+$/.test(url) && url.split('/').indexOf('..') === -1) return url.replace(/^\.\//,'');
    if (/^\/(?:assets|uploads)\/[A-Za-z0-9._/-]+$/.test(url) && url.indexOf('..') === -1) return url;
    return '';
  }
  function dashboardNewsUpdatedLabel() {
    if (state.newsLoading) return 'در حال دریافت تازه‌ترین خبرها…';
    if (state.newsFetchError) return 'دریافت تازهٔ خبرها ناموفق بود';
    if (!state.newsUpdatedAt) return 'در انتظار دریافت آخرین خبرها';
    try { return 'آخرین دریافت: ' + new Intl.DateTimeFormat('fa-IR',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Tehran'}).format(new Date(state.newsUpdatedAt)); }
    catch (error) { return 'خبرها به‌روز هستند'; }
  }
  function dashboardNews(items) {
    if (!items.length) return '<div class="atrak-ext-news-empty"><b>' + (state.newsFetchError ? 'خبرها بارگذاری نشدند' : 'اطلاعیهٔ منتشرشده‌ای در دسترس نیست') + '</b><small>' + (state.newsFetchError ? 'اتصال را بررسی کن و دوباره به‌روزرسانی را بزن.' : 'پس از انتشار اطلاعیهٔ رسمی، خبر در همین قسمت نمایش داده می‌شود.') + '</small><button type="button" data-ext-action="refresh-news">تلاش دوباره ↻</button></div>';
    return '<div class="atrak-ext-news-list">' + items.slice(0,4).map(function(x,index) {
      var image = dashboardNewsImage(x.image);
      return '<button type="button" class="atrak-ext-news-item" data-ext-news-open="' + escapeHtml(x.id || '') + '"><span class="atrak-ext-news-thumb">' + (image ? '<img src="' + escapeHtml(image) + '" alt="" loading="lazy" decoding="async">' : '<i>AT</i>') + '</span><span class="atrak-ext-news-item-copy"><b>' + (index === 0 ? '<em>تازه‌ترین</em> ' : '') + escapeHtml(dashboardText(x.title,100)) + '</b><p>' + escapeHtml(dashboardText(x.content || '',118)) + '</p><small>' + escapeHtml(dashboardText(x.date || '',35)) + '</small></span><i class="atrak-ext-news-open-arrow">←</i></button>';
    }).join('') + '</div>';
  }
  function dashboardNewsList(items) {
    if (!items.length) return dashboardNews([]);
    return '<div class="atrak-ext-announcement-list">' + items.map(function(x,index) {
      var image = dashboardNewsImage(x.image);
      return '<button type="button" class="atrak-ext-announcement-card" data-ext-news-open="' + escapeHtml(x.id || '') + '"><span class="atrak-ext-announcement-image">' + (image ? '<img src="' + escapeHtml(image) + '" alt="" loading="lazy" decoding="async">' : '<i>ATRAK</i>') + '</span><span class="atrak-ext-announcement-copy"><small>' + (index === 0 ? '<em>تازه‌ترین خبر</em> · ' : '') + escapeHtml(dashboardText(x.date || '',42)) + '</small><b>' + escapeHtml(dashboardText(x.title,130)) + '</b><p>' + escapeHtml(dashboardText(x.content || '',190)) + '</p><strong>ادامهٔ خبر ←</strong></span></button>';
    }).join('') + '</div>';
  }
  function dashboardNewsBody(value) {
    var text = String(value == null ? '' : value)
      .replace(/<br\s*\/?\s*>/gi, '\n')
      .replace(/<\/(?:p|div|li|h[1-6])\s*>/gi, '\n\n')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\r/g, '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    return escapeHtml(text).replace(/\n/g,'<br>');
  }
  function dashboardRecent(progress) {
    if (!progress.recent.length) return '<div class="atrak-ext-dashboard-empty">هنوز فعالیتی ثبت نشده است؛ بعد از مطالعهٔ یک منبع، سابقهٔ آن اینجا نمایش داده می‌شود.</div>';
    return '<div class="atrak-ext-dashboard-recent-list">' + progress.recent.slice(0,3).map(function(x) {
      var course = getCourseById(x.lessonId);
      return '<button type="button" data-ext-course-open data-ext-course-id="' + escapeHtml(x.lessonId) + '"><span class="atrak-ext-recent-dot">✓</span><span><b>' + escapeHtml(x.title || 'منبع آموزشی') + '</b><small>' + escapeHtml(course ? course.name : 'کتابخانهٔ اترک') + '</small></span><i>←</i></button>';
    }).join('') + '</div>';
  }
  function renderDashboardOverview(profile,courses,allResources,progress) {
    var name=String(profile.full_name || 'دانش‌آموز').trim().split(/\s+/)[0] || 'دانش‌آموز';
    var grade=({7:'هفتم',8:'هشتم',9:'نهم',10:'دهم',11:'یازدهم',12:'دوازدهم'})[Number(profile.grade)] || String(profile.grade || '—');
    var track=Number(profile.grade)<=9?'متوسطهٔ اول':String(profile.field_of_study || 'رشته تحصیلی');
    var news=dashboardNewsItems(), video=null;
    for(var i=0;i<allResources.length;i++){if(allResources[i].resource&&allResources[i].resource.type==='video'){video=allResources[i];break;}}
    var featured=video
      ? '<article class="atrak-ext-feature-resource"><div class="atrak-ext-feature-resource-cover">' + (getCourseCardImage(video.course)?'<img src="'+escapeHtml(getCourseCardImage(video.course))+'" alt="" loading="lazy">':'<span>▶</span>') + '<i>ویدئوی آموزشی</i></div><div class="atrak-ext-feature-resource-copy"><span>ادامهٔ یادگیری</span><b>'+escapeHtml(video.resource.title||'ویدئوی آموزشی')+'</b><small>'+escapeHtml(video.course.name)+'</small><button type="button" data-ext-resource-open data-ext-course-id="'+escapeHtml(video.course.id)+'" data-ext-resource-type="video">مشاهدهٔ ویدئو ←</button></div></article>'
      : '<article class="atrak-ext-feature-resource"><div class="atrak-ext-feature-resource-cover"><span>▤</span></div><div class="atrak-ext-feature-resource-copy"><span>کتابخانهٔ درسی</span><b>منابع پایهٔ '+escapeHtml(grade)+'</b><small>کتاب‌ها، جزوه‌ها و ویدئوهای منتشرشده در LMS</small><button type="button" data-ext-action="view-resources">مشاهدهٔ منابع ←</button></div></article>';
    return '<div class="atrak-ext-overview">' +
      '<section class="atrak-ext-reference-hero"><div class="atrak-ext-reference-hero-copy"><span>ATRAK · STUDENT SPACE</span><h1>از آموزش تا گرفتن <em>دیپلم رسمی</em></h1><p>تحت نظارت رسمی آموزش و پرورش</p><i></i></div><div class="atrak-ext-reference-hero-art"><svg viewBox="0 0 270 150" aria-hidden="true"><path d="M24 113h124v21H24z" fill="#d9e7fa"/><path d="M34 89h104v24H34z" fill="#fff"/><path d="M44 70h85v19H44z" fill="#8db7ea"/><path d="M22 64 96 24l80 41-79 32z" fill="#102344" stroke="#e9c56c" stroke-width="2"/><path d="m96 24 1 43M174 65v36" stroke="#f1ca68" stroke-width="2"/><path d="M170 100q8 8 15 0" fill="none" stroke="#f1ca68" stroke-width="3"/><path d="M199 25c15 11 25 29 27 48-15-5-26-16-33-31" fill="#8fb9ef" opacity=".8"/></svg></div></section>' +
      '<section class="atrak-ext-welcome-line"><div><span class="atrak-ext-eyebrow">فضای آموزشی اختصاصی</span><h2>سلام '+escapeHtml(name)+'، خوش آمدی.</h2><p>پایهٔ '+escapeHtml(grade)+' · '+escapeHtml(track)+'</p></div><div class="atrak-ext-welcome-line-badge"><span>✓</span><b>مسیر یادگیری تو آماده است</b></div></section>' +
      '<section class="atrak-ext-tool-section"><div class="atrak-ext-section-heading"><div><span class="atrak-ext-eyebrow">QUICK ACCESS</span><h2>امکانات آموزشی اترک</h2></div><small>دسترسی مستقیم به ابزارها و خدمات سایت</small></div><div class="atrak-ext-tool-grid">' +
      dashboardTool('tool-honors','🏆','افتخارات و مدارک','گواهی‌ها و دستاوردها','tool-gold')+
      dashboardTool('tool-support','▤','پشتیبانی و مشاوره','گفت‌وگو با اترک','tool-blue')+
      dashboardTool('tool-ai','✦','دستیار هوشمند اترک AI','راهنمای یادگیری','tool-violet')+
      dashboardTool('tool-calendar','▦','تقویم و برنامه‌ها','تقویم رسمی ایران','tool-cyan')+
      dashboardTool('tool-calculator','▣','ماشین‌حساب و تبدیل‌ها','محاسبات کاربردی','tool-teal')+
      dashboardTool('tool-math-center','∑','ابزارهای ریاضی','آمار، نمودار و معادلات','tool-sky')+
      dashboardTool('view-resources','▤','کتابخانه و منابع','کتاب، جزوه و ویدئو','tool-gold')+
      dashboardTool('view-courses','▶','درس‌های من','درس‌های پایه و رشته','tool-blue')+
      dashboardPageTool('virtual-edu','◫','آموزش مجازی','راهنمای آموزش آنلاین','tool-violet')+
      dashboardPageTool('maghta','◉','مقاطع تحصیلی','پایه‌ها و مسیرهای آموزشی','tool-cyan')+
      dashboardPageTool('store','▣','فروشگاه و خدمات','اشتراک‌ها و خدمات اترک','tool-teal')+
      dashboardPageTool('faq','?','سؤالات متداول','راهنمای پاسخ‌ها','tool-sky')+
      '</div></section><div class="atrak-ext-reference-grid">' +
      '<section class="atrak-ext-reference-panel atrak-ext-progress-panel"><div class="atrak-ext-panel-heading"><div><span class="atrak-ext-eyebrow">LEARNING PROGRESS</span><h2>پیشرفت تحصیلی</h2></div><button type="button" data-ext-action="view-progress">گزارش کامل ←</button></div><div class="atrak-ext-progress-visual"><div class="atrak-ext-progress-ring" style="--progress-angle:'+(progress.percent*3.6)+'deg"><div><b>'+progress.percent+'٪</b><small>پیشرفت منابع</small></div></div><div class="atrak-ext-progress-facts"><div><span class="fact-green">✓</span><span><b>'+progress.completed+'</b><small>منبع تکمیل‌شده</small></span></div><div><span class="fact-violet">✦</span><span><b>'+progress.saved+'</b><small>منبع نشان‌شده</small></span></div><div><span class="fact-gold">▤</span><span><b>'+courses.length+'</b><small>درس در مسیر آموزشی</small></span></div></div></div><div class="atrak-ext-progress-foot"><span>مجموع منابع قابل پیگیری: '+allResources.length+'</span><b>'+(progress.total?progress.percent+'٪ تکمیل‌شده':'آمادهٔ شروع')+'</b></div></section>' +
      '<section class="atrak-ext-reference-panel atrak-ext-news-panel"><div class="atrak-ext-panel-heading"><div><span class="atrak-ext-eyebrow">ATRAK UPDATES</span><h2>آخرین اطلاعیه‌ها</h2><small class="atrak-ext-news-live-status">'+escapeHtml(dashboardNewsUpdatedLabel())+'</small></div><span><button type="button" data-ext-action="refresh-news" title="دریافت تازه‌ترین خبرها">↻</button><button type="button" data-ext-action="view-announcements">مشاهدهٔ همه ←</button></span></div>'+dashboardNews(news)+'</section>' +
      '<section class="atrak-ext-reference-panel atrak-ext-calendar-panel"><div class="atrak-ext-panel-heading"><div><span class="atrak-ext-eyebrow">OFFICIAL CALENDAR</span><h2>تقویم و رویدادها</h2></div><span class="atrak-ext-calendar-icon">▦</span></div><div class="atrak-ext-calendar-date"><b>'+escapeHtml(dashboardDate())+'</b><small>ساعت رسمی ایران · Asia/Tehran</small></div>'+dashboardMiniCalendar()+'<button type="button" class="atrak-ext-panel-primary" data-ext-action="tool-calendar">بازکردن تقویم اترک ←</button></section></div>' +
      '<div class="atrak-ext-overview-bottom"><section class="atrak-ext-reference-panel atrak-ext-learning-panel"><div class="atrak-ext-panel-heading"><div><span class="atrak-ext-eyebrow">CONTINUE LEARNING</span><h2>پیشنهاد یادگیری</h2></div><button type="button" data-ext-action="view-courses">همهٔ درس‌ها ←</button></div>'+featured+'</section>' +
      '<section class="atrak-ext-reference-panel atrak-ext-activity-panel"><div class="atrak-ext-panel-heading"><div><span class="atrak-ext-eyebrow">RECENT ACTIVITY</span><h2>آخرین فعالیت‌های آموزشی</h2></div><button type="button" data-ext-action="view-progress">جزئیات</button></div>'+dashboardRecent(progress)+'</section></div>' +
      '<section class="atrak-ext-extra-tools"><div class="atrak-ext-section-heading"><div><span class="atrak-ext-eyebrow">MORE TOOLS</span><h2>ابزارهای تکمیلی</h2></div></div><div class="atrak-ext-extra-tools-grid">'+
      dashboardTool('tool-age','◷','محاسبه سن','محاسبه‌گر تاریخ و سن','')+
      dashboardTool('tool-lab','⚗','آزمایشگاه مجازی','تجربهٔ آزمایش‌های تعاملی','')+
      dashboardTool('tool-route','⌖','مسیریابی تا اترک','موقعیت و مسیر مدرسه','')+
      dashboardTool('tool-consultation','☏','مشاورهٔ آموزشی','گفت‌وگوی راهنمایی','')+
      '</div></section>' +
      '<section class="atrak-ext-dashboard-site-pages"><div class="atrak-ext-section-heading"><div><span class="atrak-ext-eyebrow">EXPLORE ATRAK</span><h2>همهٔ بخش‌های اترک</h2></div><small>هر بخش در صفحهٔ اختصاصی خودش باز می‌شود</small></div><div class="atrak-ext-dashboard-site-pages-grid">' +
      embeddedSitePages.map(function(item){return '<button type="button" data-ext-site-route="'+item.route+'" data-ext-site-title="'+escapeHtml(item.title)+'" title="'+escapeHtml(item.title)+'"><span>'+dashboardIcon(item.route)+'</span><b>'+escapeHtml(item.title)+'</b><i>بازکردن در صفحهٔ جدید ↗</i></button>';}).join('') +
      '</div></section></div>';
  }

  function renderView(view) {
    var profile = state.profile || {};
    var fieldText = escapeHtml(profile.field_of_study || '—');
    var active = state.accessStatus === 'active';
    var courses = getCoursesForProfile();
    var allResources = getAllProfileResources();
    var progress = getProgressSummary();
    if (view === 'overview') return renderDashboardOverview(profile,courses,allResources,progress);
    if (view === 'courses') {
      var gradeName = ({7:'هفتم',8:'هشتم',9:'نهم',10:'دهم',11:'یازدهم',12:'دوازدهم'})[Number(profile.grade)] || profile.grade;
      var trackName = Number(profile.grade) <= 9 ? 'متوسطهٔ اول' : fieldText;
      return '<section class="atrak-ext-courses-hero"><div class="atrak-ext-courses-hero-copy"><span class="atrak-ext-eyebrow">ATRAK LEARNING · COURSE LIBRARY</span><h1>درس‌های من</h1><p>کتابخانهٔ درسی پایهٔ '+escapeHtml(gradeName)+' · '+escapeHtml(trackName)+'</p></div><div class="atrak-ext-courses-hero-count"><b>'+courses.length+'</b><span>درس در مسیر آموزشی تو</span></div></section><div class="atrak-ext-course-summary"><span><b>'+courses.length+'</b><small>درس‌های پایه</small></span><span><b>'+allResources.length+'</b><small>منبع منتشرشده</small></span><span><b>'+courses.filter(function(c){return getLessonResources(c).length>0;}).length+'</b><small>درس دارای محتوا</small></span></div><div class="atrak-ext-course-section-head"><div><span class="atrak-ext-eyebrow">YOUR SUBJECTS</span><h2>همهٔ درس‌ها</h2><p>برای ورود به کتابخانه، تصویر یا دکمهٔ هر درس را انتخاب کن.</p></div><span class="atrak-ext-course-section-index">'+escapeHtml(gradeName)+' / '+courses.length+'</span></div>'+renderCourseCards(courses)+'<p class="atrak-ext-local-note">تصاویر جلد و عنوان درس‌ها از LMS اترک دریافت می‌شوند.</p>';
    }
    if (view === 'resources') return '<div class="atrak-ext-view-heading"><span class="atrak-ext-eyebrow">LEARNING LIBRARY</span><h1>کتابخانه و منابع</h1><p>جست‌وجو در کتاب‌های درسی، جزوه‌ها، ویدئوها، پرسش‌های آموزشی و منابع تکمیلی درس‌ها</p></div><div class="atrak-ext-resource-toolbar"><label><span>جست‌وجو</span><input id="atrakExtResourceSearch" type="search" placeholder="نام درس یا منبع را بنویس…"></label><label><span>نوع منبع</span><select id="atrakExtResourceType"><option value="all">همهٔ منابع</option><option value="book">کتاب درسی</option><option value="note">جزوه</option><option value="video">ویدئو</option><option value="question">پرسش‌های آموزشی</option><option value="link">منابع تکمیلی</option></select></label></div><div class="atrak-ext-resource-total"><b>'+allResources.length+'</b> منبع در درس‌های انتخابی</div><div id="atrakExtResourceResults">'+renderResourceResults('','all')+'</div>';
    if (view === 'progress') return '<div class="atrak-ext-view-heading"><span class="atrak-ext-eyebrow">LEARNING ANALYTICS</span><h1>گزارش پیشرفت</h1><p>آمار مطالعه، منابع تکمیل‌شده و فعالیت‌های ثبت‌شده در این دستگاه</p></div><div class="atrak-ext-progress-grid"><article><small>منابع قابل‌شمارش</small><b>'+progress.total+'</b></article><article><small>تکمیل‌شده</small><b>'+progress.completed+'</b></article><article><small>نشان‌شده‌ها</small><b>'+progress.saved+'</b></article></div><section class="atrak-ext-progress-card"><div><b>درصد پیشرفت منابع ثبت‌شده</b><strong>'+progress.percent+'٪</strong></div><i><em style="width:'+progress.percent+'%"></em></i><small>این گزارش از وضعیت مطالعه و نشان‌کردن منابع در کتابخانه ساخته می‌شود.</small></section><section class="atrak-ext-recent-card"><h2>آخرین فعالیت‌ها</h2>'+dashboardRecent(progress)+'</section>';
    if (view === 'announcements') {
      var items=dashboardNewsItems();
      return '<div class="atrak-ext-view-heading"><span class="atrak-ext-eyebrow">ATRAK NEWSROOM</span><h1>اخبار و اطلاعیه‌های اترک</h1><p>آخرین خبرهای منتشرشده از پایگاه رسمی اطلاع‌رسانی اترک؛ خبرها با دریافت تازه از سرور به‌روزرسانی می‌شوند.</p></div>' +
        '<section class="atrak-ext-reference-panel atrak-ext-announcement-page">' +
          '<div class="atrak-ext-announcement-toolbar"><label><span>جست‌وجو در خبرها</span><input id="atrakExtNewsSearch" type="search" placeholder="عنوان یا متن خبر را جست‌وجو کن…"></label>' +
          '<div><small data-ext-news-updated>' + escapeHtml(dashboardNewsUpdatedLabel()) + '</small><button type="button" data-ext-action="refresh-news">دریافت خبرهای تازه <b>↻</b></button></div></div>' +
          '<div class="atrak-ext-news-count"><b>' + items.length + '</b><span>خبر و اطلاعیهٔ منتشرشده</span><i>مرتب‌شده بر اساس جدیدترین تاریخ</i></div>' +
          '<div id="atrakExtNewsResults">' + dashboardNewsList(items) + '</div>' +
        '</section>';
    }
    if (view === 'news-detail') {
      var article=state.currentNewsItem;
      if (!article) return '<div class="atrak-ext-empty"><b>خبر موردنظر در دسترس نیست.</b><button type="button" data-ext-action="back-announcements">بازگشت به اخبار</button></div>';
      var articleImage=dashboardNewsImage(article.image);
      return '<div class="atrak-ext-news-detail-head"><button type="button" data-ext-action="back-announcements">← بازگشت به خبرها</button><span>ATRAK JOURNAL · گزارش رسمی اترک</span></div>' +
        '<article class="atrak-ext-news-detail">' + (articleImage ? '<img class="atrak-ext-news-detail-image" src="' + escapeHtml(articleImage) + '" alt="' + escapeHtml(article.title) + '" decoding="async">' : '') +
        '<div class="atrak-ext-news-detail-meta"><span>اخبار مدرسه اترک</span><i>•</i><time>' + escapeHtml(dashboardText(article.date || '',50)) + '</time></div>' +
        '<h1>' + escapeHtml(article.title) + '</h1><div class="atrak-ext-news-detail-body">' + dashboardNewsBody(article.content || '') + '</div>' +
        '<footer><span>مدرسه آموزش از راه دور و مهارت‌آموزی اترک</span><button type="button" data-ext-action="refresh-news">بررسی آخرین خبرها ↻</button></footer></article>';
    }
    if (view === 'site-page') {
      var currentPage=state.currentSitePage || {route:'virtual-edu',title:'صفحهٔ اترک'};
      return '<div class="atrak-ext-site-embed-head"><div><span class="atrak-ext-eyebrow">ATRAK · INTEGRATED PAGES</span><h1>' + escapeHtml(currentPage.title) + '</h1><p>صفحهٔ اصلی سایت، در همین محیط دانش‌آموزی</p></div><div><button type="button" data-ext-action="site-page-reload">بارگذاری دوباره ↻</button><button type="button" data-ext-action="site-page-back">بازگشت به داشبورد</button></div></div>' +
        '<div class="atrak-ext-site-embed-frame-wrap"><div class="atrak-ext-site-embed-loading" data-ext-site-loading><span></span><b>در حال بارگذاری صفحهٔ اترک…</b><small>محتوای کامل صفحه داخل همین داشبورد باز می‌شود.</small></div><iframe id="atrakExtSiteFrame" title="' + escapeHtml(currentPage.title) + '" loading="eager" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
    }
    if (view === 'support') return '<div class="atrak-ext-view-heading"><span class="atrak-ext-eyebrow">STUDENT SUPPORT</span><h1>پشتیبانی و مشاوره</h1><p>برای راهنمایی آموزشی و پشتیبانی سامانه، مسیر مناسب را انتخاب کن.</p></div><div class="atrak-ext-support-options"><article><span class="atrak-ext-support-option-icon">' + dashboardIcon('tool-support') + '</span><b>پشتیبانی آنلاین</b><p>پرسش دربارهٔ امکانات سایت و مشکلات سامانه</p><button type="button" data-ext-action="tool-support">شروع گفت‌وگو ←</button></article><article><span class="atrak-ext-support-option-icon">' + dashboardIcon('tool-consultation') + '</span><b>مشاورهٔ آموزشی</b><p>ارتباط با بخش مشاورهٔ آموزشی اترک</p><button type="button" data-ext-action="tool-consultation">شروع مشاوره ←</button></article><article><span class="atrak-ext-support-option-icon">' + dashboardIcon('support-center') + '</span><b>مرکز ارتباط با اترک</b><p>پیگیری درخواست و راهنمایی دربارهٔ خدمات مدرسه</p><button type="button" data-ext-action="open-support">ورود به مرکز ارتباط ←</button></article></div>';
    if (view === 'subscription') {
      var statusClass=active?'is-active':'is-pending';
      return '<div class="atrak-ext-view-heading"><span class="atrak-ext-eyebrow">MEMBERSHIP</span><h1>اشتراک و خدمات</h1><p>وضعیت فعلی این پیش‌نمایش و شرایط دسترسی</p></div><article class="atrak-ext-plan-card"><div class="atrak-ext-plan-top"><span class="atrak-ext-plan-tag">ATRAK · STUDENT ACCESS</span><span class="atrak-ext-plan-icon">∞</span></div><h2>پروفایل دانش‌آموز آزاد</h2><p>انتخاب پایه و رشته برای نمایش محتوای متناسب انجام شده است؛ این صفحه به معنای خرید یا فعال‌شدن اشتراک نیست.</p><div class="atrak-ext-plan-facts"><span><small>پایه</small><b>'+escapeHtml(profile.grade||'—')+'</b></span><span><small>رشته / شاخه</small><b>'+fieldText+'</b></span><span><small>وضعیت</small><b>پیش‌نمایش محلی</b></span></div><div class="atrak-ext-payment-placeholder"><div><b>درگاه پرداخت هنوز متصل نشده است</b><small>پرداخت و فعال‌سازی اشتراک تا زمان اتصال و تأیید امن سمت سرور غیرفعال است.</small></div><button type="button" disabled aria-disabled="true">پرداخت غیرفعال</button></div><button type="button" class="atrak-ext-secondary-action" data-ext-action="open-store">مشاهدهٔ خدمات و اشتراک‌های اترک ←</button><div class="atrak-ext-discount"><label for="atrakExtDiscountCode">کد تخفیف اعلام‌شده</label><div><input id="atrakExtDiscountCode" type="text" readonly value="atrak.lms.schol.31173159"><button type="button" data-ext-action="copy-discount">کپی کد</button></div><small>تخفیف تا زمان اعلام شرایط و فعال‌سازی درگاه، اعمال نمی‌شود.</small></div></article><div class="atrak-ext-message '+statusClass+'" data-ext-message hidden></div>';
    }
    if (view === 'profile') return '<div class="atrak-ext-view-heading"><span class="atrak-ext-eyebrow">MY PROFILE</span><h1>تنظیمات دانش‌آموزی</h1><p>مشخصات نمایشی و مسیر تحصیلی‌ات را مدیریت کن.</p></div><div class="atrak-ext-profile-card"><div class="atrak-ext-message is-info">این پروفایل در حافظهٔ همین مرورگر ذخیره می‌شود و هنوز به حساب مدرسه متصل نیست.</div><div class="atrak-ext-message" data-ext-message hidden></div><form data-ext-edit-profile class="atrak-ext-profile-form"><label class="atrak-ext-field"><span>نام و نام خانوادگی (اختیاری)</span><input name="full_name" maxlength="80" value="'+escapeHtml(profile.full_name||'')+'" placeholder="نام نمایشی"></label><div class="atrak-ext-field-grid"><label class="atrak-ext-field"><span>پایهٔ تحصیلی</span><select name="grade" id="atrakExtGrade" required>'+[7,8,9,10,11,12].map(function(n){return '<option value="'+n+'"'+(Number(profile.grade)===n?' selected':'')+'>پایهٔ '+['هفتم','هشتم','نهم','دهم','یازدهم','دوازدهم'][n-7]+'</option>';}).join('')+'</select></label><label class="atrak-ext-field"><span>رشته / شاخه</span><select name="field_of_study" id="atrakExtField"'+(Number(profile.grade)<=9?' disabled':'')+' required>'+trackOptions(profile.grade,profile.field_of_study)+'</select></label></div><label class="atrak-ext-field"><span>نام مدرسه (اختیاری)</span><input name="school_name" maxlength="100" value="'+escapeHtml(profile.school_name||'')+'" placeholder="نام مدرسه"></label><button class="atrak-ext-primary" type="submit"><span>ذخیرهٔ تنظیمات</span><b>←</b></button></form><button type="button" class="atrak-ext-danger-action" data-ext-action="reset-profile">پاک‌کردن پروفایل از این دستگاه</button></div>';
    if (view === 'library') return '<div class="atrak-ext-library-heading"><button type="button" data-ext-action="back-courses">← بازگشت به درس‌ها</button><span>ATRAK · SUBJECT LIBRARY</span></div><div id="atrakExtLearningMount" class="atrak-ext-library-mount"><div class="atrak-ext-empty"><b>در حال بازکردن کتابخانهٔ درس…</b></div></div>';
    return renderDashboardOverview(profile,courses,allResources,progress);
  }


  function setMobileNavOpen(open) {
    var dashboard = document.querySelector('#atrakExtMain .atrak-ext-dashboard');
    var toggle = document.querySelector('#atrakExtMain [data-ext-action="toggle-nav"]');
    if (!dashboard) return;
    dashboard.classList.toggle('is-mobile-nav-open', !!open);
    if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('atrak-ext-mobile-nav-open', !!open);
  }

  function loadDashboardNews(force) {
    if (state.newsFetchPromise && !force) return state.newsFetchPromise;
    if (!force && state.newsUpdatedAt && Date.now() - state.newsUpdatedAt < 60000) return Promise.resolve(true);
    if (typeof window.loadAtrakNewsFromCloud !== 'function') {
      state.newsFetchError = 'loader-unavailable';
      return Promise.resolve(false);
    }
    state.newsFetchAttempted = true;
    state.newsFetchError = '';
    state.newsLoading = true;
    state.newsFetchPromise = Promise.resolve().then(function () {
      return window.loadAtrakNewsFromCloud({ migrateLegacy: false });
    }).then(function (loaded) {
      state.newsUpdatedAt = Date.now();
      state.newsFetchError = loaded ? '' : 'feed-unavailable';
      return loaded;
    }).catch(function (error) {
      state.newsFetchError = 'fetch-failed';
      console.warn('دریافت تازهٔ اطلاعیه‌ها برای داشبورد دانش‌آموز ناموفق بود:', error);
      return false;
    }).finally(function () {
      state.newsFetchPromise = null;
      state.newsLoading = false;
      var root = document.getElementById(ROOT_ID);
      if (root && root.classList.contains('is-open') && ['overview','announcements','news-detail'].indexOf(state.currentView) >= 0) {
        renderDashboard(state.currentView);
      }
    });
    return state.newsFetchPromise;
  }

  function mountEmbeddedSitePage(forceReload) {
    var frame = document.getElementById('atrakExtSiteFrame');
    var page = state.currentSitePage;
    if (!frame || !page) return;
    var route = embeddedSitePages.find(function (item) { return item.route === page.route; });
    if (!route) {
      var failed = document.querySelector('#atrakExtMain [data-ext-site-loading]');
      if (failed) failed.innerHTML = '<b>این صفحه در دسترس نیست.</b>';
      return;
    }
    var pageUrl = new URL(window.location.pathname, window.location.origin);
    pageUrl.searchParams.set('page', route.route);
    pageUrl.searchParams.set('student-frame', '1');
    var target = pageUrl.toString();
    var loading = document.querySelector('#atrakExtMain [data-ext-site-loading]');
    if (loading) loading.hidden = false;
    frame.onload = function () {
      try {
        var doc = frame.contentDocument;
        var child = frame.contentWindow;
        if (!doc || !doc.head || !doc.body) throw new Error('محتوای صفحه بارگذاری نشد.');
        if (!doc.getElementById('atrakStudentFrameStyle')) {
          var style = doc.createElement('style');
          style.id = 'atrakStudentFrameStyle';
          style.textContent =
            'html,body{height:auto!important;min-height:0!important;margin:0!important;padding:0!important;overflow-x:hidden!important;background:#f4f7fc!important;}' +
            '.top-navbar,.atrak-second-navbar,#pageNavigationBar,.main-footer,.copyright-bar,#atrakSeoStaticContent,#studentLmsAccessNotice,.chat-toggle-floating,.consultation-toggle-floating,#atrakMobileToolsDock,.floating-top-button,#floatingTopButton,.atrak-route-trigger,#atrakRouteOpen,#atrakVirtualLabLauncher,#atrakMathCenterLauncher,#atrakEngineeringCalculatorLauncher,#atrakCalendarLauncher,#atrakAgeLauncher,#atrakAiLauncher,[data-atrak-notification-button],#atrakExternalStudentEntry{display:none!important;}' +
            '#mainAppContent{width:100%!important;max-width:none!important;margin:0!important;padding:clamp(12px,2vw,24px)!important;min-height:0!important;height:auto!important;box-sizing:border-box!important;}' +
            'body>.main-wrapper{padding-top:0!important;}';
          doc.head.appendChild(style);
        }
        applyDashboardTheme(getDashboardTheme());
        var resize = function () {
          try {
            var height = Math.max(doc.documentElement.scrollHeight || 0, doc.body.scrollHeight || 0, 620);
            frame.style.height = Math.min(12000, height + 24) + 'px';
          } catch (error) {}
        };
        resize();
        function syncEmbeddedRouteTitle() {
          try {
            var routeKey = new URL(child.location.href).searchParams.get('page') || 'home';
            var routeInfo = embeddedSitePages.find(function (item) { return item.route === routeKey; });
            var title = routeInfo ? routeInfo.title : (routeKey === 'news-detail' ? 'جزئیات خبر' : 'صفحهٔ اترک');
            if (state.currentSitePage) {
              state.currentSitePage.route = routeKey;
              state.currentSitePage.title = title;
            }
            var pageHeading = document.querySelector('#atrakExtMain .atrak-ext-site-embed-head h1');
            var topHeading = document.querySelector('#atrakExtMain .atrak-ext-topbar-current');
            if (pageHeading) pageHeading.textContent = title;
            if (topHeading) topHeading.textContent = title;
            frame.title = title;
          } catch (error) {}
        }
        if (child && child.navigateTo && !child.__atrakStudentRouteWrapped) {
          var originalNavigateTo = child.navigateTo;
          child.navigateTo = function () {
            var result = originalNavigateTo.apply(this, arguments);
            window.setTimeout(syncEmbeddedRouteTitle, 60);
            return result;
          };
          child.__atrakStudentRouteWrapped = true;
        }
        if (child && child.addEventListener) child.addEventListener('popstate', syncEmbeddedRouteTitle);
        syncEmbeddedRouteTitle();
        [180,650,1500].forEach(function (delay) { window.setTimeout(resize, delay); });
        if (child && child.addEventListener) child.addEventListener('resize', resize, {passive:true});
        var contentRoot = doc.getElementById('mainAppContent') || doc.body;
        if (child && child.MutationObserver && contentRoot && !contentRoot.dataset.atrakStudentResizeObserver) {
          contentRoot.dataset.atrakStudentResizeObserver = '1';
          var resizeObserver = new child.MutationObserver(function () { window.setTimeout(resize,80); });
          resizeObserver.observe(contentRoot, {childList:true,subtree:true});
          doc.addEventListener('load', function (loadedEvent) {
            if (loadedEvent.target && loadedEvent.target.tagName === 'IMG') resize();
          }, true);
          if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(resize).catch(function () {});
        }
        if (!doc.documentElement.dataset.atrakStudentLinkHandler) {
          doc.documentElement.dataset.atrakStudentLinkHandler = '1';
          doc.addEventListener('click', function (event) {
            var targetNode = event.target;
            var link = targetNode && targetNode.closest ? targetNode.closest('a[href]') : null;
            var nextUrl = null;
            try {
              if (link) {
                nextUrl = new URL(link.href, child.location.href);
                if (nextUrl.origin !== window.location.origin || !nextUrl.searchParams.has('page')) return;
              } else {
                var routeButton = targetNode && targetNode.closest ? targetNode.closest('[onclick]') : null;
                var inlineRoute = routeButton && String(routeButton.getAttribute('onclick') || '').match(/^\s*(?:return\s+)?navigateTo\s*\(\s*(['"])([a-z0-9-]+)\1\s*\)\s*;?\s*$/i);
                if (!inlineRoute) return;
                nextUrl = new URL(child.location.href);
                nextUrl.searchParams.set('page', inlineRoute[2]);
                nextUrl.searchParams.delete('news');
              }

              var nextRoute = nextUrl.searchParams.get('page');
              var routeInfo = embeddedSitePages.find(function (item) { return item.route === nextRoute; });
              if (!routeInfo && nextRoute !== 'news-detail') return;

              event.preventDefault();
              event.stopPropagation();
              if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();

              nextUrl.searchParams.set('student-frame', '1');
              state.currentSitePage = {
                route: nextRoute,
                title: routeInfo ? routeInfo.title : 'جزئیات خبر'
              };
              frame.dataset.route = nextRoute;

              var loading = document.querySelector('#atrakExtMain [data-ext-site-loading]');
              if (loading) loading.hidden = false;
              var pageHeading = document.querySelector('#atrakExtMain .atrak-ext-site-embed-head h1');
              var topHeading = document.querySelector('#atrakExtMain .atrak-ext-topbar-current');
              if (pageHeading) pageHeading.textContent = state.currentSitePage.title;
              if (topHeading) topHeading.textContent = state.currentSitePage.title;
              frame.title = state.currentSitePage.title;

              // Navigate the embedded document itself. Do not route through the
              // outer page's global navigateTo(), which can replace dashboard state.
              frame.src = nextUrl.toString();
            } catch (error) {
              console.warn('Student embedded route navigation failed:', error);
            }
          }, true);
        }
        if (route.route === 'services' && child && typeof child.navigateTo === 'function') {
          // The services route is a home-page anchor. Apply its special behavior
          // only while this iframe is still on services, never after later routes.
          var loadedRoute = '';
          try { loadedRoute = new URL(child.location.href).searchParams.get('page') || ''; } catch (error) {}
          if (loadedRoute === 'services') {
            window.setTimeout(function () {
              try {
                var latestRoute = new URL(child.location.href).searchParams.get('page') || '';
                if (latestRoute === 'services') { child.navigateTo('services'); resize(); }
              } catch (error) {}
            }, 120);
          }
        }
        if (loading) loading.hidden = true;
        resize();
      } catch (error) {
        if (loading) loading.innerHTML = '<b>نمایش صفحه ممکن نشد.</b><small>صفحه را دوباره بارگذاری کن.</small>';
        console.warn('Student embedded page setup failed:', error);
      }
    };
    frame.onerror = function () {
      if (loading) loading.innerHTML = '<b>بارگذاری صفحه انجام نشد.</b><button type="button" data-ext-action="site-page-reload">تلاش دوباره</button>';
    };
    if (forceReload || frame.dataset.route !== route.route || !frame.getAttribute('src')) {
      frame.dataset.route = route.route;
      frame.src = target;
    }
  }

  function renderDashboard(view) {
    state.currentView = viewLabels[view] ? view : 'overview';
    var main = document.getElementById('atrakExtMain');
    if (!main) return;
    setMobileNavOpen(false);
    var profile = state.profile || {};
    var unreadBadge = document.querySelector('.atrak-notification-badge');
    var unreadCount = unreadBadge && !unreadBadge.hidden ? dashboardText(unreadBadge.textContent || '', 4) : '';
    var activeNav = state.currentView === 'library' ? 'courses' : state.currentView;
    var nav = dashboardNavKeys.map(function (key) {
      return '<button type="button" class="' + (activeNav === key ? 'is-active' : '') + '" data-ext-view="' + key + '">' +
        '<span class="nav-glyph" aria-hidden="true">' + dashboardIcon(key) + '</span><span>' + viewLabels[key] + '</span><i aria-hidden="true">↗</i></button>';
    }).join('');
    var siteNav = embeddedSitePages.map(function (item) {
      var activePage = state.currentView === 'site-page' && state.currentSitePage && state.currentSitePage.route === item.route;
      return '<button type="button" class="' + (activePage ? 'is-active' : '') + '" data-ext-site-route="' + item.route + '" data-ext-site-title="' + escapeHtml(item.title) + '"><span class="atrak-ext-site-nav-icon">' + dashboardIcon(item.route) + '</span><span>' + escapeHtml(item.title) + '</span><i>↗</i></button>';
    }).join('');
    var topbarTitle = state.currentView === 'site-page' && state.currentSitePage ? state.currentSitePage.title : (viewLabels[state.currentView] || 'داشبورد');
    main.innerHTML =
      '<div class="atrak-ext-dashboard" dir="rtl">' +
        '<button type="button" class="atrak-ext-mobile-nav-backdrop" data-ext-action="close-nav" aria-label="بستن منوی داشبورد"></button>' +
        '<aside class="atrak-ext-sidebar" id="atrakExtSidebar" dir="rtl">' +
          '<div class="atrak-ext-side-brand"><img src="assets/images/atrak-school-logo.webp" alt="لوگوی اترک" width="56" height="56" decoding="async"><span><b>اترک</b><small>مدرسه آموزش از راه دور و مهارت‌آموزی</small></span><button type="button" class="atrak-ext-sidebar-close" data-ext-action="close-nav" aria-label="بستن منو">×</button></div>' +
          '<button type="button" class="atrak-ext-side-profile" data-ext-action="view-profile"><span class="atrak-ext-avatar">' + escapeHtml((profile.full_name || 'د').slice(0,1)) + '</span><span class="atrak-ext-side-profile-copy"><b>' + escapeHtml(profile.full_name || 'دانش‌آموز') + '</b><small>پایه ' + escapeHtml(profile.grade || '—') + ' · ' + escapeHtml(profile.field_of_study || 'متوسطه') + '</small><i>کاربر اترک</i></span><span class="atrak-ext-profile-chevron">‹</span></button>' +
          '<div class="atrak-ext-side-caption">فضای آموزشی</div>' +
          '<nav class="atrak-ext-side-nav" aria-label="منوی داشبورد">' + nav + '</nav>' +
          '<div class="atrak-ext-side-caption atrak-ext-side-pages-caption">صفحات و خدمات سایت</div>' +
          '<nav class="atrak-ext-side-pages" aria-label="صفحات داخلی اترک">' + siteNav + '</nav>' +
          '<div class="atrak-ext-side-bottom">' +
            '<button type="button" class="atrak-ext-side-service" data-ext-action="subscription"><span class="atrak-ext-side-service-icon">' + dashboardIcon('services') + '</span><span><b>خدمات و اشتراک اترک</b><small>اطلاعات دسترسی و خدمات آموزشی</small></span><i>‹</i></button>' +
            '<button type="button" class="atrak-ext-side-support" data-ext-action="tool-support">پشتیبانی آنلاین <b>↗</b></button>' +
            '<div class="atrak-ext-side-version">ATRAK · STUDENT SPACE</div>' +
          '</div>' +
        '</aside>' +
        '<section class="atrak-ext-dashboard-content">' +
          '<header class="atrak-ext-dashboard-topbar" id="atrakExtThirdNavbar">' +
            '<button type="button" class="atrak-ext-topbar-account" data-ext-action="view-profile" aria-label="پروفایل دانش‌آموز"><span>' + escapeHtml((profile.full_name || 'د').slice(0,1)) + '</span></button>' +
            '<button type="button" class="atrak-ext-topbar-notifications" data-ext-action="tool-notifications" aria-label="اعلان‌های اترک"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' + (unreadCount && unreadCount !== '0' ? '<b>' + escapeHtml(unreadCount) + '</b>' : '') + '</button>' +
            '<button type="button" class="atrak-ext-topbar-theme" data-ext-action="theme-toggle" aria-label="تغییر پوسته" title="تغییر پوسته"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg></button>' +
            '<button type="button" class="atrak-ext-topbar-date" data-ext-action="tool-calendar"><span>' + escapeHtml(dashboardDate()) + '</span><i>' + dashboardIcon('tool-calendar') + '</i></button>' +
            '<span class="atrak-ext-topbar-spacer"></span><span class="atrak-ext-topbar-current">' + escapeHtml(topbarTitle) + '</span>' +
            '<button type="button" class="atrak-ext-topbar-close" data-ext-close aria-label="بازگشت به سایت">×</button>' +
            '<button type="button" class="atrak-ext-third-menu-toggle" data-ext-action="toggle-nav" aria-controls="atrakExtSidebar" aria-expanded="false" aria-label="بازکردن منوی داشبورد"><span><i></i><i></i><i></i></span></button>' +
          '</header>' +
          '<div class="atrak-ext-view-content">' + renderView(state.currentView) + '</div>' +
        '</section>' +
      '</div>';
    applyDashboardTheme(getDashboardTheme());
    if (state.currentView === 'site-page') {
      mountEmbeddedSitePage(false);
    }
    if (state.currentView === 'library') {
      var mount = document.getElementById('atrakExtLearningMount');
      var course = state.currentCourse;
      if (mount && course) {
        var api = window.AtrakSubjectLibrary;
        if (api && typeof api.openInContainer === 'function') {
          api.openInContainer(course.id, course.name, mount, function () { renderDashboard(state.libraryReturnView || 'courses'); }, function () {
            var libraryApi = window.AtrakSubjectLibrary;
            if (libraryApi && typeof libraryApi.openSection === 'function') libraryApi.openSection('question', '');
          }, { category: state.libraryCategory || '', questionGroup: state.libraryQuestionGroup || '', chapter: state.libraryChapter || '' });
        } else {
          mount.innerHTML = '<div class="atrak-ext-empty"><b>کتابخانه بارگذاری نشد</b><p>فایل‌های کتابخانهٔ آموزشی هنوز آماده نیستند. صفحه را تازه‌سازی کن.</p></div>';
        }
      }
    }
  }

  function launchDashboardFeature(feature) {
    window.setTimeout(function () {
      try {
        if (feature === 'ai') {
          if (typeof window.atrakAiOpen === 'function') window.atrakAiOpen();
          else { var ai = document.getElementById('atrakAiLauncher'); if (ai) ai.click(); }
        } else if (feature === 'calendar') {
          var calendar = document.getElementById('atrakCalendarLauncher'); if (calendar) calendar.click();
        } else if (feature === 'age') {
          if (window.AtrakAgeCalculator && typeof window.AtrakAgeCalculator.open === 'function') window.AtrakAgeCalculator.open();
          else { var age = document.getElementById('atrakAgeLauncher'); if (age) age.click(); }
        } else if (feature === 'calculator') {
          if (window.AtrakMathToolbox && typeof window.AtrakMathToolbox.open === 'function') window.AtrakMathToolbox.open();
          else if (window.AtrakEngineeringCalculator && typeof window.AtrakEngineeringCalculator.open === 'function') window.AtrakEngineeringCalculator.open();
          else { var calculator = document.getElementById('atrakEngineeringCalculatorLauncher'); if (calculator) calculator.click(); }
        } else if (feature === 'math-center') {
          if (window.AtrakMathCenter && typeof window.AtrakMathCenter.open === 'function') window.AtrakMathCenter.open();
          else { var math = document.getElementById('atrakMathCenterLauncher'); if (math) math.click(); }
        } else if (feature === 'lab') {
          if (window.AtrakVirtualLab && typeof window.AtrakVirtualLab.open === 'function') window.AtrakVirtualLab.open();
          else { var lab = document.getElementById('atrakVirtualLabLauncher'); if (lab) lab.click(); }
        } else if (feature === 'route') {
          if (typeof window.atrakOpenRouteFinder === 'function') window.atrakOpenRouteFinder();
          else { var route = document.getElementById('atrakRouteOpen'); if (route) route.click(); }
        } else if (feature === 'honors') {
          openSitePage('honors');
        } else if (feature === 'support') {
          if (typeof window.toggleChatModal === 'function') window.toggleChatModal();
        } else if (feature === 'consultation') {
          if (typeof window.toggleConsultationModal === 'function') window.toggleConsultationModal();
        } else if (feature === 'notifications') {
          if (typeof window.atrakOpenNotifications === 'function') window.atrakOpenNotifications();
          else { var notification = document.querySelector('[data-atrak-notification-button]'); if (notification) notification.click(); }
        }
      } catch (error) {
        console.error('بازکردن امکان داشبورد اترک انجام نشد:', feature, error);
      }
    }, 70);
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
    var schoolName = String(data.get('school_name') || (state.profile && state.profile.school_name) || '').trim().replace(/\s+/g, ' ').slice(0, 100);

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
      full_name: fullName || (state.profile && state.profile.full_name) || '',
      grade: grade,
      field_of_study: field,
      school_name: schoolName || null
    };
    state.membership = null;
    state.accessStatus = 'preview';
    if (!savePreviewProfile()) {
      showMessage('ذخیره‌سازی محلی ممکن نشد؛ فضای ذخیره‌سازی مرورگر را بررسی کن.', 'error');
      return;
    }
    renderDashboard('overview');
  }

  async function handleClick(event) {
    var sitePageButton = event.target.closest('[data-ext-site-route]');
    if (sitePageButton) {
      openSitePage(sitePageButton.getAttribute('data-ext-site-route'), sitePageButton.getAttribute('data-ext-site-title'));
      return;
    }
    var newsButton = event.target.closest('[data-ext-news-open]');
    if (newsButton) {
      var newsId = newsButton.getAttribute('data-ext-news-open');
      state.currentNewsItem = dashboardNewsItems().find(function (item) { return String(item.id) === String(newsId); }) || null;
      if (state.currentNewsItem) renderDashboard('news-detail');
      return;
    }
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
      if (action === 'logout') { renderOnboarding(); return; }
      if (action === 'reset-profile') {
        if (window.confirm('پروفایل آزمایشی و تنظیمات ذخیره‌شده فقط از این مرورگر پاک شود؟')) {
          try { localStorage.removeItem(PROFILE_STORAGE_KEY); } catch (error) {}
          state.profile = null;
          state.currentCourse = null;
          renderOnboarding();
        }
        return;
      }
      if (action === 'back-courses') { renderDashboard(state.libraryReturnView || 'courses'); return; }
      if (action === 'back-announcements') { state.currentNewsItem = null; renderDashboard('announcements'); return; }
      if (action === 'open-site-home') { openSitePage('home','صفحهٔ اصلی اترک'); return; }
      if (action === 'site-page-back') { state.currentSitePage = null; renderDashboard(state.sitePageReturnView || 'overview'); return; }
      if (action === 'site-page-reload') { mountEmbeddedSitePage(true); return; }
      if (action === 'theme-toggle') { applyDashboardTheme(getDashboardTheme() === 'dark' ? 'white' : 'dark'); return; }
      if (action === 'subscription') { openDashboardViewTab('subscription'); return; }
      if (action === 'tool-honors') { openSitePage('honors'); return; }
      if (action === 'refresh-news') { state.newsFetchAttempted = false; loadDashboardNews(true); return; }
      var featureActions = {
        'tool-ai':'ai','tool-calendar':'calendar','tool-age':'age','tool-calculator':'calculator',
        'tool-math-center':'math-center','tool-lab':'lab','tool-route':'route','tool-honors':'honors',
        'tool-support':'support','tool-consultation':'consultation','tool-notifications':'notifications'
      };
      if (featureActions[action]) { openDashboardFeatureTab(featureActions[action]); return; }
      if (action === 'open-news-archive') { openSitePage('news-archive'); return; }
      if (action === 'toggle-nav') {
        var dashboardState = document.querySelector('#atrakExtMain .atrak-ext-dashboard');
        setMobileNavOpen(!(dashboardState && dashboardState.classList.contains('is-mobile-nav-open')));
        return;
      }
      if (action === 'close-nav') { setMobileNavOpen(false); return; }
      if (action === 'open-school-support') { openSitePage('support-center'); return; }
      if (action === 'open-store') { openSitePage('store'); return; }
      if (action === 'open-support') { openSitePage('support-center'); return; }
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
      if (action.indexOf('view-') === 0) { setMobileNavOpen(false); openDashboardViewTab(action.slice(5)); return; }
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
    var resourceButton = event.target.closest('[data-ext-course-open], [data-ext-resource-open]');
    if (resourceButton) {
      var course = getCourseById(resourceButton.getAttribute('data-ext-course-id'));
      if (course) { setMobileNavOpen(false); openCourseLibrary(course, resourceButton.getAttribute('data-ext-resource-type') || '', resourceButton.getAttribute('data-ext-question-group') || ''); }
      return;
    }
    var viewButton = event.target.closest('[data-ext-view]');
    if (viewButton) { setMobileNavOpen(false); openDashboardViewTab(viewButton.dataset.extView); return; }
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

  function handleInput(event) {
    if (!event.target) return;
    if (event.target.id === 'atrakExtNewsSearch') {
      var query = String(event.target.value || '').trim().toLowerCase();
      var newsResults = document.getElementById('atrakExtNewsResults');
      if (newsResults) newsResults.innerHTML = dashboardNewsList(dashboardNewsItems().filter(function (item) {
        return (String(item.title || '') + ' ' + dashboardText(item.content || '', 500)).toLowerCase().indexOf(query) >= 0;
      }));
      return;
    }
    if (event.target.id === 'atrakExtResourceSearch' || event.target.id === 'atrakExtResourceType') {
      var results = document.getElementById('atrakExtResourceResults');
      var search = document.getElementById('atrakExtResourceSearch');
      var type = document.getElementById('atrakExtResourceType');
      if (results) results.innerHTML = renderResourceResults(search ? search.value : '', type ? type.value : 'all');
    }
  }

  function handleChange(event) {
    if (event.target && event.target.id === 'atrakExtResourceType') {
      var results = document.getElementById('atrakExtResourceResults');
      var search = document.getElementById('atrakExtResourceSearch');
      if (results) results.innerHTML = renderResourceResults(search ? search.value : '', event.target.value || 'all');
      return;
    }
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

    var params = new URLSearchParams(window.location.search);
    if (params.get('student-dashboard') === '1') {
      openPortal();
      var requestedView = params.get('student-view') || 'overview';
      if (state.profile && viewLabels[requestedView]) renderDashboard(requestedView);
    }
    var requestedFeature = params.get('student-feature');
    if (requestedFeature) {
      window.setTimeout(function () { launchDashboardFeature(requestedFeature); }, 450);
    }

    var host = document.getElementById('mainAppContent');
    if (!host || !window.MutationObserver) return;
    var observer = new MutationObserver(function () { installHomePreviewEntry(); });
    observer.observe(host, { childList: true, subtree: true });
  }

  window.addEventListener('atrak:news-loaded', function () {
    state.newsUpdatedAt = Date.now();
    state.newsFetchError = '';
    var root = document.getElementById(ROOT_ID);
    if (root && root.classList.contains('is-open') && ['overview','announcements','news-detail'].indexOf(state.currentView) >= 0) {
      if (state.currentNewsItem) {
        var refreshed = dashboardNewsItems().find(function (item) { return String(item.id) === String(state.currentNewsItem.id); });
        if (refreshed) state.currentNewsItem = refreshed;
      }
      renderDashboard(state.currentView);
    }
  });
  window.addEventListener('atrak:news-saved', function () {
    state.newsUpdatedAt = Date.now();
    state.newsFetchError = '';
    var root = document.getElementById(ROOT_ID);
    if (root && root.classList.contains('is-open') && ['overview','announcements','news-detail'].indexOf(state.currentView) >= 0) {
      renderDashboard(state.currentView);
    }
  });

  window.addEventListener('pageshow', restoreStudentPortalAfterReader);

  window.openExternalStudentPortal = openPortal;
  window.closeExternalStudentPortal = closePortal;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();