/* ATRAK unified standalone reader — safe text rendering, no third-party dependency. */
(function () {
  'use strict';
  var KEY = 'atrak_library_standalone_reader_v1';
  var root = document.getElementById('atrakReaderRoot');
  if (!root) return;
  function readPayload() {
    var value = null;
    try { value = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!value) {
      try { value = JSON.parse(localStorage.getItem(KEY) || 'null'); localStorage.removeItem(KEY); } catch (e) {}
    }
    try { sessionStorage.removeItem(KEY); } catch (e) {}
    return value && typeof value === 'object' ? value : null;
  }
  function text(tag, className, value) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = value == null ? '' : String(value);
    return el;
  }
  function safeHttps(value) {
    try {
      var u = new URL(String(value || ''));
      if (u.protocol !== 'https:') return null;
      var host = u.hostname.toLowerCase();
      var allowed = ['aparat.com', 'www.aparat.com', 'youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com', 'youtu.be', 'drive.google.com'];
      return allowed.indexOf(host) >= 0 ? u : null;
    } catch (e) { return null; }
  }
  function homeHref() {
    var meta = document.querySelector('meta[name="atrak-home-url"]');
    return meta && meta.content ? meta.content : '../';
  }
  function setTitle(value) {
    document.title = (value || 'منبع آموزشی') + ' | کتابخانهٔ آموزشی اترک';
    var title = document.getElementById('atrakReaderTitle');
    if (title) title.textContent = value || 'منبع آموزشی';
  }
  function appendInfo(label, value) {
    if (!value) return;
    var row = document.createElement('div');
    row.className = 'reader-info-row';
    row.appendChild(text('span', 'reader-info-label', label));
    row.appendChild(text('span', 'reader-info-value', value));
    root.appendChild(row);
  }
  function appendSection(heading, value, className) {
    if (!value) return;
    var section = document.createElement('section');
    section.className = 'reader-content-section' + (className ? ' ' + className : '');
    section.appendChild(text('h2', '', heading));
    section.appendChild(text('div', 'reader-content-text', value));
    root.appendChild(section);
  }
  function safePreviousUrl() {
    try {
      if (!document.referrer) return null;
      var previous = new URL(document.referrer, location.href);
      if (previous.origin !== location.origin) return null;
      if (/\/library-pages\/(?:video-resource|question-resource)\.html$/i.test(previous.pathname)) return null;
      return previous.href;
    } catch (e) { return null; }
  }
  function addReturn() {
    var footer = document.getElementById('atrakReaderFooter');
    if (!footer) return;
    var previousUrl = safePreviousUrl();
    var link = document.createElement('a');
    link.className = 'reader-back-button';
    link.href = previousUrl || homeHref();
    link.textContent = previousUrl && history.length > 1 ? 'بازگشت به صفحهٔ قبلی' : 'بازگشت به سایت اترک';
    link.addEventListener('click', function (event) {
      if (previousUrl && history.length > 1) {
        event.preventDefault();
        history.back();
      }
    });
    footer.appendChild(link);
  }
  function renderFallback() {
    var fallbackTitle = document.body.getAttribute('data-fallback-title') || 'منبع آموزشی اترک';
    var fallbackDescription = document.body.getAttribute('data-fallback-description') || '';
    setTitle(fallbackTitle);
    root.appendChild(text('p', 'reader-lead', fallbackDescription || 'برای بازکردن این منبع، از داخل کتابخانهٔ همان درس وارد شوید.'));
    root.appendChild(text('div', 'reader-notice', 'این صفحه فقط مسیر سازگار با نسخه‌های قبلی را نگه می‌دارد. اطلاعات کامل منبع باید از داخل کتابخانه بارگذاری شود؛ محتوای آموزشی جدیدی در این صفحه حدس زده نشده است.'));
    addReturn();
  }
  function renderVideo(data) {
    var title = data.title || 'فیلم آموزشی';
    setTitle(title);
    appendInfo('درس', data.lessonName || '');
    appendInfo('جلسه', data.chapter || '');
    appendInfo('منبع', data.source || '');
    root.appendChild(text('p', 'reader-lead', data.questionText || 'برای پخش ویدئو، دکمهٔ زیر را انتخاب کنید.'));
    var url = safeHttps(data.url);
    var controls = document.createElement('div');
    controls.className = 'reader-media-actions';
    if (url) {
      var play = text('button', 'reader-primary-button', 'بارگذاری و پخش ویدئو');
      play.type = 'button';
      play.addEventListener('click', function () {
        if (controls.getAttribute('data-loaded') === 'true') return;
        controls.setAttribute('data-loaded', 'true');
        var frame = document.createElement('iframe');
        frame.className = 'reader-video-frame';
        frame.title = title;
        frame.loading = 'lazy';
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        frame.allowFullscreen = true;
        frame.src = url.href;
        controls.appendChild(frame);
        play.disabled = true;
        play.textContent = 'ویدئو بارگذاری شد';
      });
      controls.appendChild(play);
      var external = document.createElement('a');
      external.className = 'reader-secondary-link';
      external.href = url.href;
      external.target = '_blank';
      external.rel = 'noopener noreferrer';
      external.textContent = 'باز کردن مستقیم در سایت میزبان';
      controls.appendChild(external);
    } else {
      controls.appendChild(text('div', 'reader-notice', 'نشانی معتبر ویدئو در اطلاعات این منبع ثبت نشده است.'));
      if (data.url) appendInfo('نشانی ثبت‌شده', data.url);
    }
    root.appendChild(controls);
    addReturn();
  }
  function renderQuestion(data) {
    var title = data.title || 'سؤال آموزشی';
    setTitle(title);
    appendInfo('درس', data.lessonName || '');
    appendInfo('شمارهٔ درس', data.chapter || '');
    appendInfo('منبع', data.source || '');
    appendInfo('قالب', data.format || '');
    var question = data.questionText || '';
    var description = data.questionText ? '' : (data.description || '');
    appendSection('متن پرسش / توضیحات منبع', question || description, 'reader-question-section');
    if (Array.isArray(data.questionChoices) && data.questionChoices.length) {
      var section = document.createElement('section');
      section.className = 'reader-content-section';
      section.appendChild(text('h2', '', 'گزینه‌ها'));
      var list = document.createElement('ol');
      list.className = 'reader-choice-list';
      data.questionChoices.forEach(function (choice) { list.appendChild(text('li', '', choice)); });
      section.appendChild(list);
      root.appendChild(section);
    }
    appendSection('پاسخ', data.questionAnswer || '', 'reader-answer-section');
    appendSection('توضیح تکمیلی', data.questionExplanation || '', 'reader-explanation-section');
    if (!data.questionText && !data.questionAnswer && !data.questionExplanation && !(data.questionChoices && data.questionChoices.length)) {
      root.appendChild(text('div', 'reader-notice', 'برای این منبع فقط اطلاعات توصیفی ثبت شده است و متن کامل سؤال‌ها یا پاسخ‌ها همراه دادهٔ موجود نیست. برای جلوگیری از نمایش محتوای تأییدنشده، فقط اطلاعات ثبت‌شده نشان داده می‌شود.'));
    }
    if (data.url) {
      var safe = safeHttps(data.url);
      if (safe) {
        var link = document.createElement('a');
        link.className = 'reader-secondary-link';
        link.href = safe.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'مشاهدهٔ منبع اصلی';
        root.appendChild(link);
      }
    }
    addReturn();
  }
  var payload = readPayload();
  if (!payload) { renderFallback(); return; }
  if (payload.kind === 'video') renderVideo(payload);
  else renderQuestion(payload);
})();
