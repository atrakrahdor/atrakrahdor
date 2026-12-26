/* =============================================================
   Atrak Subject Library Unified v3
   International-style course library, fully static-host friendly.
   Reuses the v1 published resource model and local student data.
   No Supabase, API, or third-party runtime dependency.
   ============================================================= */
(function () {
  'use strict';

  var LOCAL_KEY = 'atrak_subject_library_local_v1';
  var PERSONAL_KEY = 'atrak_subject_library_personal_v1';
  var ALL = 'all';
  var current = null;
  var focusReturn = null;
  var questionLoadSequence = 0;
  var TYPES = {
    book: { label: 'کتاب درسی', short: 'کتاب', color: 'book', icon: 'book' },
    note: { label: 'جزوه و خلاصه', short: 'جزوه', color: 'notes', icon: 'file' },
    video: { label: 'فیلم و آموزش', short: 'ویدئو', color: 'video', icon: 'play' },
    question: { label: 'سؤال و آزمون', short: 'آزمون', color: 'quiz', icon: 'clipboard' },
    worksheet: { label: 'تمرین و کاربرگ', short: 'تمرین', color: 'worksheet', icon: 'checklist' },
    audio: { label: 'صوت و شنیداری', short: 'صوت', color: 'audio', icon: 'audio' },
    link: { label: 'منابع تکمیلی', short: 'تکمیلی', color: 'link', icon: 'link' }
  };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function fa(value) {
    return String(value == null ? '' : value).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  }
  function norm(value) {
    return String(value || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function safeUrl(value) {
    var s = String(value || '').trim();
    if (/^https?:\/\//i.test(s)) return s;
    if (/^(\.\.\/|\.\/|assets\/|files\/|documents\/|media\/)/i.test(s)) return s;
    if (s.charAt(0) === '/' && s.charAt(1) !== '/') return s;
    return '';
  }
  function safeResourcePage(value) {
    var page = String(value || '').trim();
    return /^library-pages\/[A-Za-z0-9_\/-]+\.html$/.test(page) ? page : '';
  }
  function openStandaloneReader(kind, r) {
    var fromStudentPortal = !!(current && current.mountElement);
    var portalContext = window.__atrakExtStudentPortalReturnContext || {};
    var lessonId = current && current.lessonId || '';
    var lessonName = current && current.lessonName || '';
    var payload = {
      kind: kind,
      id: r.id || '',
      title: r.title || '',
      lessonId: lessonId,
      lessonName: lessonName,
      chapter: r.chapter || '',
      format: r.format || '',
      source: r.source || '',
      url: safeUrl(r.url || ''),
      questionText: r.questionText || r.description || '',
      questionAnswer: r.questionAnswer || '',
      questionExplanation: r.questionExplanation || '',
      questionChoices: Array.isArray(r.questionChoices) ? r.questionChoices : [],
      returnToStudentPortal: fromStudentPortal,
      createdAt: Date.now()
    };
    try {
      sessionStorage.setItem('atrak_library_standalone_reader_v1', JSON.stringify(payload));
      if (fromStudentPortal) {
        sessionStorage.setItem('atrak-ext-student-portal-return-v1', JSON.stringify({
          source: 'student-portal',
          lessonId: lessonId,
          lessonName: lessonName,
          category: current.category || '',
          questionGroup: current.questionGroup || '',
          chapter: current.chapter || '',
          profile: portalContext.profile || null,
          membership: portalContext.membership || null,
          accessStatus: portalContext.accessStatus || 'preview'
        }));
      } else {
        sessionStorage.removeItem('atrak-ext-student-portal-return-v1');
      }
    } catch (e) {}
    window.location.assign(kind === 'video' ? 'library-pages/video-resource.html' : 'library-pages/question-resource.html');
  }
  function readJSON(key, fallback) {
    try { var x = JSON.parse(localStorage.getItem(key) || 'null'); return x == null ? fallback : x; }
    catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }
  function personal() {
    var p = readJSON(PERSONAL_KEY, {});
    if (!p || typeof p !== 'object') p = {};
    ['favorites', 'completed', 'recent', 'inProgress'].forEach(function (k) { if (!Array.isArray(p[k])) p[k] = []; });
    if (!p.notes || typeof p.notes !== 'object' || Array.isArray(p.notes)) p.notes = {};
    return p;
  }
  function isAdmin() {
    try {
      if (typeof isAdminMode !== 'undefined' && isAdminMode) return true;
      if (typeof state !== 'undefined' && state && state.isAdmin) return true;
    } catch (e) {}
    return !!(document.body && document.body.classList.contains('admin-mode'));
  }
  function localData() {
    var d = readJSON(LOCAL_KEY, {});
    return d && typeof d === 'object' && !Array.isArray(d) ? d : {};
  }
  function isRemovedShelfType(resource) {
    return !!(resource && (resource.type === 'audio' || resource.type === 'worksheet'));
  }
  function getResources(id, name) {
    var api = window.AtrakSubjectLibrary, rows = [];
    if (api && typeof api.getResources === 'function') {
      try { rows = api.getResources(id, name) || []; } catch (e) { rows = []; }
    } else {
      var raw = (window.ATRAK_SUBJECT_LIBRARY_DATA || {})[id];
      rows = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.resources) ? raw.resources : []);
    }
    return rows.filter(function (resource) { return !isRemovedShelfType(resource); });
  }
  function subjectLevel(id) {
    var s = String(id || ''), m = s.match(/^m1-p([789])-lesson\d+$/);
    if (m) return 'پایهٔ ' + ({ '7': 'هفتم', '8': 'هشتم', '9': 'نهم' })[m[1]] + ' · متوسطهٔ اول';
    m = s.match(/^m2-p(10|11|12)-(riazi|tajrobi|ensani)-/);
    if (m) return 'پایهٔ ' + ({ '10': 'دهم', '11': 'یازدهم', '12': 'دوازدهم' })[m[1]] + ' · ' + ({ riazi: 'ریاضی‌فیزیک', tajrobi: 'علوم تجربی', ensani: 'علوم انسانی' })[m[2]];
    return 'کتابخانهٔ آموزشی اترک';
  }
  function lessonCount(id, resources) {
    var count = Number((window.lessonCounts || {})[id] || 0);
    if (count > 0 && count < 100) return count;
    var values = (resources || []).map(function (r) { return parseInt(r.chapter, 10); }).filter(function (n) { return Number.isFinite(n) && n > 0; });
    return values.length ? Math.max.apply(Math, values) : 0;
  }
  function chapters(id, resources) {
    var list = [], count = lessonCount(id, resources);
    for (var i = 1; i <= count; i++) list.push(String(i));
    (resources || []).forEach(function (r) {
      var c = String(r.chapter || '').trim();
      if (c && list.indexOf(c) < 0) list.push(c);
    });
    return list.sort(function (a, b) {
      var x = Number(a), y = Number(b);
      if (Number.isFinite(x) && Number.isFinite(y)) return x - y;
      if (Number.isFinite(x)) return -1;
      if (Number.isFinite(y)) return 1;
      return a.localeCompare(b, 'fa');
    });
  }
  function icon(name) {
    var p = {
      book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 11h7"/>',
      file: '<path d="M6 3.5h8l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20z"/><path d="M14 3.5V8h4M9 12h6M9 16h6"/>',
      play: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 8 6 4-6 4z"/>',
      clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4M8 10h8M8 14h5M8 18h6"/>',
      checklist: '<path d="M8 5h12M8 12h12M8 19h12M3.5 5l1 1 2-2M3.5 12l1 1 2-2M3.5 19l1 1 2-2"/>',
      audio: '<path d="M4 10v4h3l5 4V6l-5 4z"/><path d="M16 9a5 5 0 0 1 0 6M18.5 6.5a9 9 0 0 1 0 11"/>',
      link: '<path d="M10 13.5 8.5 15a4 4 0 0 1-5.7-5.7l3-3a4 4 0 0 1 5.7 0M14 10.5l1.5-1.5a4 4 0 0 1 5.7 5.7l-3 3a4 4 0 0 1-5.7 0M8.5 15l7-7"/>',
      search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
      filter: '<path d="M4 6h16M7 12h10m-7 6h4"/>',
      star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
      check: '<path d="m5 12 4 4L19 6"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      arrow: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
      book2: '<path d="M4 5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-2z"/><path d="M4 17h16M8 7h8M8 11h6"/>',
      download: '<path d="M12 3v12m-5-5 5 5 5-5M4 18v3h16v-3"/>',
      spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
      grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
      list: '<path d="M9 5h12M9 12h12M9 19h12M4 5h.01M4 12h.01M4 19h.01"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>',
      note: '<path d="M4 5h16M4 10h10M4 15h13M4 20h8"/>',
      external: '<path d="M14 4h6v6M20 4l-9 9M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',
      target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
      shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (p[name] || p.book) + '</svg>';
  }
  function resourceType(r) { return TYPES[r.type] || TYPES.link; }
  function countType(type) { return current.resources.filter(function (r) { return r.type === type; }).length; }
  function getTags() {
    var all = [];
    current.resources.forEach(function (r) { (Array.isArray(r.tags) ? r.tags : []).forEach(function (t) { t = String(t || '').trim(); if (t && all.indexOf(t) < 0) all.push(t); }); });
    return all.slice(0, 12);
  }
  function durationLabel(r) {
    var n = Number(r.duration || r.durationMinutes || 0);
    return n > 0 ? fa(n) + ' دقیقه' : '';
  }
  function isLocal(r) {
    var rows = localData()[current.lessonId];
    return Array.isArray(rows) && rows.some(function (x) { return x && x.id === r.id; });
  }
  function isDone(id, p) { return p.completed.indexOf(id) >= 0; }
  function isReading(id, p) { return p.inProgress.indexOf(id) >= 0; }
  function difficultyLabel(r) { return r.difficulty ? String(r.difficulty) : ''; }
  function resourceCard(r, p) {
    var t = resourceType(r), done = isDone(r.id, p), reading = isReading(r.id, p), saved = p.favorites.indexOf(r.id) >= 0;
    var tags = Array.isArray(r.tags) ? r.tags.slice(0, 3) : [];
    var meta = [];
    if (r.chapter) meta.push('<span>' + icon('book2') + ' درس ' + fa(r.chapter) + '</span>');
    if (durationLabel(r)) meta.push('<span>' + icon('clock') + ' ' + durationLabel(r) + '</span>');
    if (difficultyLabel(r)) meta.push('<span class="asl2-difficulty">' + esc(difficultyLabel(r)) + '</span>');
    if (r.officialDirect && r.bookCode) meta.push('<span class="asl2-book-code">کد کتاب ' + esc(r.bookCode) + '</span>');
    var thumbnail = safeUrl(r.thumbnail || '');
    var preview = thumbnail ? '<img src="' + esc(thumbnail) + '" alt="" loading="lazy" onerror="this.parentNode.classList.add(\'is-no-thumb\');this.remove()">' : '';
    return '<article class="asl2-card' + (r.officialDirect ? ' is-official-book' : '') + (done ? ' is-done' : '') + (reading ? ' is-reading' : '') + '" data-asl2-card="' + esc(r.id) + '">' +
      '<div class="asl2-card-visual asl2-' + t.color + (thumbnail ? ' has-thumb' : '') + '">' + preview + '<span class="asl2-card-visual-icon">' + icon(t.icon) + '</span>' +
      '<span class="asl2-type-pill">' + esc(t.short) + '</span>' + (r.featured ? '<span class="asl2-featured">' + icon('spark') + ' منتخب</span>' : '') + '</div>' +
      '<div class="asl2-card-body"><div class="asl2-card-topline">' +
      (done ? '<span class="asl2-status-pill is-done">' + icon('check') + ' مطالعه‌شده</span>' : reading ? '<span class="asl2-status-pill is-reading">' + icon('clock') + ' در حال مطالعه</span>' : '<span class="asl2-status-pill' + (r.officialDirect ? ' is-official' : '') + '">' + esc(r.officialDirect ? 'PDF رسمی · چاپ ' + r.bookYear : (r.format || 'منبع آموزشی')) + '</span>') +
      (r.chapter ? '<span class="asl2-chapter">درس ' + fa(r.chapter) + '</span>' : '') + '</div>' +
      '<h3>' + esc(r.title) + '</h3><p class="asl2-description">' + esc(r.questionText || r.description || 'این منبع برای تکمیل یادگیری همین درس در کتابخانهٔ اترک قرار گرفته است.') + '</p>' +
      (tags.length ? '<div class="asl2-tags">' + tags.map(function (tag) { return '<span>' + esc(tag) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="asl2-meta">' + meta.join('') + '</div><div class="asl2-card-footer">' + (r.officialDirect ? '<a class="asl2-primary asl2-book-download" href="' + esc(safeUrl(r.url)) + '" download="' + esc(bookFilename(r)) + '" type="application/pdf" aria-label="دانلود ' + esc(r.title) + '">' + icon('download') + ' دانلود کتاب</a>' : '<button type="button" class="asl2-primary" data-asl2-act="open" data-asl2-id="' + esc(r.id) + '">' + (r.type === 'question' && r.pageUrl ? 'ورود به صفحهٔ سؤالات' : r.action === 'question-item' ? 'مشاهدهٔ سؤال' : r.type === 'video' ? 'مشاهدهٔ فیلم در صفحهٔ اختصاصی' : r.type === 'question' && r.format === 'PDF' ? 'مشاهدهٔ پاسخ‌ها' : r.action ? 'مشاهدهٔ قفسه' : 'باز کردن منبع') + icon('arrow') + '</button>') +
      '<div class="asl2-card-quick"><button type="button" data-asl2-act="details" data-asl2-id="' + esc(r.id) + '" aria-label="جزئیات منبع" title="جزئیات">' + icon('note') + '</button>' +
      '<button type="button" class="' + (saved ? 'is-active' : '') + '" data-asl2-act="favorite" data-asl2-id="' + esc(r.id) + '" aria-label="' + (saved ? 'حذف از نشان‌شده‌ها' : 'نشان‌کردن') + '" aria-pressed="' + saved + '" title="نشان‌کردن">' + icon('star') + '</button>' +
      '<button type="button" class="' + (done ? 'is-active' : '') + '" data-asl2-act="complete" data-asl2-id="' + esc(r.id) + '" aria-label="' + (done ? 'لغو مطالعه‌شده' : 'علامت مطالعه‌شده') + '" aria-pressed="' + done + '" title="وضعیت مطالعه">' + icon('check') + '</button>' +
      (isAdmin() && isLocal(r) ? '<button type="button" data-asl2-act="edit" data-asl2-id="' + esc(r.id) + '" aria-label="ویرایش منبع" title="ویرایش">' + icon('file') + '</button><button type="button" data-asl2-act="delete" data-asl2-id="' + esc(r.id) + '" aria-label="حذف منبع" title="حذف">' + icon('close') + '</button>' : '') +
      '</div></div></div></article>';
  }
  function getFilteredResources() {
    var p = personal(), rows = current.resources.slice();
    if (current.category !== ALL) rows = rows.filter(function (r) { return r.type === current.category; });
    if (current.category === 'question' && current.questionGroup) rows = rows.filter(function (r) { return (r.questionGroup || 'textbook') === current.questionGroup; });
    if (current.chapter) rows = rows.filter(function (r) { return String(r.chapter || '') === current.chapter; });
    if (current.format !== ALL) rows = rows.filter(function (r) { return norm(r.format || '') === norm(current.format) || (current.format === 'PDF' && /pdf/i.test(r.url || '')); });
    if (current.difficulty !== ALL) rows = rows.filter(function (r) { return norm(r.difficulty || '') === norm(current.difficulty); });
    if (current.status === 'saved') rows = rows.filter(function (r) { return p.favorites.indexOf(r.id) >= 0; });
    if (current.status === 'reading') rows = rows.filter(function (r) { return p.inProgress.indexOf(r.id) >= 0 && p.completed.indexOf(r.id) < 0; });
    if (current.status === 'completed') rows = rows.filter(function (r) { return p.completed.indexOf(r.id) >= 0; });
    if (current.query) {
      var q = norm(current.query);
      rows = rows.filter(function (r) {
        return norm([r.title, r.description, r.questionText, r.questionAnswer, r.questionExplanation, r.chapter, r.source, r.format, r.difficulty, (r.tags || []).join(' '), r.learningGoals || ''].join(' ')).indexOf(q) >= 0;
      });
    }
    if (current.sort === 'title') rows.sort(function (a, b) { return a.title.localeCompare(b.title, 'fa'); });
    else if (current.sort === 'chapter') rows.sort(function (a, b) { return (parseInt(a.chapter, 10) || 9999) - (parseInt(b.chapter, 10) || 9999); });
    else if (current.sort === 'newest') rows.sort(function (a, b) { return (Date.parse(b.updatedAt || b.createdAt || '') || 0) - (Date.parse(a.updatedAt || a.createdAt || '') || 0); });
    else if (current.sort === 'duration') rows.sort(function (a, b) { return (Number(a.duration || 99999)) - (Number(b.duration || 99999)); });
    else rows.sort(function (a, b) {
      function priority(resource) {
        if (resource.type === 'video') return 0;
        if (resource.type === 'note') return 1;
        if (resource.type === 'question') {
          var group = canonicalLibraryQuestionGroup(resource.questionGroup || 'textbook');
          return group === 'textbook' ? 2 : group === 'first-term' ? 3 : 4;
        }
        if (resource.type === 'book') return 5;
        if (resource.type === 'link') return 6;
        return 7;
      }
      return priority(a) - priority(b) || Number(!!b.featured) - Number(!!a.featured) || Number(!!a.action) - Number(!!b.action) || (parseInt(a.chapter, 10) || 9999) - (parseInt(b.chapter, 10) || 9999);
    });
    return rows;
  }

  function resultHeading() {
    if (current.status === 'saved') return 'منابع نشان‌شدهٔ من';
    if (current.status === 'reading') return 'در حال مطالعه';
    if (current.status === 'completed') return 'منابع مطالعه‌شده';
    if (current.category === 'question' && current.questionGroup) return questionGroupLabel(current.questionGroup);
    if (current.category !== ALL) return TYPES[current.category].label;
    return current.chapter ? 'منابع درس ' + fa(current.chapter) : 'همهٔ منابع آموزشی';
  }

  function renderResources() {
    if (!current) return;
    var host = document.getElementById('asl2ResourceGrid');
    if (!host) return;
    var rows = getFilteredResources(), p = personal();
    host.className = 'asl2-resource-grid' + (current.view === 'list' ? ' is-list' : '');
    var isQuestionShelf = current.category === 'question';
    var hasFilters = !!(current.query || current.chapter || current.category !== ALL || current.status !== 'all' || current.format !== ALL || current.difficulty !== ALL || current.questionGroup);
    var emptyTitle = hasFilters ? (isQuestionShelf && current.questionGroup ? 'برای این بخش هنوز پرسشی منتشر نشده است' : 'موردی با این فیلترها پیدا نشد') : 'هنوز منبعی در این قفسه منتشر نشده است';
    var emptyCopy = isQuestionShelf
      ? 'سؤال‌های متن کتاب و آزمون‌های نوبت اول و دوم، پس از ثبت یا همگام‌سازی در همین بخش نمایش داده می‌شوند.'
      : (isAdmin() ? 'می‌توانی از پنل مدیریت، منبع معتبر این درس را اضافه کنی.' : 'به‌محض انتشار منابع توسط مدرسه، محتوای این بخش در دسترس قرار می‌گیرد.');
    host.innerHTML = rows.length ? rows.map(function (r) { return resourceCard(r, p); }).join('') :
      '<div class="asl2-empty"><span>' + icon(current.status === 'saved' ? 'star' : 'book') + '</span><h3>' + esc(emptyTitle) + '</h3><p>' + esc(emptyCopy) + '</p>' + (isAdmin() ? '<button type="button" class="asl2-primary" data-asl2-act="show-admin">افزودن منبع' + icon('arrow') + '</button>' : '') + '</div>';
    var count = document.getElementById('asl2ResultCount'); if (count) count.textContent = fa(rows.length) + ' منبع';
    var heading = document.getElementById('asl2ResultsTitle'); if (heading) heading.textContent = resultHeading();
    var clear = document.getElementById('asl2Clear'); if (clear) clear.hidden = !hasFilters;
    renderTabs(); renderQuestionGroups();
  }

  function renderTabs() {
    document.querySelectorAll('[data-asl2-status]').forEach(function (b) {
      var active = b.getAttribute('data-asl2-status') === current.status;
      b.classList.toggle('is-active', active); b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }
  function updateStats() {
    if (!current) return;
    var p = personal(), total = current.resources.length;
    var done = current.resources.filter(function (r) { return p.completed.indexOf(r.id) >= 0; }).length;
    var saved = current.resources.filter(function (r) { return p.favorites.indexOf(r.id) >= 0; }).length;
    var reading = current.resources.filter(function (r) { return p.inProgress.indexOf(r.id) >= 0 && p.completed.indexOf(r.id) < 0; }).length;
    var values = { total: total, saved: saved, done: done, reading: reading };
    Object.keys(values).forEach(function (key) { var el = document.getElementById('asl2Stat-' + key); if (el) el.textContent = fa(values[key]); });
    var percent = total ? Math.round(done / total * 100) : 0;
    var label = document.getElementById('asl2ProgressLabel'), fill = document.getElementById('asl2ProgressFill');
    if (label) label.textContent = fa(percent) + '٪';
    if (fill) fill.style.width = percent + '%';
    var detail = document.getElementById('asl2ProgressDetail');
    if (detail) detail.textContent = fa(done) + ' مورد از ' + fa(total) + ' منبع تکمیل شده است.';
  }
  function renderRecent() {
    var host = document.getElementById('asl2Recent'); if (!host || !current) return;
    var p = personal(), list = p.recent.filter(function (x) { return x.lessonId === current.lessonId; }).slice(0, 4);
    if (!list.length) { host.innerHTML = '<p class="asl2-muted">وقتی منبعی را باز کنی، برای دسترسی سریع در این فهرست قرار می‌گیرد.</p>'; return; }
    host.innerHTML = list.map(function (x) {
      return '<button class="asl2-recent-row" type="button" data-asl2-act="recent" data-asl2-id="' + esc(x.id) + '"><span>' + icon('clock') + '</span><span><b>' + esc(x.title) + '</b><small>' + esc(x.when || 'اخیراً') + '</small></span>' + icon('arrow') + '</button>';
    }).join('');
  }
  function bookFilename(resource) {
    var code = String(resource && resource.bookCode || 'ATRAK-Textbook').replace(/[^A-Za-z0-9_-]/g, '');
    return code + '.pdf';
  }
  function renderDirectBook() {
    var host = document.getElementById('asl2DirectBook');
    if (!host || !current) return;
    var book = current.resources.find(function (r) { return r && r.officialDirect && r.bookCode && safeUrl(r.url); });
    if (!book) { host.hidden = true; host.innerHTML = ''; return; }
    host.hidden = false;
    host.innerHTML = '<div class="asl2-direct-book-card"><div class="asl2-direct-book-cover" aria-hidden="true">' + icon('book') + '<span>PDF</span></div>' +
      '<div class="asl2-direct-book-copy"><div class="asl2-direct-book-eyebrow"><span>' + icon('shield') + ' منبع رسمی آموزش‌وپرورش</span><b>چاپ ' + esc(book.bookYear || '۱۴۰۵–۱۴۰۶') + '</b></div>' +
      '<h2>' + esc(book.title) + '</h2><p>فایل کامل کتاب درسی همین درس؛ بدون جست‌وجو در فهرست کتاب‌ها.</p>' +
      '<div class="asl2-direct-book-meta"><span>پایه ' + esc(book.bookGrade || '') + '</span><span>کد کتاب <b>' + esc(book.bookCode) + '</b></span><span>PDF رسمی</span></div></div>' +
      '<div class="asl2-direct-book-actions"><a class="asl2-direct-book-open asl2-book-download" href="' + esc(safeUrl(book.url)) + '" download="' + esc(bookFilename(book)) + '" type="application/pdf" aria-label="دانلود ' + esc(book.title) + '">' + icon('download') + ' دانلود مستقیم کتاب' + '</a></div></div>';
  }

  function renderContinue() {
    var host = document.getElementById('asl2Continue'); if (!host || !current) return;
    var p = personal(), last = p.recent.find(function (x) { return x.lessonId === current.lessonId; });
    var r = last && current.resources.find(function (x) { return x.id === last.id; });
    if (!r) {
      host.innerHTML = '<div class="asl2-continue-empty"><span>' + icon('target') + '</span><div><b>مسیر یادگیری از اینجا شروع می‌شود</b><p>یک منبع را باز کن تا کتابخانه ادامهٔ مطالعه‌ات را به خاطر بسپارد.</p></div></div>';
      return;
    }
    host.innerHTML = '<div class="asl2-continue-card"><span class="asl2-continue-icon">' + icon(resourceType(r).icon) + '</span><div class="asl2-continue-copy"><small>ادامهٔ مطالعه</small><b>' + esc(r.title) + '</b><span>' + esc(r.source || resourceType(r).label) + '</span></div><button type="button" class="asl2-primary" data-asl2-act="open" data-asl2-id="' + esc(r.id) + '">ادامه' + icon('arrow') + '</button></div>';
  }
  function renderChapters() {
    var host = document.getElementById('asl2Chapters'); if (!host) return;
    var list = chapters(current.lessonId, current.resources);
    if (!list.length) { host.innerHTML = '<p class="asl2-muted">فهرست فصل‌ها با انتشار منابع تکمیل می‌شود.</p>'; return; }
    var p = personal();
    host.innerHTML = list.map(function (c) {
      var rows = current.resources.filter(function (r) { return String(r.chapter || '') === c; });
      var completed = rows.filter(function (r) { return p.completed.indexOf(r.id) >= 0; }).length;
      var total = rows.length, pct = total ? Math.round(completed / total * 100) : 0;
      return '<button type="button" class="asl2-chapter-row' + (current.chapter === c ? ' is-active' : '') + '" data-asl2-act="chapter" data-asl2-chapter="' + esc(c) + '"><span class="asl2-chapter-number">' + fa(c) + '</span><span class="asl2-chapter-copy"><b>درس ' + fa(c) + '</b><small>' + (total ? fa(total) + ' منبع · ' + fa(completed) + ' مطالعه‌شده' : 'هنوز منبعی منتشر نشده') + '</small><i><em style="width:' + pct + '%"></em></i></span>' + icon('arrow') + '</button>';
    }).join('');
  }
  function questionGroupCount(group) {
    if (!current) return 0;
    return current.resources.filter(function (r) {
      return r && r.type === 'question' && canonicalLibraryQuestionGroup(r.questionGroup || 'textbook') === group;
    }).length;
  }
  function renderCategory() {
    var host = document.getElementById('asl2Categories'); if (!host || !current) return;
    // سه مجموعهٔ سؤال، قفسه‌های مستقل و همیشه‌قابل‌مشاهده‌اند؛ نیازی به بازکردن منوی ثانویه نیست.
    var all = [
      { id: 'video', label: 'فیلم‌های آموزشی', icon: TYPES.video.icon, count: current.resources.filter(function (r) { return r.type === 'video'; }).length },
      { id: 'note', label: 'جزوه‌ها و خلاصه‌ها', icon: TYPES.note.icon, count: current.resources.filter(function (r) { return r.type === 'note'; }).length },
      { qcat: 'textbook', label: 'سؤالات متن کتاب', icon: 'clipboard', count: questionGroupCount('textbook') },
      { qcat: 'first-term', label: 'سؤالات نوبت اول', icon: 'calendar', count: questionGroupCount('first-term') },
      { qcat: 'second-term', label: 'سؤالات نوبت دوم', icon: 'checklist', count: questionGroupCount('second-term') },
      { id: 'book', label: 'کتاب‌های درسی', icon: TYPES.book.icon, count: current.resources.filter(function (r) { return r.type === 'book'; }).length },
      { id: 'link', label: 'منابع تکمیلی', icon: TYPES.link.icon, count: current.resources.filter(function (r) { return r.type === 'link'; }).length },
      { id: ALL, label: 'همهٔ منابع', icon: 'spark', count: current.resources.length }
    ];
    host.innerHTML = all.map(function (x) {
      var isQuestion = !!x.qcat;
      var active = isQuestion
        ? current.category === 'question' && canonicalLibraryQuestionGroup(current.questionGroup || 'textbook') === x.qcat
        : current.category === x.id;
      var dataAttribute = isQuestion
        ? 'data-asl2-qcat="' + esc(x.qcat) + '"'
        : 'data-asl2-category="' + esc(x.id) + '"';
      return '<button class="asl2-category' + (active ? ' is-active' : '') + (x.count ? '' : ' is-empty') + '" type="button" ' + dataAttribute + ' aria-pressed="' + active + '"><span>' + icon(x.icon) + '</span><b>' + esc(x.label) + '</b><small>' + fa(x.count) + '</small></button>';
    }).join('');
    renderQuestionGroups();
  }
  function questionGroupLabel(group) {
    return group === 'first-term' ? 'سؤالات امتحان نوبت اول' : group === 'second-term' ? 'سؤالات امتحان نوبت دوم' : 'سؤالات متن کتاب';
  }
  function renderQuestionGroups() {
    var host = document.getElementById('asl2QuestionGroups'); if (!host || !current) return;
    var section = host.closest('.asl3-question-bank');
    if (section) section.hidden = current.category !== 'question' || !!current.questionGroup;
    var groups = [
      { id: '', label: 'همهٔ پرسش‌ها' },
      { id: 'textbook', label: 'سؤالات متن کتاب' },
      { id: 'first-term', label: 'نوبت اول' },
      { id: 'second-term', label: 'نوبت دوم' }
    ];
    function countGroup(id) { return current.resources.filter(function (r) { return r.type === 'question' && (!id || canonicalLibraryQuestionGroup(r.questionGroup || 'textbook') === id); }).length; }
    host.innerHTML = '<div class="asl3-question-head"><div><small>ASSESSMENT COLLECTION</small><b>بانک پرسش‌ها و آزمون‌ها</b><span>سؤال‌های کتاب و ارزشیابی‌های هر نوبت، در همین کتابخانه</span></div><span class="asl3-question-total">' + fa(countGroup('')) + ' مورد</span></div>' +
      '<div class="asl3-question-tabs">' + groups.map(function (g) {
        var active = current.category === 'question' && (current.questionGroup || '') === g.id;
        return '<button type="button" class="asl3-question-tab' + (active ? ' is-active' : '') + '" data-asl2-qcat="' + esc(g.id) + '" aria-pressed="' + active + '"><span>' + esc(g.label) + '</span><b>' + fa(countGroup(g.id)) + '</b></button>';
      }).join('') + '</div>' +
      (current.questionsLoading ? '<p class="asl3-question-note" role="status">در حال همگام‌سازی پرسش‌های ثبت‌شده…</p>' : (!countGroup('') ? '<p class="asl3-question-note">هنوز پرسشی در این بانک منتشر نشده است؛ پس از ثبت محتوای واقعی، تعداد و فهرست هر بخش به‌روز می‌شود.</p>' : ''));
  }

  function normalizeQuestionRecord(record) {
    if (!record || typeof record !== 'object' || Array.isArray(record)) return { textbook: [], 'first-term': [], 'second-term': [] };
    var source = record.questions && typeof record.questions === 'object' && !Array.isArray(record.questions) ? record.questions : record;
    function firstArray(keys) {
      for (var i = 0; i < keys.length; i++) {
        if (Array.isArray(source[keys[i]]) && source[keys[i]].length) return source[keys[i]];
      }
      for (var j = 0; j < keys.length; j++) {
        if (Array.isArray(source[keys[j]])) return source[keys[j]];
      }
      return [];
    }
    return {
      textbook: firstArray(['textbook', 'textBook', 'bookText', 'textbookQuestions']),
      'first-term': firstArray(['first-term', 'first_term', 'firstTerm']),
      'second-term': firstArray(['second-term', 'second_term', 'secondTerm'])
    };
  }

  function questionValueText(value) {
    if (value == null) return '';
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return String(value).trim();
    if (Array.isArray(value)) return value.map(questionValueText).filter(Boolean).join('\n');
    if (typeof value === 'object') return questionValueText(value.text || value.label || value.title || value.value || value.content || '');
    return '';
  }
  function makeQuestionResources(record, lessonId) {
    record = normalizeQuestionRecord(record);
    var out = [], groups = ['textbook', 'first-term', 'second-term'];
    groups.forEach(function (group) {
      var list = record && Array.isArray(record[group]) ? record[group] : [];
      list.forEach(function (raw, index) {
        var obj = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : null;
        var url = safeUrl(obj && (obj.url || obj.href || obj.file) || (typeof raw === 'string' && /^https?:\/\//i.test(raw) ? raw : ''));
        var text = questionValueText(obj ? (obj.questionText || obj.question || obj.text || obj.statement || obj.prompt || obj.content || obj.body || (url ? '' : obj.title)) : (url ? '' : raw));
        var answer = questionValueText(obj && (obj.questionAnswer || obj.answer || obj.correctAnswer || obj.response || obj.solution));
        var explanation = questionValueText(obj && (obj.questionExplanation || obj.explanation || obj.reason || obj.description));
        var choicesRaw = obj && (obj.options || obj.choices || obj.answers);
        var choices = Array.isArray(choicesRaw) ? choicesRaw.map(questionValueText).filter(Boolean).slice(0, 8) : [];
        var chapter = String(obj && (obj.chapter || obj.lesson || obj.chapterNumber || obj.lessonNumber) || '').trim();
        if (!text && !url) return;
        var fallbackDescription = url && !text ? 'فایل سؤال یا آزمون ثبت‌شده در بانک پرسش‌های این درس.' : '';
        var label = questionGroupLabel(group);
        var title = String(obj && (obj.resourceTitle || obj.title) || (url && !obj ? label + ' · فایل ' + fa(index + 1) : label + ' · سؤال ' + fa(index + 1)));
        out.push({
          id: 'lms-question-' + lessonId + '-' + group + '-' + (index + 1), type: 'question', questionGroup: group, title: title,
          description: text.slice(0, 300) || explanation.slice(0, 300) || fallbackDescription, questionText: text, questionAnswer: answer,
          questionExplanation: explanation, questionChoices: choices, chapter: chapter, url: url,
          format: url ? (/\.pdf(?:[?#]|$)/i.test(url) ? 'PDF' : 'پیوند') : 'پرسش متنی', action: url ? '' : 'question-item',
          source: String(obj && (obj.source || obj.teacher) || 'بانک پرسش‌های سامانهٔ اترک'),
          tags: [label, group === 'textbook' ? 'متن کتاب' : group === 'first-term' ? 'امتحان نوبت اول' : 'امتحان نوبت دوم']
        });
      });
    });
    return out;
  }
  function rebuildCurrentResources() {
    if (!current) return;
    var base = getResources(current.lessonId, current.lessonName) || [];
    var dynamicRows = Array.isArray(current.questionResources) ? current.questionResources : [];
    var all = base.concat(dynamicRows), seen = Object.create(null), seenUrls = Object.create(null), seenQuestions = Object.create(null);
    current.resources = all.filter(function (r) {
      if (isRemovedShelfType(r)) return false;
      if (r && r.type === 'question') r.questionGroup = canonicalLibraryQuestionGroup(r.questionGroup || 'textbook');
      var idKey = 'id:' + String(r.id || '');
      var urlKey = r.url ? 'url:' + (r.type === 'question' ? canonicalLibraryQuestionGroup(r.questionGroup || 'textbook') + ':' : '') + String(r.url).replace(/#.*$/, '') : '';
      var questionKey = r.type === 'question' && r.questionText ? 'q:' + canonicalLibraryQuestionGroup(r.questionGroup || 'textbook') + ':' + norm(r.questionText) : '';
      if (seen[idKey] || (urlKey && seenUrls[urlKey]) || (questionKey && seenQuestions[questionKey])) return false;
      seen[idKey] = true; if (urlKey) seenUrls[urlKey] = true; if (questionKey) seenQuestions[questionKey] = true;
      return true;
    });
  }
  function parseQuestionChapterSource(sourceId) {
    var m = String(sourceId || '').match(/__questions__(textbook|first-term|first_term|firstTerm|second-term|second_term|secondTerm)__chapter_(.+)$/i);
    if (!m) return null;
    return { group: canonicalLibraryQuestionGroup(m[1]), chapter: String(m[2] || '').trim() };
  }
  function addChapterToQuestionRows(rows, chapter) {
    return (Array.isArray(rows) ? rows : []).map(function (raw) {
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        var copy = Object.assign({}, raw);
        if (!copy.chapter && !copy.lesson && !copy.chapterNumber && !copy.lessonNumber) copy.chapter = chapter;
        return copy;
      }
      if (typeof raw === 'string') {
        return /^https?:\/\//i.test(raw) ? { url: raw, chapter: chapter } : { questionText: raw, chapter: chapter };
      }
      return raw;
    });
  }
  async function loadIntegratedQuestions(lessonId, lessonName, sequence, questionSourceId) {
    var record = { textbook: [], 'first-term': [], 'second-term': [] };
    try {
      if (typeof window.atrakLoadQuestionRecord === 'function') record = normalizeQuestionRecord(await window.atrakLoadQuestionRecord(lessonId) || record);
      else if (typeof lessonQuestionsData !== 'undefined' && lessonQuestionsData && lessonQuestionsData[lessonId]) record = normalizeQuestionRecord(lessonQuestionsData[lessonId]);
    } catch (error) {
      console.warn('[Atrak Library] دریافت بانک پرسش‌ها انجام نشد؛ منابع ثبت‌شدهٔ کتابخانه حفظ می‌شوند.', error);
    }
    var chapterRequest = parseQuestionChapterSource(questionSourceId);
    if (chapterRequest && typeof window.atrakLoadQuestionRecord === 'function') {
      try {
        var chapterRecord = normalizeQuestionRecord(await window.atrakLoadQuestionRecord(questionSourceId));
        var chapterRows = chapterRecord && chapterRecord[chapterRequest.group];
        if (Array.isArray(chapterRows) && chapterRows.length) {
          record[chapterRequest.group] = addChapterToQuestionRows(chapterRows, chapterRequest.chapter);
          if (current && current.lessonId === lessonId && sequence === questionLoadSequence) current.chapter = chapterRequest.chapter;
        } else if (current && current.lessonId === lessonId && sequence === questionLoadSequence) {
          // Match the legacy LMS behavior: when there is no chapter-specific record,
          // fall back to the whole-book question collection rather than an empty page.
          current.chapter = '';
        }
      } catch (error) {
        if (current && current.lessonId === lessonId && sequence === questionLoadSequence) current.chapter = '';
        console.warn('[Atrak Library] دریافت مجموعهٔ فصل ناموفق بود؛ مجموعهٔ کل کتاب نمایش داده می‌شود.', error);
      }
    }
    if (!current || current.lessonId !== lessonId || sequence !== questionLoadSequence) return;
    current.questionResources = makeQuestionResources(record, lessonId);
    current.questionsLoading = false;
    rebuildCurrentResources();
    renderCategory(); buildFilterOptions();
    var chapterFilter = document.getElementById('asl2Chapter'); if (chapterFilter) chapterFilter.value = current.chapter || '';
    renderTagsFilter(); renderQuestionGroups(); renderResources();
    updateStats(); renderContinue(); renderRecent(); renderChapters();
  }
  function buildFilterOptions() {
    var chapter = document.getElementById('asl2Chapter');
    if (chapter) chapter.innerHTML = '<option value="">همهٔ درس‌ها</option>' + chapters(current.lessonId, current.resources).map(function (x) { return '<option value="' + esc(x) + '">درس ' + fa(x) + '</option>'; }).join('');
    var formats = document.getElementById('asl2Format');
    if (formats) {
      var unique = [];
      current.resources.forEach(function (r) { if (r.format && unique.indexOf(r.format) < 0) unique.push(r.format); });
      formats.innerHTML = '<option value="all">همهٔ قالب‌ها</option>' + unique.sort().map(function (x) { return '<option value="' + esc(x) + '">' + esc(x) + '</option>'; }).join('');
    }
    var diffs = document.getElementById('asl2Difficulty');
    if (diffs) {
      var ds = [];
      current.resources.forEach(function (r) { if (r.difficulty && ds.indexOf(r.difficulty) < 0) ds.push(r.difficulty); });
      diffs.innerHTML = '<option value="all">همهٔ سطح‌ها</option>' + ds.map(function (x) { return '<option value="' + esc(x) + '">' + esc(x) + '</option>'; }).join('');
      var wrap = diffs.closest('.asl2-filter'); if (wrap) wrap.hidden = ds.length < 2;
    }
  }
  function studySteps() {
    var order = [
      { type: 'video', title: '۱. مشاهدهٔ آموزش', text: 'ابتدا فیلم آموزشی درس را ببین و نکته‌برداری کن.' },
      { type: 'note', title: '۲. مرور جزوه', text: 'نکته‌ها و خلاصهٔ همان درس را مرور کن.' },
      { type: 'question-textbook', title: '۳. سؤالات متن کتاب', text: 'یادگیری خودت را با پرسش‌های متن بسنج.' },
      { type: 'question-first', title: '۴. آمادگی نوبت اول', text: 'نمونه‌سؤال‌های نوبت اول را بررسی کن.' },
      { type: 'question-second', title: '۵. آمادگی نوبت دوم', text: 'با آزمون‌های نوبت دوم جمع‌بندی کن.' },
      { type: 'book', title: 'کتاب درسی مرجع', text: 'برای مراجعه به متن رسمی کتاب از نسخهٔ PDF استفاده کن.' }
    ];
    var available = order.filter(function (x) {
      if (x.type === 'question-textbook') return questionGroupCount('textbook') > 0;
      if (x.type === 'question-first') return questionGroupCount('first-term') > 0;
      if (x.type === 'question-second') return questionGroupCount('second-term') > 0;
      return countType(x.type) > 0;
    });
    if (!available.length) available = [{ title: 'شروع مطالعه', text: 'با اولین منبع منتشرشده در این کتابخانه آغاز کن.' }];
    return available.map(function (x, i) {
      var n = x.type === 'question-textbook' ? questionGroupCount('textbook') : x.type === 'question-first' ? questionGroupCount('first-term') : x.type === 'question-second' ? questionGroupCount('second-term') : countType(x.type);
      return '<li><span class="asl2-step-no">' + fa(i + 1) + '</span><span><b>' + esc(x.title) + '</b><small>' + esc(x.text) + '</small></span><em>' + fa(n) + '</em></li>';
    }).join('');
  }
  function renderAdmin() {
    var host = document.getElementById('asl2Admin'); if (!host) return;
    if (!isAdmin()) { host.innerHTML = ''; return; }
    host.innerHTML = '<section class="asl2-admin" id="asl2AdminArea"><div class="asl2-admin-head"><div><small>مدیریت محتوای آموزشی</small><h2>مدیریت منابع این درس</h2><p>منبع را با اطلاعات کامل ثبت کن؛ سپس فایل انتشار را برای همهٔ دانش‌آموزان دریافت کن.</p></div><span>' + icon('clipboard') + '</span></div>' +
      '<form id="asl2ResourceForm" class="asl2-admin-form"><input type="hidden" name="editId" value="">' +
      '<label>عنوان منبع<input name="title" maxlength="160" required placeholder="مثلاً آموزش درس سوم: نسبت و تناسب"></label>' +
      '<label>نوع محتوا<select name="type"><option value="book">کتاب درسی</option><option value="note" selected>جزوه و خلاصه</option><option value="video">فیلم و آموزش</option><option value="question">سؤال و آزمون</option><option value="link">منابع تکمیلی</option></select></label>' +
      '<label>دستهٔ پرسش (برای نوع سؤال)<select name="questionGroup"><option value="textbook">سؤالات متن کتاب</option><option value="first-term">آزمون نوبت اول</option><option value="second-term">آزمون نوبت دوم</option></select></label>' +
      '<label>شماره درس / فصل<input name="chapter" maxlength="48" placeholder="مثلاً ۳"></label>' +
      '<label>زمان پیشنهادی (دقیقه)<input name="duration" type="number" min="1" max="600" placeholder="مثلاً ۱۵"></label>' +
      '<label>سطح دشواری<select name="difficulty"><option value="">مشخص نشده</option><option>آسان</option><option>متوسط</option><option>پیشرفته</option></select></label>' +
      '<label>قالب فایل<input name="format" maxlength="24" placeholder="PDF، ویدئو یا پیوند آموزشی…"></label>' +
      '<label class="asl2-wide">پیوند معتبر یا مسیر فایل<input name="url" required inputmode="url" placeholder="https://… یا assets/learning-library/...pdf"></label>' +
      '<label>منبع / مدرس<input name="source" maxlength="90" placeholder="مثلاً گروه آموزشی اترک"></label>' +
      '<label>برچسب‌ها<input name="tags" maxlength="180" placeholder="فصل اول، مرور، امتحان"></label>' +
      '<label class="asl2-wide">توضیح و هدف یادگیری<textarea name="description" rows="2" maxlength="420" placeholder="این منبع چه چیزی را پوشش می‌دهد؟"></textarea></label>' +
      '<label class="asl2-wide">دستاوردهای یادگیری<textarea name="learningGoals" rows="2" maxlength="420" placeholder="در پایان این منبع، دانش‌آموز می‌تواند…"></textarea></label>' +
      '<label class="asl2-wide">تصویر بندانگشتی (اختیاری)<input name="thumbnail" placeholder="assets/learning-library/cover.webp"></label>' +
      '<label class="asl2-check"><input name="featured" type="checkbox"> نمایش به‌عنوان منبع منتخب</label>' +
      '<div class="asl2-admin-actions"><button class="asl2-primary" type="submit" id="asl2SaveResource">ثبت منبع' + icon('arrow') + '</button><button class="asl2-secondary" type="button" data-asl2-act="cancel-edit">پاک‌کردن فرم</button><button class="asl2-secondary" type="button" data-asl2-act="export">دریافت فایل انتشار' + icon('download') + '</button></div></form>' +
      '<div class="asl2-admin-status" id="asl2AdminStatus" role="status">پیش‌نویس‌ها فقط در همین مرورگر ذخیره می‌شوند. برای انتشار عمومی، فایل خروجی را در مخزن GitHub جایگزین کن.</div></section>';
  }
  function render() {
    var host = current && current.mountElement && current.mountElement.nodeType === 1 && current.mountElement.isConnected
      ? current.mountElement
      : document.getElementById('mainAppContent');
    if (!host || !current) return;
    var id = current.lessonId, name = current.lessonName, level = subjectLevel(id), count = lessonCount(id, current.resources);
    host.innerHTML = '<section class="asl2-shell" dir="rtl" aria-label="کتابخانهٔ اختصاصی درس">' +
      '<header class="asl2-hero"><div class="asl2-hero-top"><button class="asl2-back" type="button" data-asl2-act="back">' + icon('arrow') + ' بازگشت به درس</button><span class="asl2-brand"><i></i> ATRAK LEARNING LIBRARY</span></div>' +
      '<div class="asl2-hero-main"><div class="asl2-hero-emblem">' + icon('book') + '<span>AT</span></div><div class="asl2-hero-copy"><span class="asl2-eyebrow">SUBJECT RESOURCE CENTRE</span><h1>کتابخانهٔ ' + esc(name) + '</h1><p>' + esc(level) + ' <b>·</b> فضای تخصصی یادگیری و منابع این درس</p></div></div>' +
      '<div class="asl2-hero-bottom"><div class="asl2-stats"><div><small>همهٔ منابع</small><b id="asl2Stat-total">۰</b></div><div><small>نشان‌شده‌ها</small><b id="asl2Stat-saved">۰</b></div><div><small>در حال مطالعه</small><b id="asl2Stat-reading">۰</b></div><div><small>تکمیل‌شده</small><b id="asl2Stat-done">۰</b></div></div>' +
      '<div class="asl2-progress-box"><div><span>پیشرفت یادگیری من</span><b id="asl2ProgressLabel">۰٪</b></div><i><em id="asl2ProgressFill"></em></i><small id="asl2ProgressDetail">هنوز مطالعه‌ای ثبت نشده است.</small></div></div></header>' +
      '<section class="asl2-direct-book-host" id="asl2DirectBook" aria-label="دسترسی مستقیم به کتاب درسی"></section>' +
      '<section class="asl2-exam-entry" aria-label="آزمون اختصاصی این کتاب"><div class="asl2-exam-entry-icon">' + icon('check') + '</div><div class="asl2-exam-entry-copy"><small>ATRAK QUESTION BANK</small><h2>' + (current.mountElement ? 'بانک پرسش‌های ' : 'آزمون از کتاب ') + esc(name) + '</h2><p>' + (current.mountElement ? 'پرسش‌های متن کتاب و مجموعه‌های نوبت اول و دوم همین درس را ببین.' : 'فصل و محدوده، تعداد سؤال، سطح دشواری، زمان و شیوهٔ اجرای آزمون را خودت انتخاب کن.') + '</p></div><button type="button" class="asl2-exam-entry-action" data-asl2-act="exam">' + (current.mountElement ? 'مشاهدهٔ بانک پرسش‌ها ' : 'ساخت آزمون از این کتاب ') + icon('arrow') + '</button></section>' +
      '<section class="asl2-continue" id="asl2Continue"></section>' +
      '<section class="asl2-categories-wrap"><div class="asl2-section-head"><div><small>EXPLORE THE LIBRARY</small><h2>قفسه‌های آموزشی</h2><p>ابتدا فیلم‌های آموزشی، سپس جزوه‌ها و بانک پرسش‌های هر نوبت را به‌ترتیب دنبال کن.</p></div><span>' + fa(current.resources.length) + ' منبع ثبت‌شده</span></div><div class="asl2-categories" id="asl2Categories"></div></section>' +
      '<section class="asl3-question-bank" aria-label="بانک پرسش‌ها و آزمون‌ها" id="asl3QuestionBank"><div id="asl2QuestionGroups"></div></section>' +
      '<nav class="asl2-status-tabs" aria-label="فیلتر وضعیت منابع"><button type="button" data-asl2-status="all" class="is-active" aria-pressed="true">همهٔ منابع</button><button type="button" data-asl2-status="reading" aria-pressed="false">در حال مطالعه</button><button type="button" data-asl2-status="completed" aria-pressed="false">تکمیل‌شده‌ها</button><button type="button" data-asl2-status="saved" aria-pressed="false">نشان‌شده‌های من</button></nav>' +
      '<section class="asl2-workspace"><div class="asl2-toolbar"><label class="asl2-search"><span>' + icon('search') + '</span><input id="asl2Search" type="search" placeholder="جست‌وجو در عنوان، توضیحات و برچسب‌ها…" autocomplete="off"><kbd>/</kbd></label>' +
      '<label class="asl2-filter"><span>' + icon('calendar') + '</span><select id="asl2Chapter" aria-label="فیلتر درس یا فصل"><option value="">همهٔ درس‌ها</option></select></label>' +
      '<label class="asl2-filter"><span>' + icon('filter') + '</span><select id="asl2Format" aria-label="قالب محتوا"><option value="all">همهٔ قالب‌ها</option></select></label>' +
      '<label class="asl2-filter"><span>' + icon('target') + '</span><select id="asl2Difficulty" aria-label="سطح دشواری"><option value="all">همهٔ سطح‌ها</option></select></label>' +
      '<label class="asl2-sort"><select id="asl2Sort" aria-label="مرتب‌سازی"><option value="featured">پیشنهادی</option><option value="newest">جدیدترین</option><option value="chapter">ترتیب درس</option><option value="title">عنوان</option><option value="duration">زمان مطالعه</option></select></label>' +
      '<div class="asl2-view-toggle"><button type="button" data-asl2-view="grid" class="is-active" aria-label="نمای شبکه‌ای" aria-pressed="true">' + icon('grid') + '</button><button type="button" data-asl2-view="list" aria-label="نمای فهرستی" aria-pressed="false">' + icon('list') + '</button></div><button type="button" id="asl2Clear" class="asl2-clear" data-asl2-act="clear" hidden>حذف فیلترها</button></div>' +
      '<div class="asl2-tags-filter" id="asl2TagsFilter"></div>' +
      '<div class="asl2-results-head"><div><h2 id="asl2ResultsTitle">همهٔ منابع آموزشی</h2><p id="asl2ResultCount">' + fa(current.resources.length) + ' منبع</p></div><span class="asl2-results-note">برای دیدن جزئیات، هر منبع را انتخاب کن.</span></div>' +
      '<div class="asl2-resource-grid" id="asl2ResourceGrid"></div></section>' +
      '<section class="asl2-lower-grid"><div class="asl2-panel"><div class="asl2-section-head compact"><div><small>COURSE MAP</small><h2>نقشهٔ درس‌ها</h2><p>میزان پیشرفت هر درس را دنبال کن.</p></div></div><div class="asl2-chapter-list" id="asl2Chapters"></div></div>' +
      '<aside class="asl2-side"><section class="asl2-panel"><div class="asl2-section-head compact"><div><small>STUDY PLAN</small><h2>مسیر پیشنهادی یادگیری</h2></div></div><ol class="asl2-study-steps">' + studySteps() + '</ol></section>' +
      '<section class="asl2-panel"><div class="asl2-section-head compact"><div><small>RECENT ACTIVITY</small><h2>آخرین فعالیت‌ها</h2></div></div><div id="asl2Recent"></div></section></aside></section>' +
      '<div id="asl2Admin"></div><footer class="asl2-footer"><span>ATRAK · LEARNING LIBRARY</span><span>کتابخانهٔ اختصاصی ' + esc(name) + ' · منابع آموزشی مدرسه اترک</span></footer>' +
      '</section>';
    /*
     * The global entrance observer hides newly injected top-level sections until
     * they intersect the viewport.  A lesson library replaces the whole main
     * view, so it must be visible immediately (especially on mobile, where the
     * browser may not dispatch the first observer update until a scroll).
     */
    var libraryRoot = host.querySelector('.asl2-shell');
    if (libraryRoot) {
      libraryRoot.classList.add('atrak-in-view');
      libraryRoot.style.setProperty('display', 'block', 'important');
      libraryRoot.style.setProperty('visibility', 'visible', 'important');
      libraryRoot.style.setProperty('opacity', '1', 'important');
      libraryRoot.style.setProperty('transform', 'none', 'important');
    }
    renderCategory(); buildFilterOptions(); renderTagsFilter(); renderQuestionGroups(); renderResources(); updateStats(); renderRecent(); renderDirectBook(); renderContinue(); renderChapters(); renderAdmin();
    if (!current.mountElement) {
      try { if (typeof state !== 'undefined' && state) state.currentView = 'subject-library'; } catch (e) {}
      try { if (typeof updateBreadcrumbs === 'function') updateBreadcrumbs(); } catch (e) {}
      /* Do not leave the new view below the previous page's scroll position. */
      window.scrollTo(0, 0);
    } else {
      var scrollHost = current.mountElement.closest('.atrak-ext-dashboard-content');
      if (scrollHost) scrollHost.scrollTop = 0;
    }
  }
  function renderTagsFilter() {
    var host = document.getElementById('asl2TagsFilter'); if (!host) return;
    var tags = getTags();
    host.innerHTML = tags.length ? '<span>موضوعات پرتکرار:</span>' + tags.map(function (tag) { return '<button type="button" data-asl2-tag="' + esc(tag) + '">' + esc(tag) + '</button>'; }).join('') : '';
  }
  function refreshView() {
    renderResources(); updateStats(); renderDirectBook(); renderContinue(); renderRecent(); renderChapters();
  }
  function setStatus(s) { current.status = s; renderTabs(); renderResources(); }
  function clearFilters() {
    current.category = ALL; current.questionGroup = ''; current.chapter = ''; current.format = ALL; current.difficulty = ALL; current.status = 'all'; current.query = ''; current.sort = 'featured';
    ['asl2Search', 'asl2Chapter', 'asl2Format', 'asl2Difficulty', 'asl2Sort'].forEach(function (id) { var el = document.getElementById(id); if (el) el.value = id === 'asl2Chapter' ? '' : (id === 'asl2Sort' ? 'featured' : 'all'); });
    var search = document.getElementById('asl2Search'); if (search) search.value = '';
    document.querySelectorAll('[data-asl2-category]').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-asl2-category') === ALL); });
    refreshView();
  }
  function markRecent(r) {
    var p = personal(); p.recent = p.recent.filter(function (x) { return !(x.id === r.id && x.lessonId === current.lessonId); });
    p.recent.unshift({ id: r.id, title: r.title, lessonId: current.lessonId, when: 'آخرین بازدید', timestamp: new Date().toISOString() });
    p.recent = p.recent.slice(0, 40);
    if (p.completed.indexOf(r.id) < 0 && p.inProgress.indexOf(r.id) < 0) p.inProgress.unshift(r.id);
    p.inProgress = p.inProgress.slice(0, 200);
    writeJSON(PERSONAL_KEY, p);
  }
  function toggleFavorite(id) {
    var p = personal(), ix = p.favorites.indexOf(id);
    if (ix >= 0) p.favorites.splice(ix, 1); else p.favorites.unshift(id);
    p.favorites = p.favorites.slice(0, 500); writeJSON(PERSONAL_KEY, p); refreshView();
  }
  function toggleComplete(id) {
    var p = personal(), ix = p.completed.indexOf(id);
    if (ix >= 0) { p.completed.splice(ix, 1); if (p.inProgress.indexOf(id) < 0) p.inProgress.unshift(id); }
    else { p.completed.unshift(id); p.inProgress = p.inProgress.filter(function (x) { return x !== id; }); }
    p.completed = p.completed.slice(0, 500); writeJSON(PERSONAL_KEY, p); refreshView();
  }
  function safeResource(id) { return current && current.resources.find(function (r) { return String(r.id) === String(id); }); }
  function youtubeEmbed(url) {
    var m = String(url || '').match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
    return m ? 'https://www.youtube-nocookie.com/embed/' + m[1] : '';
  }
  function drivePreview(url) {
    var m = String(url || '').match(/drive\.google\.com\/file\/d\/([^/]+)/i);
    return m ? 'https://drive.google.com/file/d/' + m[1] + '/preview' : url;
  }
  function ensurePreview() {
    var modal = document.getElementById('asl2PreviewModal');
    if (modal) return modal;
    modal = document.createElement('div'); modal.id = 'asl2PreviewModal'; modal.className = 'asl2-preview-modal';
    modal.innerHTML = '<div class="asl2-preview-backdrop" data-asl2-act="close-preview"></div><section class="asl2-preview-window" role="dialog" aria-modal="true" aria-labelledby="asl2PreviewTitle"><header><b id="asl2PreviewTitle">پیش‌نمایش منبع</b><button type="button" data-asl2-act="close-preview" aria-label="بستن">×</button></header><iframe id="asl2PreviewFrame" title="پیش‌نمایش منبع" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="fullscreen; autoplay; encrypted-media" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe><footer><span>اگر پیش‌نمایش در دسترس نیست، منبع را جداگانه باز کن.</span><a id="asl2PreviewExternal" target="_blank" rel="noopener noreferrer">باز کردن در برگهٔ جدید ↗</a></footer></section>';
    document.body.appendChild(modal); return modal;
  }
  function openPreview(r) {
    var modal = ensurePreview(), frame = modal.querySelector('#asl2PreviewFrame');
    var url = safeUrl(r.url), embed = youtubeEmbed(url), source = embed || (/drive\.google\.com\/file/i.test(url) ? drivePreview(url) : url);
    modal.querySelector('#asl2PreviewTitle').textContent = r.title || 'پیش‌نمایش منبع';
    modal.querySelector('#asl2PreviewExternal').href = url; frame.src = source;
    modal.classList.add('is-open'); document.body.classList.add('asl2-modal-open');
  }
  function closePreview() {
    var modal = document.getElementById('asl2PreviewModal'); if (!modal) return;
    modal.classList.remove('is-open'); var frame = modal.querySelector('iframe'); if (frame) frame.src = 'about:blank';
    if (!document.querySelector('.asl2-detail-modal.is-open')) document.body.classList.remove('asl2-modal-open');
  }
  function openResource(r) {
    if (!r || !current) return;
    markRecent(r); refreshView();
    if (r.action === 'videos') { current.category = 'video'; current.questionGroup = ''; renderCategory(); renderResources(); return; }
    if (r.action === 'questions') { current.category = 'question'; current.questionGroup = ''; renderCategory(); renderResources(); var bank = document.getElementById('asl3QuestionBank'); if (bank) bank.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    var url = safeUrl(r.url);
    // All video sources, including plain YouTube links, use the dedicated reader page.
    var directVideoUrl = /\.(mp4|webm|ogg|mov|m4v)(?:[?#]|$)/i.test(url || '');
    if (r.type === 'video' || r.format === 'ویدئو' || /aparat\.com\/video\/video\/embed/i.test(url || '') || youtubeEmbed(url) || directVideoUrl) {
      if (url) openStandaloneReader('video', r);
      return;
    }
    var dedicatedPage = safeResourcePage(r.pageUrl || '');
    if (dedicatedPage) {
      if (current.mountElement) window.open(dedicatedPage, '_blank', 'noopener,noreferrer');
      else window.location.assign(dedicatedPage);
      return;
    }
    if (r.action === 'question-item' || r.type === 'question') {
      if (current.mountElement) showQuestionReader(r);
      else openStandaloneReader('question', r);
      return;
    }
    if (!url) return;
    if (r.officialDirect) {
      var download = document.createElement('a');
      download.href = url; download.download = bookFilename(r); download.rel = 'noopener';
      download.setAttribute('type', 'application/pdf'); download.style.display = 'none';
      document.body.appendChild(download); download.click(); download.remove();
      return;
    }
    if (r.type === 'video' || r.format === 'ویدئو' || /aparat\.com\/video\/video\/embed/i.test(url) || r.format === 'PDF' || /\.pdf(?:[?#]|$)|drive\.google\.com\/file/i.test(url) || youtubeEmbed(url)) openPreview(r);
    else window.open(url, '_blank', 'noopener,noreferrer');
  }
  function ensureQuestionReader() {
    var modal = document.getElementById('asl2QuestionModal');
    if (modal) return modal;
    modal = document.createElement('div'); modal.id = 'asl2QuestionModal'; modal.className = 'asl3-question-modal';
    modal.innerHTML = '<div class="asl3-question-backdrop" data-asl2-act="close-question"></div><section class="asl3-question-window" role="dialog" aria-modal="true" aria-labelledby="asl3QuestionTitle"><header><div><small>ATRAK QUESTION BANK</small><b>نمایش پرسش</b></div><button type="button" data-asl2-act="close-question" aria-label="بستن">×</button></header><div id="asl3QuestionBody" class="asl3-question-body"></div></section>';
    document.body.appendChild(modal); return modal;
  }
  function showQuestionReader(r) {
    if (!r) return;
    var modal = ensureQuestionReader();
    var text = r.questionText || r.description || 'متن سؤال ثبت نشده است.';
    var choices = Array.isArray(r.questionChoices) ? r.questionChoices : [];
    var body = '<div class="asl3-question-meta"><span>' + esc(questionGroupLabel(r.questionGroup || 'textbook')) + '</span>' + (r.chapter ? '<span>درس ' + fa(r.chapter) + '</span>' : '') + '</div>' +
      '<h2 id="asl3QuestionTitle">' + esc(r.title || 'سؤال آموزشی') + '</h2><div class="asl3-question-text">' + esc(text).replace(/\n/g, '<br>') + '</div>' +
      (choices.length ? '<ol class="asl3-question-choices">' + choices.map(function (choice) { return '<li>' + esc(choice) + '</li>'; }).join('') + '</ol>' : '') +
      (r.questionAnswer ? '<details class="asl3-question-answer"><summary>مشاهدهٔ پاسخ</summary><div>' + esc(r.questionAnswer).replace(/\n/g, '<br>') + '</div></details>' : '') +
      (r.questionExplanation ? '<details class="asl3-question-answer"><summary>توضیح تکمیلی</summary><div>' + esc(r.questionExplanation).replace(/\n/g, '<br>') + '</div></details>' : '') +
      '<div class="asl3-question-actions"><button type="button" class="asl2-secondary" data-asl2-act="copy-question" data-asl2-id="' + esc(r.id) + '">کپی متن سؤال</button><button type="button" class="asl2-primary" data-asl2-act="complete" data-asl2-id="' + esc(r.id) + '">' + (personal().completed.indexOf(r.id) >= 0 ? 'لغو وضعیت تکمیل' : 'علامت‌گذاری به‌عنوان انجام‌شده') + '</button></div><p class="asl3-question-status" id="asl3QuestionStatus" role="status" aria-live="polite"></p>';
    modal.querySelector('#asl3QuestionBody').innerHTML = body;
    modal.classList.add('is-open'); document.body.classList.add('asl2-modal-open');
    var close = modal.querySelector('[data-asl2-act="close-question"]'); if (close) close.focus();
  }
  function closeQuestionReader() {
    var modal = document.getElementById('asl2QuestionModal'); if (!modal) return;
    modal.classList.remove('is-open');
    if (!document.querySelector('.asl2-preview-modal.is-open') && !document.querySelector('.asl2-detail-modal.is-open')) document.body.classList.remove('asl2-modal-open');
  }
  function copyQuestion(r) {
    var value = [r.title || '', r.questionText || r.description || '', r.questionAnswer ? 'پاسخ: ' + r.questionAnswer : '', r.questionExplanation ? 'توضیح: ' + r.questionExplanation : ''].filter(Boolean).join('\n\n');
    function fallbackCopy() {
      var t = document.createElement('textarea'); t.value = value; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); var info = document.getElementById('asl3QuestionStatus'); if (info) info.textContent = 'متن پرسش کپی شد.'; } catch (e) { var info2 = document.getElementById('asl3QuestionStatus'); if (info2) info2.textContent = 'کپی خودکار در این مرورگر در دسترس نیست.'; }
      t.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(value).then(function () { var info = document.getElementById('asl3QuestionStatus'); if (info) info.textContent = 'متن پرسش کپی شد.'; }).catch(fallbackCopy);
    else fallbackCopy();
  }
  function ensureDetails() {
    var modal = document.getElementById('asl2DetailModal');
    if (modal) return modal;
    modal = document.createElement('div'); modal.id = 'asl2DetailModal'; modal.className = 'asl2-detail-modal';
    modal.innerHTML = '<div class="asl2-detail-backdrop" data-asl2-act="close-details"></div><section class="asl2-detail-window" role="dialog" aria-modal="true" aria-labelledby="asl2DetailTitle"><header><div><small>RESOURCE DETAILS</small><b>مشخصات منبع</b></div><button type="button" data-asl2-act="close-details" aria-label="بستن">×</button></header><div id="asl2DetailBody" class="asl2-detail-body"></div></section>';
    document.body.appendChild(modal); return modal;
  }
  function showDetails(r) {
    if (!r) return;
    focusReturn = document.activeElement;
    var modal = ensureDetails(), p = personal(), t = resourceType(r), note = p.notes[r.id] || '';
    var tags = Array.isArray(r.tags) ? r.tags : [];
    modal.querySelector('#asl2DetailBody').innerHTML = '<div class="asl2-detail-type asl2-' + t.color + '">' + icon(t.icon) + '<span>' + esc(t.label) + '</span>' + (r.format ? '<small>' + esc(r.format) + '</small>' : '') + '</div><h2 id="asl2DetailTitle">' + esc(r.title) + '</h2><p class="asl2-detail-description">' + esc(r.description || 'توضیحات تکمیلی برای این منبع ثبت نشده است.') + '</p>' +
      '<div class="asl2-detail-facts">' + (r.chapter ? '<span><small>درس / فصل</small><b>' + fa(r.chapter) + '</b></span>' : '') + (durationLabel(r) ? '<span><small>زمان پیشنهادی</small><b>' + durationLabel(r) + '</b></span>' : '') + (r.difficulty ? '<span><small>سطح</small><b>' + esc(r.difficulty) + '</b></span>' : '') + (r.source ? '<span><small>منبع</small><b>' + esc(r.source) + '</b></span>' : '') + '</div>' +
      (r.questionText ? '<section class="asl3-question-inline"><b>متن پرسش</b><p>' + esc(r.questionText) + '</p>' + (r.questionAnswer ? '<p><strong>پاسخ:</strong> ' + esc(r.questionAnswer) + '</p>' : '') + '</section>' : '') +
      (r.learningGoals ? '<section class="asl2-goals"><b>' + icon('target') + ' دستاوردهای یادگیری</b><p>' + esc(r.learningGoals) + '</p></section>' : '') +
      (r.officialDirect ? '<section class="asl2-official-detail"><b>مشخصات نسخهٔ رسمی</b><p>کد کتاب: ' + esc(r.bookCode) + ' · پایه: ' + esc(r.bookGrade) + ' · سال چاپ: ' + esc(r.bookYear) + '</p></section>' : '') +
      (tags.length ? '<div class="asl2-tags asl2-detail-tags">' + tags.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
      '<label class="asl2-personal-note">یادداشت شخصی من<textarea id="asl2PersonalNote" rows="3" maxlength="1000" placeholder="نکته‌ای که می‌خواهی بعداً به خاطر بیاوری…">' + esc(note) + '</textarea></label><div class="asl2-detail-actions">' + (r.officialDirect ? '<a class="asl2-primary asl2-book-download" href="' + esc(safeUrl(r.url)) + '" download="' + esc(bookFilename(r)) + '" type="application/pdf">دانلود کتاب' + icon('download') + '</a>' : '<button class="asl2-primary" type="button" data-asl2-act="open" data-asl2-id="' + esc(r.id) + '">باز کردن منبع' + icon('arrow') + '</button>') + '<button class="asl2-secondary" type="button" data-asl2-act="save-note" data-asl2-id="' + esc(r.id) + '">ذخیرهٔ یادداشت</button><button class="asl2-secondary" type="button" data-asl2-act="favorite" data-asl2-id="' + esc(r.id) + '">' + (p.favorites.indexOf(r.id) >= 0 ? 'حذف از نشان‌شده‌ها' : 'نشان‌کردن منبع') + '</button><button class="asl2-secondary" type="button" data-asl2-act="complete" data-asl2-id="' + esc(r.id) + '">' + (p.completed.indexOf(r.id) >= 0 ? 'لغو مطالعه‌شده' : 'علامت مطالعه‌شده') + '</button></div><p class="asl2-note-status" id="asl2NoteStatus" role="status"></p>';
    modal.classList.add('is-open'); document.body.classList.add('asl2-modal-open');
    var close = modal.querySelector('[data-asl2-act="close-details"]');
    var first = modal.querySelector('#asl2PersonalNote'); if (first) first.focus();
  }
  function closeDetails() {
    var modal = document.getElementById('asl2DetailModal'); if (!modal) return;
    modal.classList.remove('is-open');
    if (!document.querySelector('.asl2-preview-modal.is-open')) document.body.classList.remove('asl2-modal-open');
    if (focusReturn && typeof focusReturn.focus === 'function') focusReturn.focus();
  }
  function saveNote(id) {
    var box = document.getElementById('asl2PersonalNote'); if (!box) return;
    var p = personal(), text = box.value.trim();
    if (text) p.notes[id] = text; else delete p.notes[id];
    var ok = writeJSON(PERSONAL_KEY, p), status = document.getElementById('asl2NoteStatus');
    if (status) status.textContent = ok ? 'یادداشت روی همین دستگاه ذخیره شد.' : 'ذخیره‌سازی مرورگر در دسترس نیست؛ فضای محلی را بررسی کن.';
  }
  function status(message, error) {
    var el = document.getElementById('asl2AdminStatus'); if (!el) return;
    el.textContent = message; el.classList.toggle('is-error', !!error);
  }
  function resetAdminForm() {
    var form = document.getElementById('asl2ResourceForm'); if (!form) return;
    form.reset(); form.elements.editId.value = '';
    var button = document.getElementById('asl2SaveResource'); if (button) button.innerHTML = 'ثبت منبع' + icon('arrow');
  }
  function saveResource(form) {
    if (!current || !isAdmin()) return;
    var f = new FormData(form), title = String(f.get('title') || '').trim(), url = safeUrl(f.get('url'));
    if (!title || !url) { status('عنوان و پیوند معتبر وارد کن. پیوند فقط می‌تواند http(s) یا مسیر نسبی داخل پروژه باشد.', true); return; }
    var type = String(f.get('type') || 'note'); if (!TYPES[type] || type === 'audio' || type === 'worksheet') type = 'link';
    var local = localData(); if (!Array.isArray(local[current.lessonId])) local[current.lessonId] = [];
    var editId = String(f.get('editId') || '');
    var item = {
      id: editId || ('admin-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7)),
      title: title, type: type, chapter: String(f.get('chapter') || '').trim(), url: url,
      description: String(f.get('description') || '').trim(), learningGoals: String(f.get('learningGoals') || '').trim(),
      duration: Math.max(0, Math.min(600, Number(f.get('duration') || 0))), difficulty: String(f.get('difficulty') || ''),
      format: String(f.get('format') || '').trim() || detectFormat(url), source: String(f.get('source') || '').trim() || 'افزوده‌شده توسط مدیریت',
      questionGroup: type === 'question' ? String(f.get('questionGroup') || 'textbook') : '',
      tags: String(f.get('tags') || '').split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 12),
      thumbnail: safeUrl(f.get('thumbnail') || ''), featured: f.get('featured') === 'on',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    };
    var index = local[current.lessonId].findIndex(function (r) { return r && r.id === editId; });
    if (index >= 0) { item.createdAt = local[current.lessonId][index].createdAt || item.createdAt; local[current.lessonId][index] = item; }
    else local[current.lessonId].unshift(item);
    if (!writeJSON(LOCAL_KEY, local)) { status('فضای ذخیره‌سازی مرورگر کافی نیست. حجم تصویر یا تعداد پیش‌نویس‌ها را کاهش بده.', true); return; }
    rebuildCurrentResources();
    resetAdminForm(); renderCategory(); buildFilterOptions(); renderTagsFilter(); refreshView(); renderResources();
    status(editId ? 'تغییرات منبع در پیش‌نویس همین مرورگر ذخیره شد.' : 'منبع با موفقیت به کتابخانه اضافه شد. برای نمایش عمومی، فایل انتشار را دریافت کن.', false);
  }
  function detectFormat(url) {
    if (/\.pdf(?:[?#]|$)|drive\.google\.com\/file/i.test(url)) return 'PDF';
    if (/youtube\.com|youtu\.be|\.mp4(?:[?#]|$)|\.webm(?:[?#]|$)/i.test(url)) return 'ویدئو';
    if (/\.docx?(?:[?#]|$)/i.test(url)) return 'Word';
    if (/\.pptx?(?:[?#]|$)/i.test(url)) return 'PowerPoint';
    if (/\.(?:mp3|m4a|wav|ogg)(?:[?#]|$)/i.test(url)) return 'صوت';
    return 'پیوند';
  }
  function editResource(r) {
    if (!r || !isAdmin() || !isLocal(r)) return;
    var form = document.getElementById('asl2ResourceForm'); if (!form) return;
    var fields = ['title', 'type', 'questionGroup', 'chapter', 'duration', 'difficulty', 'format', 'url', 'source', 'description', 'learningGoals', 'thumbnail'];
    fields.forEach(function (key) { if (form.elements[key]) form.elements[key].value = r[key] == null ? '' : (Array.isArray(r[key]) ? r[key].join('، ') : r[key]); });
    form.elements.tags.value = Array.isArray(r.tags) ? r.tags.join('، ') : '';
    form.elements.featured.checked = !!r.featured; form.elements.editId.value = r.id;
    var button = document.getElementById('asl2SaveResource'); if (button) button.innerHTML = 'ذخیرهٔ تغییرات' + icon('check');
    var area = document.getElementById('asl2AdminArea'); if (area) area.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var title = form.elements.title; if (title) title.focus();
  }
  function deleteResource(id) {
    if (!isAdmin() || !current) return;
    var local = localData(), rows = local[current.lessonId]; if (!Array.isArray(rows)) return;
    local[current.lessonId] = rows.filter(function (r) { return r && r.id !== id; });
    writeJSON(LOCAL_KEY, local); rebuildCurrentResources();
    renderCategory(); buildFilterOptions(); renderTagsFilter(); refreshView(); renderResources(); status('منبع از پیش‌نویس محلی حذف شد. نسخهٔ منتشرشده تا زمان انتشار فایل جدید تغییری نمی‌کند.', false);
  }
  function exportData() {
    if (!isAdmin()) return;
    var data = JSON.parse(JSON.stringify(window.ATRAK_SUBJECT_LIBRARY_DATA || {})), local = localData();
    Object.keys(local).forEach(function (lessonId) {
      if (!Array.isArray(local[lessonId])) return;
      var old = data[lessonId], merged = Array.isArray(old) ? old.slice() : (old && Array.isArray(old.resources) ? old.resources.slice() : []);
      local[lessonId].forEach(function (item) { var i = merged.findIndex(function (x) { return x && x.id === item.id; }); if (i >= 0) merged[i] = item; else merged.push(item); });
      data[lessonId] = merged;
    });
    var text = '/* Atrak Subject Library Pro — published resources. */\nwindow.ATRAK_SUBJECT_LIBRARY_DATA = ' + JSON.stringify(data, null, 2) + ';\n';
    var url = URL.createObjectURL(new Blob([text], { type: 'text/javascript;charset=utf-8' }));
    var a = document.createElement('a'); a.href = url; a.download = 'atrak-subject-library-data.js'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    status('فایل انتشار آماده شد؛ آن را جایگزین js/atrak-subject-library-data.js کن و همراه فایل‌های منبع در GitHub بارگذاری کن.', false);
  }
  function backToLesson() {
    if (!current) return;
    var onBack = current.onBack;
    if (typeof onBack === 'function') {
      current = null;
      try { onBack(); } catch (error) { console.error('[Atrak Library] Embedded back handler failed:', error); }
      return;
    }
    var id = current.lessonId; current = null;
    var parent = '';
    var middle = id.match(/^(m1-p[789])-lesson\d+$/); if (middle) parent = middle[1];
    var senior = id.match(/^(m2-p(?:10|11|12)-(?:riazi|tajrobi|ensani))-/); if (senior) parent = senior[1];
    if (parent && typeof window.navigateTo === 'function') { window.navigateTo(parent); return; }
    if (typeof window.navigateTo === 'function') window.navigateTo(id);
    else if (typeof window.showLessonContent === 'function') window.showLessonContent(window.currentLessonName || 'درس', id);
  }

  function selectLibrarySection(category, questionGroup, scrollToResults, chapterValue) {
    if (!current) return false;
    var allowed = Object.prototype.hasOwnProperty.call(TYPES, category) || category === ALL;
    if (!allowed) category = ALL;
    current.category = category || ALL;
    current.questionGroup = current.category === 'question' ? (questionGroup || '') : '';
    current.status = 'all';
    current.chapter = chapterValue ? String(chapterValue) : '';
    current.format = ALL;
    current.difficulty = ALL;
    current.query = '';
    var search = document.getElementById('asl2Search'); if (search) search.value = '';
    var chapter = document.getElementById('asl2Chapter'); if (chapter) chapter.value = current.chapter;
    var format = document.getElementById('asl2Format'); if (format) format.value = ALL;
    var difficulty = document.getElementById('asl2Difficulty'); if (difficulty) difficulty.value = ALL;
    var statusSelect = document.getElementById('asl2Sort'); if (statusSelect) statusSelect.value = current.sort || 'featured';
    renderCategory(); buildFilterOptions();
    var chapterControl = document.getElementById('asl2Chapter'); if (chapterControl && current.chapter) chapterControl.value = current.chapter;
    renderTagsFilter(); renderQuestionGroups(); renderTabs();
    renderResources(); updateStats(); renderContinue(); renderRecent(); renderChapters();
    if (scrollToResults !== false) {
      var target = current.category === 'question' && !current.questionGroup ? document.getElementById('asl3QuestionBank') : document.querySelector('.asl2-workspace');
      if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    return true;
  }
  function openLibrarySection(lessonId, lessonName, category, questionGroup, options) {
    options = options || {};
    openLibrary(lessonId, lessonName, options);
    if (category) selectLibrarySection(category, questionGroup, true, options.chapter || '');
  }
  function canonicalLibraryQuestionGroup(value) {
    var group = String(value || '').trim();
    if (/^(firstTerm|first_term|first-term)$/i.test(group)) return 'first-term';
    if (/^(secondTerm|second_term|second-term)$/i.test(group)) return 'second-term';
    return 'textbook';
  }

  function openLibrary(lessonId, lessonName, options) {
    options = options || {};
    lessonId = String(lessonId || window.currentLessonId || '').trim();
    lessonName = String(lessonName || window.currentLessonName || 'درس').trim();
    if (!lessonId) return;
    window.currentLessonId = lessonId; window.currentLessonName = lessonName;
    current = { lessonId: lessonId, lessonName: lessonName, category: ALL, questionGroup: '', chapter: String(options.chapter || ''), questionSourceId: String(options.questionSourceId || ''), format: ALL, difficulty: ALL, status: 'all', query: '', sort: 'featured', view: 'grid', questionResources: [], questionsLoading: true, resources: getResources(lessonId, lessonName), mountElement: options.mountElement && options.mountElement.nodeType === 1 ? options.mountElement : null, onBack: typeof options.onBack === 'function' ? options.onBack : null, onExam: typeof options.onExam === 'function' ? options.onExam : null };
    render();
    var sequence = ++questionLoadSequence;
    renderQuestionGroups();
    loadIntegratedQuestions(lessonId, lessonName, sequence, current.questionSourceId);
  }

  document.addEventListener('click', function (event) {
    var el = event.target && event.target.closest ? event.target.closest('[data-asl2-act], [data-asl2-category], [data-asl2-status], [data-asl2-view], [data-asl2-tag], [data-asl2-qcat]') : null;
    if (!el || !current) return;
    if (el.hasAttribute('data-asl2-qcat')) {
      current.category = 'question'; current.questionGroup = el.getAttribute('data-asl2-qcat') || ''; current.status = 'all'; current.chapter = ''; current.format = ALL; current.difficulty = ALL;
      var chFilter = document.getElementById('asl2Chapter'); if (chFilter) chFilter.value = '';
      var formatFilter = document.getElementById('asl2Format'); if (formatFilter) formatFilter.value = ALL;
      var difficultyFilter = document.getElementById('asl2Difficulty'); if (difficultyFilter) difficultyFilter.value = ALL;
      renderCategory(); renderTabs(); renderQuestionGroups(); renderResources();
      var workspace = document.querySelector('.asl2-workspace'); if (workspace) workspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (el.hasAttribute('data-asl2-category')) {
      current.category = el.getAttribute('data-asl2-category'); current.questionGroup = ''; current.status = 'all';
      renderCategory(); renderResources();
      if (current.category === 'question') { var questionBank = document.getElementById('asl3QuestionBank'); if (questionBank) questionBank.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      return;
    }
    if (el.hasAttribute('data-asl2-status')) { setStatus(el.getAttribute('data-asl2-status')); return; }
    if (el.hasAttribute('data-asl2-view')) {
      current.view = el.getAttribute('data-asl2-view'); document.querySelectorAll('[data-asl2-view]').forEach(function (b) { b.classList.toggle('is-active', b === el); b.setAttribute('aria-pressed', b === el ? 'true' : 'false'); }); renderResources(); return;
    }
    if (el.hasAttribute('data-asl2-tag')) {
      var search = document.getElementById('asl2Search'); if (search) { search.value = el.getAttribute('data-asl2-tag'); current.query = search.value; renderResources(); } return;
    }
    var act = el.getAttribute('data-asl2-act'), id = el.getAttribute('data-asl2-id'), r = id ? safeResource(id) : null;
    if (act === 'back') backToLesson();
    else if (act === 'exam') {
      if (current.onExam) { try { current.onExam(current.lessonId, current.lessonName, current.chapter); } catch (error) { console.error('[Atrak Library] Embedded exam handler failed:', error); } }
      else if (typeof window.atrakOpenExamForBook === 'function') window.atrakOpenExamForBook(current.lessonId, current.lessonName, current.chapter);
      else if (typeof window.navigateTo === 'function') window.navigateTo('exam-center');
    }
    else if (act === 'open' || act === 'recent') { if (!r) return; closeDetails(); openResource(r); }
    else if (act === 'details') showDetails(r);
    else if (act === 'favorite') { if (r) { toggleFavorite(r.id); if (document.getElementById('asl2DetailModal') && document.getElementById('asl2DetailModal').classList.contains('is-open')) showDetails(r); } }
    else if (act === 'complete') { if (r) { toggleComplete(r.id); if (document.getElementById('asl2DetailModal') && document.getElementById('asl2DetailModal').classList.contains('is-open')) showDetails(r); var qDone = document.querySelector('#asl2QuestionModal [data-asl2-act="complete"]'); if (qDone && r.action === 'question-item') qDone.textContent = personal().completed.indexOf(r.id) >= 0 ? 'لغو وضعیت تکمیل' : 'علامت‌گذاری به‌عنوان انجام‌شده'; } }
    else if (act === 'chapter') {
      current.chapter = el.getAttribute('data-asl2-chapter') || ''; current.status = 'all'; current.category = ALL; current.questionGroup = '';
      var chapter = document.getElementById('asl2Chapter'); if (chapter) chapter.value = current.chapter;
      document.querySelectorAll('[data-asl2-category]').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-asl2-category') === ALL); });
      setStatus('all'); renderResources(); var section = document.querySelector('.asl2-workspace'); if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    else if (act === 'clear') clearFilters();
    else if (act === 'show-admin') { var admin = document.getElementById('asl2AdminArea'); if (admin) admin.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    else if (act === 'close-preview') closePreview();
    else if (act === 'close-details') closeDetails();
    else if (act === 'close-question') closeQuestionReader();
    else if (act === 'copy-question') { if (r) copyQuestion(r); }
    else if (act === 'save-note') saveNote(id);
    else if (act === 'export') exportData();
    else if (act === 'cancel-edit') resetAdminForm();
    else if (act === 'edit') editResource(r);
    else if (act === 'delete') { if (r && window.confirm('این منبع از پیش‌نویس محلی حذف شود؟')) deleteResource(r.id); }
  });
  document.addEventListener('submit', function (event) {
    if (event.target && event.target.id === 'asl2ResourceForm') { event.preventDefault(); saveResource(event.target); }
  });
  document.addEventListener('input', function (event) {
    if (!current || !event.target) return;
    if (event.target.id === 'asl2Search') { current.query = event.target.value || ''; renderResources(); }
  });
  document.addEventListener('change', function (event) {
    if (!current || !event.target) return;
    if (event.target.id === 'asl2Chapter') current.chapter = event.target.value || '';
    else if (event.target.id === 'asl2Format') current.format = event.target.value || ALL;
    else if (event.target.id === 'asl2Difficulty') current.difficulty = event.target.value || ALL;
    else if (event.target.id === 'asl2Sort') current.sort = event.target.value || 'featured';
    else return;
    renderResources();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { closeQuestionReader(); closeDetails(); closePreview(); return; }
    if (event.key === '/' && !/input|textarea|select/i.test((document.activeElement && document.activeElement.tagName) || '')) {
      var input = document.getElementById('asl2Search'); if (input && current) { event.preventDefault(); input.focus(); }
    }
  });

  window.openAtrakSubjectLibrary = openLibrary;
  window.openAtrakSubjectLibrarySection = openLibrarySection;
  window.AtrakSubjectLibrary = Object.assign({}, window.AtrakSubjectLibrary || {}, {
    open: openLibrary,
    openSection: function (category, questionGroup, chapterValue) { return selectLibrarySection(category || ALL, questionGroup || '', true, chapterValue || ''); },
    refresh: function () { if (current) openLibrary(current.lessonId, current.lessonName, { mountElement: current.mountElement, onBack: current.onBack, onExam: current.onExam, chapter: current.chapter }); },
    openInContainer: function (lessonId, lessonName, mountElement, onBack, onExam, options) {
      if (!mountElement || mountElement.nodeType !== 1) return false;
      var settings = Object.assign({}, options || {}, { mountElement: mountElement, onBack: onBack, onExam: onExam });
      openLibrary(lessonId, lessonName, settings);
      if (settings.category) selectLibrarySection(settings.category, settings.questionGroup || '', false, settings.chapter || '');
      return true;
    },
    getCurrent: function () { return current ? { lessonId: current.lessonId, lessonName: current.lessonName, resourceCount: current.resources.length, category: current.category, questionGroup: current.questionGroup, chapter: current.chapter, embedded: !!current.mountElement } : null; }
  });

  // Compatibility bridge: every legacy lesson entry now opens its matching shelf
  // inside the unified library instead of creating a separate page.
  window.openLessonQuestions = function (lessonId, lessonName) { openLibrarySection(lessonId, lessonName, 'question', ''); };
  window.openLessonNotes = function (lessonId, lessonName) { openLibrarySection(lessonId, lessonName, 'note', ''); };
  window.openLessonVideos = function (lessonId, lessonName) { openLibrarySection(lessonId, lessonName, 'video', ''); };
  window.openQuestionCategories = function (lessonId, lessonName) { openLibrarySection(lessonId, lessonName, 'question', ''); };
  window.openQuestionCategory = function (lessonId, lessonName, category) { openLibrarySection(lessonId, lessonName, 'question', canonicalLibraryQuestionGroup(category)); };
  window.showQuestionList = function (lessonId, lessonName, category) { openLibrarySection(lessonId, lessonName, 'question', canonicalLibraryQuestionGroup(category)); };
  window.openQuestionChapter = function (chapterId, chapterTitle, category, parentLessonId, parentLessonName) {
    var sourceId = String(chapterId || '');
    var parsed = parseQuestionChapterSource(sourceId);
    var group = canonicalLibraryQuestionGroup(category || (parsed && parsed.group));
    var chapterNo = parsed ? parsed.chapter : '';
    window.currentQuestionChapterId = sourceId;
    window.currentQuestionChapterTitle = String(chapterTitle || '');
    window.currentQuestionCategory = group;
    openLibrarySection(parentLessonId, parentLessonName, 'question', group, { questionSourceId: sourceId, chapter: chapterNo });
  };
})();
