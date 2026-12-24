/* ATRAK AI assistant — public guest access plus enhanced approved-student access.
 * The model key stays server-side; anonymous visitors get a smaller daily quota.
 */
(function () {
  'use strict';

  var FUNCTION_NAME = 'atrak-ai-assistant';
  var MODES = {
    tutor: { label: 'معلم خصوصی', hint: 'آموزش تطبیقی و مرحله‌به‌مرحله' },
    quiz: { label: 'آزمون‌ساز', hint: 'پرسش تعاملی، تصحیح و بازخورد' },
    summary: { label: 'خلاصه‌ساز', hint: 'خلاصه درس، نکته و فلش‌کارت' },
    planner: { label: 'برنامه‌ریز درسی', hint: 'برنامه مطالعه واقع‌بینانه و قابل پیگیری' },
    navigator: { label: 'راهنمای سایت', hint: 'پیدا کردن بخش‌ها و امکانات اترک' },
    general: { label: 'دستیار عمومی', hint: 'برای پرسش‌ها و گفت‌وگوهای عمومی' }
  };
  var state = {
    mode: 'tutor',
    engine: 'instant',
    messages: [],
    isOpen: false,
    busy: false,
    verified: false,
    lastVerification: 0,
    lastQuota: null,
    studentFirstName: ''
  };
  try {
    var savedEngine = localStorage.getItem('atrak_ai_engine');
    state.engine = savedEngine === 'cloud' ? 'cloud' : 'instant';
    if (savedEngine === 'advanced') localStorage.setItem('atrak_ai_engine', 'instant');
  } catch (e) { state.engine = 'instant'; }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function getGuestClientId() {
    var storageKey = 'atrak-ai-guest-id-v1';
    try {
      var existing = localStorage.getItem(storageKey) || '';
      if (/^[a-zA-Z0-9-]{16,80}$/.test(existing)) return existing;
      var generated = (window.crypto && typeof window.crypto.randomUUID === 'function')
        ? window.crypto.randomUUID()
        : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            var r = Math.random() * 16 | 0;
            return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
          });
      localStorage.setItem(storageKey, generated);
      return generated;
    } catch (e) {
      return 'guest-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 14);
    }
  }

  function getPageContext() {
    var key = 'home';
    var title = 'صفحه اصلی';
    try { if (typeof window.getAtrakCurrentViewKey === 'function') key = String(window.getAtrakCurrentViewKey() || 'home'); } catch (e) {}
    var heading = document.querySelector('#mainAppContent h1, #mainAppContent h2, #mainAppContent .card-title');
    if (heading && heading.textContent.trim()) title = heading.textContent.replace(/\s+/g, ' ').trim().slice(0, 100);
    var crumb = document.getElementById('breadcrumbTrail');
    var breadcrumb = crumb ? (crumb.innerText || crumb.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 220) : '';
    var lesson = '';
    try { lesson = String(window.currentLessonName || window.currentLessonId || ''); } catch (e) {}
    return { key: key, title: title, breadcrumb: breadcrumb, lesson: lesson.slice(0, 100) };
  }

  function hasStudentSnapshot() {
    try {
      return typeof window.isStudentLoggedIn === 'function' && window.isStudentLoggedIn() === true;
    } catch (e) { return false; }
  }

  async function verifyStudentForWidget(force) {
    var now = Date.now();
    if (!force && state.verified && now - state.lastVerification < 45000 && hasStudentSnapshot()) return true;
    if (!hasStudentSnapshot()) {
      state.verified = false;
      state.studentFirstName = '';
      updateVisibility();
      refreshWelcomeGreeting();
      return false;
    }
    try {
      if (typeof window.getStudentAuthClient !== 'function') throw new Error('auth client unavailable');
      var client = window.getStudentAuthClient();
      var result = await client.auth.getUser();
      var user = result && result.data && result.data.user;
      if (result.error || !user) throw new Error('session not valid');
      var profile = typeof window.getStudentSession === 'function' ? window.getStudentSession() : null;
      if (!profile || String(profile.userId) !== String(user.id)) throw new Error('profile mismatch');

      // restoreStudentAuthSession() refreshes this display snapshot only after
      // student-national-id-auth confirms an approved profile. The Auth user id
      // is checked above before using the profile name for the greeting.
      var metadata = user.user_metadata && typeof user.user_metadata === 'object' ? user.user_metadata : {};
      var fullName = String(profile.fullName || metadata.full_name || metadata.name || '').trim();
      state.studentFirstName = fullName.replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().split(/\s+/)[0].slice(0, 40);
      state.verified = true;
      state.lastVerification = now;
      updateVisibility();
      refreshWelcomeGreeting();
      return true;
    } catch (error) {
      state.verified = false;
      state.studentFirstName = '';
      updateVisibility();
      refreshWelcomeGreeting();
      return false;
    }
  }

  function ensureWidget() {
    if (document.getElementById('atrakAiRoot')) return;
    var root = document.createElement('div');
    root.id = 'atrakAiRoot';
    root.innerHTML = `
      <button id="atrakAiLauncher" class="atrak-ai-launcher" type="button" aria-label="باز کردن هوش مصنوعی آموزش از راه دور اترک" aria-expanded="false">
        <span class="atrak-ai-launcher-icon" aria-hidden="true">AI</span><span class="atrak-ai-launcher-label">AI اترک</span>
      </button>
      <section id="atrakAiPanel" class="atrak-ai-panel" role="dialog" aria-modal="false" aria-labelledby="atrakAiTitle" aria-hidden="true">
        <header class="atrak-ai-header">
          <div class="atrak-ai-brand">
            <span class="atrak-ai-mark" aria-hidden="true">AI</span>
            <div><h2 id="atrakAiTitle">هوش مصنوعی آموزش از راه دور اترک</h2><p><span class="atrak-ai-live-dot" aria-hidden="true"></span> همراه یادگیری و راهنمای سامانه</p></div>
          </div>
          <div class="atrak-ai-header-actions">
            <button type="button" id="atrakAiClear" title="گفت‌وگوی تازه" aria-label="گفت‌وگوی تازه">↻</button>
            <button type="button" id="atrakAiTheme" title="فعال‌کردن حالت تاریک" aria-label="فعال‌کردن حالت تاریک" aria-pressed="false">☾</button>
            <button type="button" id="atrakAiClose" title="بستن" aria-label="بستن دستیار">×</button>
          </div>
        </header>
        <nav class="atrak-ai-modes" aria-label="نوع دستیار">
          <button type="button" data-ai-mode="tutor" class="is-active" aria-pressed="true">معلم خصوصی</button>
          <button type="button" data-ai-mode="quiz" aria-pressed="false">آزمون‌ساز</button>
          <button type="button" data-ai-mode="summary" aria-pressed="false">خلاصه‌ساز</button>
          <button type="button" data-ai-mode="planner" aria-pressed="false">برنامه‌ریز درسی</button>
          <button type="button" data-ai-mode="navigator" aria-pressed="false">راهنمای سایت</button>
          <button type="button" data-ai-mode="general" aria-pressed="false">دستیار عمومی</button>
        </nav>
        <div class="atrak-ai-privacy"><span id="atrakAiPrivacyText">در حالت فوری از دانش‌نامه داخلی استفاده می‌شود؛ در حالت آنلاین، متن گفت‌وگو برای سرویس ابری ارسال می‌شود. اطلاعات حساس را ننویسید.</span></div>
        <div class="atrak-ai-engine-switch" role="group" aria-label="انتخاب موتور هوش مصنوعی">
          <button type="button" data-ai-engine="instant" class="is-active" aria-pressed="true">
            <span class="atrak-ai-engine-icon" aria-hidden="true">↯</span>
            <span class="atrak-ai-engine-copy"><strong>دستیار فوری</strong><small>بدون دانلود مدل · دانش‌نامه و جست‌وجوی سایت</small></span>
            <span class="atrak-ai-engine-state" aria-hidden="true">●</span>
          </button>
          <button type="button" data-ai-engine="cloud" aria-pressed="false">
            <span class="atrak-ai-engine-icon" aria-hidden="true">☁</span>
            <span class="atrak-ai-engine-copy"><strong>مدل آنلاین</strong><small>کیفیت مدل ابری · وابسته به اینترنت و اعتبار فعال</small></span>
            <span class="atrak-ai-engine-state" aria-hidden="true">●</span>
          </button>
        </div>
        <div id="atrakAiMessages" class="atrak-ai-messages" aria-live="polite" aria-relevant="additions text">
          ${welcomeMarkup(false)}
        </div>
        <div class="atrak-ai-composer-wrap">
          <div class="atrak-ai-composer">
            <textarea id="atrakAiInput" rows="1" maxlength="2500" placeholder="پیامت را بنویس…" aria-label="پیام به دستیار هوشمند"></textarea>
            <button id="atrakAiSend" type="button" aria-label="ارسال پیام"><span aria-hidden="true">➤</span></button>
          </div>
          <div class="atrak-ai-composer-foot"><span id="atrakAiStatus">پاسخ‌گویی برای همه بازدیدکنندگان</span><span>حداکثر ۲۵۰۰ نویسه</span></div>
        </div>
      </section>`;
    document.body.appendChild(root);

    initChatTheme(root);
    bindQuickPrompts(root);
    document.getElementById('atrakAiLauncher').addEventListener('click', togglePanel);
    document.getElementById('atrakAiTheme').addEventListener('click', toggleChatTheme);
    document.getElementById('atrakAiClose').addEventListener('click', closePanel);
    document.getElementById('atrakAiClear').addEventListener('click', clearConversation);
    document.getElementById('atrakAiSend').addEventListener('click', sendMessage);
    document.getElementById('atrakAiInput').addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); }
    });
    document.getElementById('atrakAiInput').addEventListener('input', autoGrowInput);
    root.querySelectorAll('[data-ai-mode]').forEach(function (button) {
      button.addEventListener('click', function () { setMode(button.dataset.aiMode); });
    });
    root.querySelectorAll('[data-ai-engine]').forEach(function (button) {
      button.addEventListener('click', function () { setEngine(button.dataset.aiEngine); });
    });
    updateEngineUI();
  }

  function applyChatTheme(theme) {
    var root = document.getElementById('atrakAiRoot');
    if (!root) return;
    var dark = theme === 'dark';
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    var button = document.getElementById('atrakAiTheme');
    if (button) {
      button.textContent = dark ? '☀' : '☾';
      button.title = dark ? 'فعال‌کردن حالت روشن' : 'فعال‌کردن حالت تاریک';
      button.setAttribute('aria-label', button.title);
      button.setAttribute('aria-pressed', dark ? 'true' : 'false');
    }
    try { localStorage.setItem('atrak_ai_chat_theme', dark ? 'dark' : 'light'); } catch (e) {}
  }

  function initChatTheme(root) {
    var theme = 'light';
    try { theme = localStorage.getItem('atrak_ai_chat_theme') === 'dark' ? 'dark' : 'light'; } catch (e) {}
    root.setAttribute('data-theme', theme);
    var button = root.querySelector('#atrakAiTheme');
    if (button) {
      var dark = theme === 'dark';
      button.textContent = dark ? '☀' : '☾';
      button.title = dark ? 'فعال‌کردن حالت روشن' : 'فعال‌کردن حالت تاریک';
      button.setAttribute('aria-label', button.title);
      button.setAttribute('aria-pressed', dark ? 'true' : 'false');
    }
  }

  function toggleChatTheme() {
    var root = document.getElementById('atrakAiRoot');
    if (!root) return;
    applyChatTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  }

  function updateVisibility() {
    var root = document.getElementById('atrakAiRoot');
    if (!root) return;
    // The assistant is public. Approved students receive enhanced quota and private route guidance server-side.
    root.hidden = false;
  }

  function togglePanel() {
    if (state.isOpen) { closePanel(); return; }
    state.isOpen = true;
    var panel = document.getElementById('atrakAiPanel');
    var launcher = document.getElementById('atrakAiLauncher');
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    launcher.setAttribute('aria-expanded', 'true');
    setTimeout(function () { var input = document.getElementById('atrakAiInput'); if (input) input.focus(); }, 80);
  }

  function closePanel() {
    state.isOpen = false;
    var panel = document.getElementById('atrakAiPanel');
    var launcher = document.getElementById('atrakAiLauncher');
    if (panel) { panel.classList.remove('is-open'); panel.setAttribute('aria-hidden', 'true'); }
    if (launcher) launcher.setAttribute('aria-expanded', 'false');
  }

  function clearConversation() {
    if (state.busy) return;
    state.messages = [];
    state.lastQuota = null;
    var box = document.getElementById('atrakAiMessages');
    box.innerHTML = welcomeMarkup(true);
    bindQuickPrompts(box);
    setStatus('گفت‌وگوی تازه');
  }

  function setMode(mode) {
    if (!Object.prototype.hasOwnProperty.call(MODES, mode)) return;
    state.mode = mode;
    document.querySelectorAll('#atrakAiRoot [data-ai-mode]').forEach(function (button) {
      button.classList.toggle('is-active', button.dataset.aiMode === mode);
      button.setAttribute('aria-pressed', button.dataset.aiMode === mode ? 'true' : 'false');
    });
    setStatus(MODES[mode].hint);
    if (!state.messages.length) {
      var box = document.getElementById('atrakAiMessages');
      if (box) {
        box.innerHTML = welcomeMarkup(false);
        bindQuickPrompts(box);
      }
    }
  }

  function isLocalEngine() {
    return state.engine === 'instant';
  }

  function setEngine(engine) {
    if (state.busy || !['instant', 'cloud'].includes(engine)) return;
    state.engine = engine;
    try { localStorage.setItem('atrak_ai_engine', engine); } catch (e) {}
    updateEngineUI();
    if (engine === 'instant') setStatus('دستیار فوری انتخاب شد؛ دانش‌نامهٔ فارسی و جست‌وجوی محتوای سایت، بدون دانلود مدل.');
    else setStatus('حالت آنلاین؛ پاسخ‌گویی به اینترنت و اعتبار فعال سرویس ابری وابسته است.');
  }

  function updateEngineUI() {
    var root = document.getElementById('atrakAiRoot');
    if (!root) return;
    root.querySelectorAll('[data-ai-engine]').forEach(function (button) {
      var active = button.dataset.aiEngine === state.engine;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    var privacy = document.getElementById('atrakAiPrivacyText');
    if (privacy) privacy.textContent = state.engine === 'instant'
      ? 'دستیار فوری اترک بدون دانلود مدل اجرا می‌شود. از دانش‌نامهٔ فارسی آفلاین، جست‌وجوی متن صفحه‌های عمومی سایت، پاسخ به پرسش‌های رایج درسی و عمومی، محاسبه، خلاصه‌سازی و ساخت تمرین استفاده می‌کند. پاسخ‌هایش بر پایهٔ محتوای داخلی است و مانند یک مدل زبانی مولد، دانش نامحدود ندارد.'
      : 'حالت آنلاین: متن گفت‌وگو و زمینهٔ صفحه برای تولید پاسخ به سرویس ابری ارسال می‌شود. کد ملی، رمز عبور یا اطلاعات حساس را در پیام‌ها ننویسید.';
  }

  function inferLocalNavigation(message) {
    if (window.AtrakQuickAI && typeof window.AtrakQuickAI.inferAction === 'function') {
      return window.AtrakQuickAI.inferAction(message, state.mode);
    }
    return null;
  }


  function setStatus(message) {
    var status = document.getElementById('atrakAiStatus');
    if (status) status.textContent = message || '';
  }

  function refreshWelcomeGreeting() {
    var box = document.getElementById('atrakAiMessages');
    // Do not replace an active conversation when the auth state changes.
    if (!box || state.messages.length) return;
    box.innerHTML = welcomeMarkup(false);
    bindQuickPrompts(box);
  }

  function autoGrowInput() {
    var input = document.getElementById('atrakAiInput');
    if (!input) return;
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 110) + 'px';
  }

  function welcomeMarkup(isFresh) {
    var promptSets = {
      tutor: [
        ['یک مبحث درسی را با مثال ساده و مرحله‌به‌مرحله آموزش بده.', 'آموزش یک مبحث'],
        ['از من یک سؤال کوتاه بپرس تا مطمئن شوی مفهوم را یاد گرفته‌ام.', 'سنجش یادگیری'],
        ['این تمرین را راهنمایی‌ام کن؛ اول فقط سرنخ بده، نه جواب نهایی.', 'راهنمای حل تمرین']
      ],
      quiz: [
        ['از درس و پایه‌ای که می‌گویم یک آزمون تعاملی بساز و سؤال‌ها را یکی‌یکی بپرس.', 'آزمون تعاملی'],
        ['از من پنج سؤال چهارگزینه‌ای سطح متوسط بپرس و پاسخ‌هایم را بررسی کن.', 'پنج سؤال تمرینی'],
        ['از مبحثی که می‌گویم آزمون کوتاه همراه با توضیح پاسخ‌ها طراحی کن.', 'آزمون مبحثی']
      ],
      summary: [
        ['این مبحث را به شکل خلاصه امتحانی، نکات کلیدی و واژه‌های مهم جمع‌بندی کن.', 'خلاصه امتحانی'],
        ['از این درس فلش‌کارت پرسش و پاسخ برای مرور بساز.', 'ساخت فلش‌کارت'],
        ['مهم‌ترین اشتباهات رایج و نکاتی را که باید به خاطر بسپارم بگو.', 'نکات مهم']
      ],
      planner: [
        ['با توجه به پایه، درس‌ها و زمان آزادم یک برنامه هفتگی واقع‌بینانه طراحی کن.', 'برنامه هفتگی'],
        ['برای امتحانم برنامه مرور و تمرین مرحله‌ای تنظیم کن.', 'آمادگی امتحان'],
        ['کمکم کن کارهای درسی‌ام را اولویت‌بندی کنم.', 'اولویت‌بندی درس‌ها']
      ],
      navigator: [
        ['برای پیدا کردن منابع آموزشی و درس‌های موردنیازم راهنمایی‌ام کن.', 'پیدا کردن منابع'],
        ['چطور از امکانات سامانه اترک استفاده کنم؟', 'راهنمای سامانه'],
        ['مسیر ثبت‌نام و دریافت مشاوره را نشانم بده.', 'راهنمای ثبت‌نام']
      ],
      general: [
        ['یک مفهوم علمی را ساده و با مثال برایم توضیح بده.', 'توضیح یک مفهوم'],
        ['متنی را که می‌فرستم خلاصه و مرتب کن.', 'خلاصه‌کردن متن'],
        ['برای یک موضوع آموزشی ایده و پیشنهاد بده.', 'ایده‌پردازی']
      ]
    };
    var prompts = promptSets[state.mode] || promptSets.tutor;
    var intro = {
      tutor: 'پرسش‌های رایج درسی و علمی را پاسخ می‌دهم، مفهوم‌ها را با مثال توضیح می‌دهم و در متن و بخش‌های سایت اترک جست‌وجو می‌کنم.',
      quiz: 'آزمون تعاملی بساز، سؤال‌ها را یکی‌یکی پاسخ بده و بازخورد آموزشی بگیر.',
      summary: 'درس‌ها را به خلاصه امتحانی، نکات کلیدی و فلش‌کارت‌های مرور تبدیل کن.',
      planner: 'با توجه به زمان آزاد و هدف درسی، برنامه‌ای قابل اجرا و منعطف طراحی کن.',
      navigator: 'برای پیدا کردن بخش‌ها و استفاده از امکانات عمومی سامانه اترک راهنمایی بگیر.',
      general: 'برای پرسش‌های عمومی و درسی، جست‌وجوی محتوای اترک و توضیح مفاهیم رایج از دانش‌نامهٔ داخلی استفاده کن.'
    };
    var greeting = state.studentFirstName
      ? 'سلام ' + esc(state.studentFirstName) + ' عزیز! به هوش مصنوعی آموزش از راه دور اترک خوش آمدی.'
      : 'سلام! به هوش مصنوعی آموزش از راه دور اترک خوش آمدی.';
    return '<div class="atrak-ai-welcome">' +
      '<span class="atrak-ai-welcome-kicker">' + (isFresh ? 'گفت‌وگوی تازه' : MODES[state.mode].label) + '</span>' +
      '<strong>' + (isFresh ? 'از کجا شروع کنیم؟' : greeting) + '</strong>' +
      '<span>' + (isFresh ? 'یکی از پیشنهادها را انتخاب کن یا پرسشت را بنویس.' : intro[state.mode]) + '</span>' +
      '<div class="atrak-ai-suggestions" aria-label="پیشنهادهای شروع گفت‌وگو">' +
        prompts.map(function (item) { return '<button type="button" data-ai-prompt="' + esc(item[0]) + '">' + esc(item[1]) + '</button>'; }).join('') +
      '</div>' +
    '</div>';
  }

  function bindQuickPrompts(scope) {
    if (!scope) return;
    scope.querySelectorAll('[data-ai-prompt]').forEach(function (button) {
      button.addEventListener('click', function () {
        var input = document.getElementById('atrakAiInput');
        if (!input) return;
        input.value = button.getAttribute('data-ai-prompt') || '';
        autoGrowInput();
        input.focus();
      });
    });
  }

  function messageTime() {
    try {
      return new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit' }).format(new Date());
    } catch (e) {
      return new Date().toLocaleTimeString().slice(0, 5);
    }
  }

  function copyMessage(text, button) {
    var successful = false;
    function finish(ok) {
      if (!button) return;
      button.classList.toggle('is-copied', ok);
      button.textContent = ok ? 'کپی شد' : 'کپی ناموفق';
      window.setTimeout(function () {
        if (!button.isConnected) return;
        button.classList.remove('is-copied');
        button.textContent = 'کپی پاسخ';
      }, 1600);
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () { finish(true); }).catch(function () { finish(false); });
      return;
    }
    try {
      var field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      successful = document.execCommand('copy');
      field.remove();
    } catch (e) { successful = false; }
    finish(successful);
  }

  function addMessageFooter(article, role, text) {
    var footer = document.createElement('div');
    footer.className = 'atrak-ai-message-footer';
    if (role !== 'user') {
      var actions = document.createElement('div');
      actions.className = 'atrak-ai-message-actions';
      var copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'atrak-ai-action';
      copy.textContent = 'کپی پاسخ';
      copy.setAttribute('aria-label', 'کپی متن پاسخ');
      copy.addEventListener('click', function () { copyMessage(text, copy); });
      actions.appendChild(copy);
      [
        { value: 'up', label: 'مفید بود', icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v11"/><path d="M14 5.5 13 10h5.7a2 2 0 0 1 1.9 2.5l-1.5 6a2 2 0 0 1-1.9 1.5H7V10l3.5-.5 2-4a1.6 1.6 0 0 1 3 0Z"/><path d="M4 10h3v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z"/></svg>' },
        { value: 'down', label: 'نیاز به بهبود', icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14V3"/><path d="M14 18.5 13 14h5.7a2 2 0 0 0 1.9-2.5l-1.5-6A2 2 0 0 0 17.2 4H7v10l3.5.5 2 4a1.6 1.6 0 0 0 3 0Z"/><path d="M4 14h3V3H4a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1Z"/></svg>' }
      ].forEach(function (item) {
        var feedback = document.createElement('button');
        feedback.type = 'button';
        feedback.className = 'atrak-ai-action atrak-ai-feedback';
        feedback.innerHTML = item.icon;
        feedback.classList.add(item.value === 'up' ? 'is-thumbs-up' : 'is-thumbs-down');
        feedback.title = item.label;
        feedback.setAttribute('aria-label', item.label);
        feedback.setAttribute('aria-pressed', 'false');
        feedback.addEventListener('click', function () {
          var wasSelected = feedback.classList.contains('is-selected');
          actions.querySelectorAll('.atrak-ai-feedback').forEach(function (other) {
            other.classList.remove('is-selected');
            other.setAttribute('aria-pressed', 'false');
          });
          if (!wasSelected) {
            feedback.classList.add('is-selected');
            feedback.setAttribute('aria-pressed', 'true');
          }
        });
        actions.appendChild(feedback);
      });
      footer.appendChild(actions);
    }
    var time = document.createElement('time');
    time.textContent = messageTime();
    footer.appendChild(time);
    article.appendChild(footer);
  }

  function appendMessage(role, text, navigation, quota) {
    var box = document.getElementById('atrakAiMessages');
    if (!box) return;
    var welcome = box.querySelector('.atrak-ai-welcome');
    if (welcome) welcome.remove();
    var article = document.createElement('article');
    article.className = 'atrak-ai-message ' + (role === 'user' ? 'is-user' : 'is-assistant');
    var bubble = document.createElement('div');
    bubble.className = 'atrak-ai-bubble';
    // Use textContent rather than HTML to avoid rendering model output as markup.
    bubble.textContent = text;
    article.appendChild(bubble);
    if (navigation) {
      var navActions = Array.isArray(navigation.actions) ? navigation.actions : [navigation];
      navActions.slice(0, 4).forEach(function (action) {
        if (!action) return;
        if (action.type === 'phone') {
          var phoneLink = document.createElement('a');
          phoneLink.className = 'atrak-ai-route-action';
          phoneLink.href = 'tel:' + String(action.phone || '').replace(/[^+0-9]/g, '');
          phoneLink.textContent = (action.label || 'تماس با مدرسه') + ' ←';
          article.appendChild(phoneLink);
          return;
        }
        if (action.type === 'url') {
          var urlLink = document.createElement('a');
          urlLink.className = 'atrak-ai-route-action';
          urlLink.href = action.url;
          urlLink.target = '_blank';
          urlLink.rel = 'noopener noreferrer';
          urlLink.textContent = (action.label || 'باز کردن پیوند') + ' ↗';
          article.appendChild(urlLink);
          return;
        }
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'atrak-ai-route-action';
        button.textContent = action.type === 'questions'
          ? 'باز کردن سؤال‌های «' + action.label + '» ←'
          : (action.label || 'باز کردن بخش') + ' ←';
        button.addEventListener('click', function () {
          if (action.type === 'consultation') {
            if (typeof window.toggleConsultationModal === 'function') window.toggleConsultationModal();
          } else if (action.type === 'questions' && typeof window.openQuestionCategories === 'function') {
            window.openQuestionCategories(action.key, action.label);
          } else if (action.type === 'page' && typeof window.navigateTo === 'function') {
            window.navigateTo(action.key);
          }
          closePanel();
        });
        article.appendChild(button);
      });
    }
    if (role !== 'user' && quota && typeof quota.remaining === 'number') {
      var note = document.createElement('div');
      note.className = 'atrak-ai-quota-note';
      note.textContent = (quota.audience === 'guest' ? 'سهمیه مهمان امروز: ' : 'سهمیه دانش‌آموزی امروز: ') + quota.remaining + ' درخواست باقی‌مانده';
      article.appendChild(note);
    }
    addMessageFooter(article, role, text);
    box.appendChild(article);
    box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
  }

  function showTyping() {
    var box = document.getElementById('atrakAiMessages');
    if (!box) return;
    var item = document.createElement('div');
    item.id = 'atrakAiTyping';
    item.className = 'atrak-ai-typing';
    item.setAttribute('role', 'status');
    item.innerHTML = '<span>هوش مصنوعی در حال نوشتن است</span><span class="atrak-ai-typing-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
    box.appendChild(item);
    box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
  }

  function removeTyping() {
    var item = document.getElementById('atrakAiTyping');
    if (item) item.remove();
  }

  function friendlyError(error) {
    var message = error && error.message ? String(error.message) : '';
    if (/Failed to fetch|NetworkError|fetch failed/i.test(message)) {
      return state.engine === 'instant'
        ? 'دستیار فوری با ابزارهای داخلی اجرا می‌شود؛ صفحه را تازه‌سازی کن و دوباره امتحان کن.'
        : 'ارتباط با سرویس هوش مصنوعی برقرار نشد. اینترنت و فعال‌بودن سرویس آنلاین را بررسی کن.';
    }
    return message || 'در پاسخ‌گویی مشکلی پیش آمد. لطفاً دوباره تلاش کن.';
  }

  async function sendMessage() {
    if (state.busy) return;
    var input = document.getElementById('atrakAiInput');
    var text = String(input && input.value || '').trim();
    if (!text) return;
    if (text.length > 2500) { setStatus('پیام طولانی است؛ آن را کوتاه‌تر کن.'); return; }

    // The online route verifies the student session before using the cloud provider.
    if (state.engine === 'cloud') await verifyStudentForWidget(true);
    state.busy = true;
    input.value = '';
    autoGrowInput();
    var send = document.getElementById('atrakAiSend');
    if (send) { send.disabled = true; send.classList.add('is-sending'); send.setAttribute('aria-busy', 'true'); }
    state.messages.push({ role: 'user', content: text });
    if (state.messages.length > 12) state.messages = state.messages.slice(-12);
    appendMessage('user', text);
    showTyping();

    try {
      if (state.engine === 'instant') {
        if (!window.AtrakQuickAI || typeof window.AtrakQuickAI.respond !== 'function') {
          throw new Error('دستیار فوری بارگذاری نشده است؛ صفحه را تازه‌سازی کن.');
        }
        var quickAnswer = await window.AtrakQuickAI.respond({
          mode: state.mode,
          text: text,
          messages: state.messages.slice(-6),
          pageContext: getPageContext()
        });
        state.messages.push({ role: 'assistant', content: quickAnswer });
        if (state.messages.length > 12) state.messages = state.messages.slice(-12);
        appendMessage('assistant', quickAnswer, inferLocalNavigation(text), null);
        setStatus('پاسخ با دانش‌نامهٔ فارسی و جست‌وجوی محلی سایت تولید شد · بدون دانلود مدل و بدون اینترنت');
      } else {
        setStatus('در حال ارسال امن درخواست به سرویس آنلاین…');
        var client = window.getStudentAuthClient();
        var page = getPageContext();
        var sessionResult = await client.auth.getSession();
        if (sessionResult && sessionResult.error) throw sessionResult.error;
        var activeSession = sessionResult && sessionResult.data && sessionResult.data.session;
        var invokeOptions = {
          body: {
            mode: state.mode,
            messages: state.messages.slice(-10),
            page_context: page,
            guest_id: getGuestClientId()
          }
        };
        if (activeSession && activeSession.access_token) {
          invokeOptions.headers = { Authorization: 'Bearer ' + activeSession.access_token };
        }
        var result = await client.functions.invoke(FUNCTION_NAME, invokeOptions);
        if (result.error) {
          var detail = result.error.message || 'خطای سرویس هوش مصنوعی';
          if (result.error.context && typeof result.error.context.clone === 'function') {
            try {
              var errorPayload = await result.error.context.clone().json();
              detail = errorPayload.message || errorPayload.error || detail;
            } catch (e) {}
          }
          throw new Error(detail);
        }
        var payload = result.data || {};
        if (!payload.ok || !payload.answer) throw new Error(payload.message || 'پاسخ معتبر از سرور دریافت نشد.');
        state.messages.push({ role: 'assistant', content: payload.answer });
        if (state.messages.length > 12) state.messages = state.messages.slice(-12);
        state.lastQuota = payload.quota || null;
        appendMessage('assistant', payload.answer, payload.navigate || null, payload.quota || null);
        setStatus(payload.quota && payload.quota.audience === 'guest' ? 'استفاده مهمان؛ سهمیه روزانه محدود است' : MODES[state.mode].hint);
      }
    } catch (error) {
      appendMessage('assistant', friendlyError(error));
      setStatus(state.engine === 'instant' ? 'دستیار فوری با ابزارهای داخلی پاسخ نداد؛ صفحه را تازه‌سازی کن و دوباره امتحان کن.' : 'ارسال ناموفق بود');
    } finally {
      removeTyping();
      state.busy = false;
      if (send) { send.disabled = false; send.classList.remove('is-sending'); send.removeAttribute('aria-busy'); }
      if (input) input.focus();
    }
  }

  function bindAuthAndNavigation() {
    // Re-check the verified auth state after the original login flow completes.
    if (typeof window.loginStudent === 'function' && !window.__atrakAiLoginWrapped) {
      window.__atrakAiLoginWrapped = true;
      var originalLogin = window.loginStudent;
      window.loginStudent = async function () {
        var result = await originalLogin.apply(this, arguments);
        await verifyStudentForWidget(true);
        return result;
      };
    }
    if (typeof window.logoutStudent === 'function' && !window.__atrakAiLogoutWrapped) {
      window.__atrakAiLogoutWrapped = true;
      var originalLogout = window.logoutStudent;
      window.logoutStudent = async function () {
        state.verified = false;
        updateVisibility();
        clearConversation();
        return await originalLogout.apply(this, arguments);
      };
    }
    if (typeof window.navigateTo === 'function' && !window.__atrakAiNavigateWrapped) {
      window.__atrakAiNavigateWrapped = true;
      var originalNavigate = window.navigateTo;
      window.navigateTo = function () {
        var result = originalNavigate.apply(this, arguments);
        updateVisibility();
        return result;
      };
    }
  }

  async function init() {
    ensureWidget();
    bindAuthAndNavigation();
    updateVisibility();
    setStatus(state.engine === 'instant' ? 'دستیار فوری آماده است؛ دانش‌نامه و جست‌وجوی سایت فعال‌اند.' : 'حالت آنلاین انتخاب شده است.');
    if (window.__atrakStudentRestorePromise && typeof window.__atrakStudentRestorePromise.then === 'function') {
      try { await window.__atrakStudentRestorePromise; } catch (e) {}
    } else if (typeof window.restoreStudentAuthSession === 'function') {
      try { await window.restoreStudentAuthSession(); } catch (e) {}
    }
    await verifyStudentForWidget(true);
    updateVisibility();
    if (window.__atrakAiAuthListenerBound) return;
    window.__atrakAiAuthListenerBound = true;
    try {
      var client = window.getStudentAuthClient && window.getStudentAuthClient();
      if (client && client.auth && client.auth.onAuthStateChange) {
        client.auth.onAuthStateChange(function (_event, session) {
          if (!session) {
            state.verified = false;
            clearConversation();
            updateVisibility();
            return;
          }
          verifyStudentForWidget(true);
        });
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();

  // Public hooks for the existing login/logout components and QA.
  window.atrakAiRefreshVisibility = function () { return verifyStudentForWidget(true); };
  window.atrakAiOpen = function () { togglePanel(); };
})();
