/* ==========================================================
   Atrak Subject Library v1
   Per-subject learning library for all LMS lesson pages.
   Static-host friendly: published data in JS + admin local draft.
   No Supabase dependency.
   ========================================================== */
(function () {
  'use strict';

  var LOCAL_KEY = 'atrak_subject_library_local_v1';
  var PERSONAL_KEY = 'atrak_subject_library_personal_v1';
  var current = null;
  var TYPES = {
    book: { label: 'کتاب درسی', short: 'کتاب', icon: 'book', color: 'book' },
    note: { label: 'جزوه و خلاصه', short: 'جزوه', icon: 'notes', color: 'notes' },
    video: { label: 'فیلم و آموزش', short: 'ویدئو', icon: 'video', color: 'video' },
    question: { label: 'سؤال و آزمون', short: 'آزمون', icon: 'question', color: 'question' },
    worksheet: { label: 'تمرین و کاربرگ', short: 'تمرین', icon: 'worksheet', color: 'worksheet' },
    audio: { label: 'صوت و شنیداری', short: 'صوت', icon: 'audio', color: 'audio' },
    link: { label: 'منابع تکمیلی', short: 'تکمیلی', icon: 'link', color: 'link' }
  };
  var ALL = 'all';
  var OFFICIAL_BOOK_YEAR = '۱۴۰۵–۱۴۰۶';
  var OFFICIAL_BOOK_BASE = 'https://chap.sch.ir/sites/default/files/lbooks/1405-1406/';
  /* Exact current-year textbook codes and official archive folders.
     Middle-school codes are mapped by grade and subject; unsupported IDs are deliberately not guessed. */
  var OFFICIAL_TEXTBOOKS = {
    'm1-p7-lesson1': { title: 'آموزش قرآن هفتم', code: 'C701', grade: 'هفتم', folder: '555' },
    'm1-p7-lesson2': { title: 'پیام‌های آسمانی هفتم', code: 'C702', grade: 'هفتم', folder: '555' },
    'm1-p7-lesson3': { title: 'فارسی هفتم', code: 'C703', grade: 'هفتم', folder: '555' },
    'm1-p7-lesson4': { title: 'ریاضی هفتم', code: 'C705', grade: 'هفتم', folder: '555' },
    'm1-p7-lesson5': { title: 'علوم تجربی هفتم', code: 'C706', grade: 'هفتم', folder: '555' },
    'm1-p7-lesson6': { title: 'مطالعات اجتماعی هفتم', code: 'C707', grade: 'هفتم', folder: '555' },
    'm1-p7-lesson7': { title: 'عربی هفتم', code: 'C709', grade: 'هفتم', folder: '555' },
    'm1-p7-lesson8': { title: 'زبان انگلیسی هفتم', code: 'C710', grade: 'هفتم', folder: '555' },
    'm1-p8-lesson1': { title: 'آموزش قرآن هشتم', code: 'C801', grade: 'هشتم', folder: '558' },
    'm1-p8-lesson2': { title: 'پیام‌های آسمانی هشتم', code: 'C802', grade: 'هشتم', folder: '558' },
    'm1-p8-lesson3': { title: 'فارسی هشتم', code: 'C803', grade: 'هشتم', folder: '558' },
    'm1-p8-lesson4': { title: 'ریاضی هشتم', code: 'C805', grade: 'هشتم', folder: '558' },
    'm1-p8-lesson5': { title: 'علوم تجربی هشتم', code: 'C806', grade: 'هشتم', folder: '558' },
    'm1-p8-lesson6': { title: 'مطالعات اجتماعی هشتم', code: 'C807', grade: 'هشتم', folder: '558' },
    'm1-p8-lesson7': { title: 'عربی هشتم', code: 'C809', grade: 'هشتم', folder: '558' },
    'm1-p8-lesson8': { title: 'زبان انگلیسی هشتم', code: 'C810', grade: 'هشتم', folder: '558' },
    'm1-p9-lesson1': { title: 'آموزش قرآن نهم', code: 'C901', grade: 'نهم', folder: '556' },
    'm1-p9-lesson2': { title: 'پیام‌های آسمانی نهم', code: 'C902', grade: 'نهم', folder: '556' },
    'm1-p9-lesson3': { title: 'فارسی نهم', code: 'C903', grade: 'نهم', folder: '556' },
    'm1-p9-lesson4': { title: 'ریاضی نهم', code: 'C905', grade: 'نهم', folder: '556' },
    'm1-p9-lesson5': { title: 'علوم تجربی نهم', code: 'C906', grade: 'نهم', folder: '556' },
    'm1-p9-lesson6': { title: 'مطالعات اجتماعی نهم', code: 'C907', grade: 'نهم', folder: '556' },
    'm1-p9-lesson7': { title: 'عربی نهم', code: 'C909', grade: 'نهم', folder: '556' },
    'm1-p9-lesson8': { title: 'زبان انگلیسی نهم', code: 'C910', grade: 'نهم', folder: '556' },
    'm2-p10-tajrobi-fizik': { title: 'فیزیک (۱) دهم تجربی', code: 'C110214', grade: 'دهم · علوم تجربی', folder: '40' }
  };
  function officialTextbook(lessonId) {
    var item = OFFICIAL_TEXTBOOKS[String(lessonId || '')];
    if (!item) return null;
    return {
      title: item.title,
      code: item.code,
      grade: item.grade,
      year: OFFICIAL_BOOK_YEAR,
      url: OFFICIAL_BOOK_BASE + item.folder + '/' + item.code + '.pdf',
      fallbackUrl: 'https://chap.sch.ir/'
    };
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function faDigits(value) {
    return String(value == null ? '' : value).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  }
  function normalizeText(value) {
    return String(value || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function safeUrl(value) {
    var url = String(value || '').trim();
    if (!url) return '';
    if (/^(https?:\/\/)/i.test(url)) return url;
    if (/^(\.\.\/|\.\/|assets\/|files\/|documents\/|media\/)/i.test(url)) return url;
    if (url.charAt(0) === '/' && url.charAt(1) !== '/') return url;
    return '';
  }
  function safePageUrl(value) {
    var page = String(value || '').trim();
    return /^library-pages\/[A-Za-z0-9_\/-]+\.html$/.test(page) ? page : '';
  }
  function storeStandaloneReader(kind, resource, lessonId, lessonName) {
    var payload = { kind: kind, id: resource.id || '', title: resource.title || '', lessonId: lessonId || '', lessonName: lessonName || '', chapter: resource.chapter || '', format: resource.format || '', source: resource.source || '', url: safeUrl(resource.url || ''), questionText: resource.questionText || resource.description || '', questionAnswer: resource.questionAnswer || '', questionExplanation: resource.questionExplanation || '', questionChoices: Array.isArray(resource.questionChoices) ? resource.questionChoices : [] , createdAt: Date.now() };
    try { sessionStorage.setItem('atrak_library_standalone_reader_v1', JSON.stringify(payload)); } catch (e) {}
    window.location.assign(kind === 'video' ? 'library-pages/video-resource.html' : 'library-pages/question-resource.html');
  }
  function readJSON(key, fallback) {
    try { var value = JSON.parse(localStorage.getItem(key) || 'null'); return value == null ? fallback : value; }
    catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }
  function isAdmin() {
    try {
      if (typeof isAdminMode !== 'undefined' && isAdminMode) return true;
      if (typeof state !== 'undefined' && state && state.isAdmin) return true;
      return !!(document.body && document.body.classList.contains('admin-mode'));
    } catch (e) { return !!(document.body && document.body.classList.contains('admin-mode')); }
  }
  function getPersonal() {
    var p = readJSON(PERSONAL_KEY, {});
    if (!p || typeof p !== 'object') p = {};
    if (!Array.isArray(p.favorites)) p.favorites = [];
    if (!Array.isArray(p.completed)) p.completed = [];
    if (!Array.isArray(p.recent)) p.recent = [];
    return p;
  }
  function savePersonal(p) { writeJSON(PERSONAL_KEY, p); }
  function getLocalData() {
    var d = readJSON(LOCAL_KEY, {});
    return d && typeof d === 'object' && !Array.isArray(d) ? d : {};
  }
  function getStaticData() {
    var d = window.ATRAK_SUBJECT_LIBRARY_DATA;
    return d && typeof d === 'object' && !Array.isArray(d) ? d : {};
  }
  function subjectLevel(lessonId) {
    var id = String(lessonId || '');
    var m1 = id.match(/^m1-p([789])-lesson\d+$/);
    if (m1) return 'پایه ' + ({ '7': 'هفتم', '8': 'هشتم', '9': 'نهم' })[m1[1]] + ' · متوسطهٔ اول';
    var m2 = id.match(/^m2-p(10|11|12)-(riazi|tajrobi|ensani)-/);
    if (m2) {
      var grade = ({ '10': 'دهم', '11': 'یازدهم', '12': 'دوازدهم' })[m2[1]];
      var field = ({ riazi: 'ریاضی‌فیزیک', tajrobi: 'علوم تجربی', ensani: 'علوم انسانی' })[m2[2]];
      return 'پایه ' + grade + ' · رشتهٔ ' + field;
    }
    return 'کتابخانهٔ درسی اترک';
  }
  function makeId(prefix, value) {
    var raw = String(value || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, '-').replace(/^-+|-+$/g, '');
    return prefix + '-' + (raw || Math.random().toString(36).slice(2, 9));
  }
  function pushResource(list, item) {
    if (!item || typeof item !== 'object') return;
    var type = TYPES[item.type] ? item.type : 'link';
    var url = safeUrl(item.url || item.href || '');
    var action = item.action && /^(videos|questions)$/.test(item.action) ? item.action : '';
    var pageUrl = safePageUrl(item.pageUrl || '');
    if (!url && !action && !pageUrl) return;
    list.push({
      id: String(item.id || makeId(type, item.title || url)),
      type: type,
      title: String(item.title || TYPES[type].label).slice(0, 160),
      description: String(item.description || '').slice(0, 420),
      url: url,
      pageUrl: pageUrl,
      chapter: String(item.chapter || '').slice(0, 48),
      format: String(item.format || detectFormat(url, action)).slice(0, 24),
      action: action,
      source: String(item.source || (action ? 'ابزار داخلی اترک' : 'کتابخانهٔ اترک')).slice(0, 80),
      createdAt: String(item.createdAt || ''),
      updatedAt: String(item.updatedAt || item.createdAt || ''),
      duration: Math.max(0, Math.min(600, Number(item.duration || item.durationMinutes || 0))),
      difficulty: /^(آسان|متوسط|پیشرفته)$/.test(String(item.difficulty || '')) ? String(item.difficulty) : '',
      tags: (Array.isArray(item.tags) ? item.tags : String(item.tags || '').split(/[,،]/)).map(function (tag) { return String(tag || '').trim().slice(0, 36); }).filter(Boolean).slice(0, 12),
      learningGoals: String(item.learningGoals || '').slice(0, 420),
      thumbnail: safeUrl(item.thumbnail || ''),
      featured: item.featured === true,
      questionGroup: /^(textbook|first-term|second-term)$/.test(String(item.questionGroup || '')) ? String(item.questionGroup) : (type === 'question' ? 'textbook' : ''),
      questionText: String(item.questionText || '').slice(0, 4000),
      questionAnswer: String(item.questionAnswer || '').slice(0, 3000),
      questionExplanation: String(item.questionExplanation || '').slice(0, 3000),
      questionChoices: Array.isArray(item.questionChoices) ? item.questionChoices.map(function (choice) { return String(choice || '').slice(0, 500); }).slice(0, 8) : [],
      officialDirect: item.officialDirect === true,
      bookCode: String(item.bookCode || '').slice(0, 24),
      bookGrade: String(item.bookGrade || '').slice(0, 48),
      bookYear: String(item.bookYear || '').slice(0, 24),
      officialFallbackUrl: safeUrl(item.officialFallbackUrl || '')
    });
  }
  function detectFormat(url, action) {
    if (action) return 'داخلی';
    if (/\.pdf(?:[?#]|$)|drive\.google\.com\/file/i.test(url)) return 'PDF';
    if (/youtube\.com|youtu\.be/i.test(url)) return 'ویدئو';
    if (/\.docx?(?:[?#]|$)/i.test(url)) return 'Word';
    if (/\.pptx?(?:[?#]|$)/i.test(url)) return 'PowerPoint';
    if (/\.mp3(?:[?#]|$)|\.m4a(?:[?#]|$)|\.wav(?:[?#]|$)/i.test(url)) return 'صوت';
    return 'پیوند';
  }
  function flattenLinks(list, object, path, lessonId) {
    if (typeof object === 'string') {
      if (/^https?:\/\//i.test(object)) {
        var tail = path[path.length - 1] || 'منبع';
        var category = path[0] || '';
        var chapter = /^\d+$/.test(String(tail)) ? tail : '';
        var questionGroup = category === 'firstTerm' || category === 'first-term' || category === 'first_term' ? 'first-term' : category === 'secondTerm' || category === 'second-term' || category === 'second_term' ? 'second-term' : 'textbook';
        var categoryLabel = questionGroup === 'textbook' ? 'سؤالات متن کتاب' : questionGroup === 'first-term' ? 'نمونه سؤال نوبت اول' : 'نمونه سؤال نوبت دوم';
        pushResource(list, {
          id: makeId('question', lessonId + '-' + path.join('-')),
          type: 'question', questionGroup: questionGroup, title: categoryLabel + (chapter ? ' · درس ' + faDigits(chapter) : ''),
          description: 'فایل ثبت‌شده در بانک منابع فعلی اترک.', chapter: chapter, url: object, source: 'بانک منابع موجود اترک'
        });
      }
      return;
    }
    if (Array.isArray(object)) {
      object.forEach(function (item, index) { flattenLinks(list, item, path.concat(String(index + 1)), lessonId); });
      return;
    }
    if (object && typeof object === 'object') {
      Object.keys(object).forEach(function (key) {
        var value = object[key];
        if (value && typeof value === 'object' && !Array.isArray(value) && (value.url || value.href)) {
          pushResource(list, {
            id: value.id || makeId('resource', lessonId + '-' + path.concat(key).join('-')),
            type: value.type || (path[0] && /video/i.test(path[0]) ? 'video' : 'question'),
            title: value.title || (path.concat(key).join(' · ')), description: value.description,
            chapter: value.chapter || '', url: value.url || value.href, pageUrl: value.pageUrl || '', format: value.format,
            duration: value.duration || value.durationMinutes, difficulty: value.difficulty, tags: value.tags,
            learningGoals: value.learningGoals, thumbnail: value.thumbnail, featured: value.featured,
            questionGroup: value.questionGroup || (path[0] === 'firstTerm' || path[0] === 'first-term' || path[0] === 'first_term' ? 'first-term' : path[0] === 'secondTerm' || path[0] === 'second-term' || path[0] === 'second_term' ? 'second-term' : path[0] === 'textbook' ? 'textbook' : ''),
            questionText: value.questionText, questionAnswer: value.questionAnswer, questionExplanation: value.questionExplanation, questionChoices: value.questionChoices,
            source: value.source, createdAt: value.createdAt, updatedAt: value.updatedAt
          });
        } else flattenLinks(list, value, path.concat(key), lessonId);
      });
    }
  }
  function collectResources(lessonId, lessonName) {
    var list = [];
    var staticData = getStaticData();
    var base = staticData[lessonId];
    if (Array.isArray(base)) base.forEach(function (item) { pushResource(list, item); });
    else if (base && Array.isArray(base.resources)) base.resources.forEach(function (item) { pushResource(list, item); });

    /* Preserve and surface the genuine grade-seven links already present in Atrak. */
    var grade7 = window.GRADE7 || {};
    var noteCfg = grade7.notes && grade7.notes[lessonId];
    if (noteCfg && Array.isArray(noteCfg.lessons)) {
      noteCfg.lessons.forEach(function (links, chapterIndex) {
        if (!Array.isArray(links)) return;
        links.forEach(function (url, fileIndex) {
          pushResource(list, {
            id: 'legacy-note-' + lessonId + '-' + (chapterIndex + 1) + '-' + (fileIndex + 1),
            type: 'note', title: 'جزوهٔ ' + (noteCfg.title || lessonName) + ' · درس ' + faDigits(chapterIndex + 1) + ' · فایل ' + faDigits(fileIndex + 1),
            description: 'جزوهٔ ثبت‌شده در کتابخانهٔ قبلی اترک؛ اکنون در قفسهٔ اختصاصی همین درس.',
            chapter: String(chapterIndex + 1), url: url, format: detectFormat(url), source: 'منابع قبلی اترک'
          });
        });
      });
    }
    var questionCfg = grade7.questions && grade7.questions[lessonId];
    if (questionCfg) flattenLinks(list, questionCfg, [], lessonId);

    /* Add the exact PDF for this lesson. Never send students to a generic catalog page. */
    var textbook = officialTextbook(lessonId);
    if (textbook) {
      pushResource(list, {
        id: 'official-textbook-' + lessonId,
        type: 'book', title: textbook.title,
        description: 'نسخهٔ PDF کتاب درسی سال ' + textbook.year + ' از پایگاه رسمی کتاب‌های درسی آموزش‌وپرورش. با انتخاب دکمه، فایل همین کتاب مستقیماً باز می‌شود.',
        url: textbook.url, format: 'PDF رسمی', source: 'پایگاه رسمی کتاب‌های درسی آموزش‌وپرورش',
        featured: true, tags: ['کتاب درسی', 'نسخه رسمی', textbook.year],
        officialDirect: true, bookCode: textbook.code, bookGrade: textbook.grade,
        bookYear: textbook.year, officialFallbackUrl: textbook.fallbackUrl
      });
    }

    /* Bring only real, configured video embeds into the unified lesson library. */
    var videoData = window.ATRAK_SUBJECT_LIBRARY_VIDEO_DATA || {};
    var videoLinks = videoData.links && typeof videoData.links === 'object' ? videoData.links : {};
    Object.keys(videoLinks).forEach(function (key) {
      var prefix = lessonId + '__videos__chapter_';
      if (key.indexOf(prefix) !== 0) return;
      var chapterNumber = key.slice(prefix.length);
      var videoUrl = safeUrl(videoLinks[key]);
      if (!videoUrl) return;
      pushResource(list, {
        id: 'legacy-video-' + lessonId + '-' + chapterNumber,
        type: 'video',
        title: 'فیلم آموزشی ' + lessonName + ' · جلسهٔ ' + faDigits(chapterNumber),
        description: 'ویدئوی آموزشی ثبت‌شده در سامانهٔ قبلی اترک؛ اکنون در کتابخانهٔ همین درس قابل مشاهده است.',
        chapter: chapterNumber,
        url: videoUrl,
        pageUrl: 'library-pages/video-resource.html',
        format: 'ویدئو',
        source: 'آرشیو فیلم‌های آموزشی اترک',
        tags: ['فیلم آموزشی', 'جلسه ' + chapterNumber]
      });
    });

    var local = getLocalData()[lessonId];
    if (Array.isArray(local)) local.forEach(function (item) { pushResource(list, item); });

    var unique = Object.create(null);
    return list.filter(function (item) {
      if (!item || unique[item.id]) return false;
      unique[item.id] = true;
      return true;
    });
  }
  function svg(name) {
    var paths = {
      book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 11h7"/>',
      note: '<path d="M6 3.5h9l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V5a1.5 1.5 0 0 1 1-1.5Z"/><path d="M14 3.5V8h5M8 12h8M8 16h8"/>',
      video: '<rect x="3" y="5" width="13" height="14" rx="2.5"/><path d="m16 10 5-3v10l-5-3z"/><path d="m8.5 9 4.5 3-4.5 3z"/>',
      question: '<circle cx="12" cy="12" r="9"/><path d="M9.3 9a2.8 2.8 0 1 1 4.7 2c-1.1 1-2 1.2-2 3M12 17.5h.01"/>',
      worksheet: '<path d="M7 3h10a2 2 0 0 1 2 2v16H5V5a2 2 0 0 1 2-2Z"/><path d="M8 8h8M8 12h3M8 16h8M14 11l1.5 1.5L19 9"/>',
      audio: '<path d="M4 10v4h3l5 4V6l-5 4z"/><path d="M16 9a5 5 0 0 1 0 6M18.5 6.5a9 9 0 0 1 0 11"/>',
      link: '<path d="M10 13.5 8.5 15a4 4 0 0 1-5.7-5.7l3-3a4 4 0 0 1 5.7 0"/><path d="m14 10.5 1.5-1.5a4 4 0 0 1 5.7 5.7l-3 3a4 4 0 0 1-5.7 0"/><path d="m8.5 15 7-7"/>',
      star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
      arrow: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
      search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
      shield: '<path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="m9 12 2 2 4-4"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      download: '<path d="M12 3v12m-5-5 5 5 5-5M4 18v3h16v-3"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      filter: '<path d="M4 6h16M7 12h10m-7 6h4"/>',
      check: '<path d="m5 12 4 4L19 6"/>',
      external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>',
      sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || paths.book) + '</svg>';
  }
  function getCountByType(resources, type) {
    return resources.filter(function (r) { return r.type === type; }).length;
  }
  function getChapterOptions(lessonId, resources) {
    var options = [];
    var count = Number((window.lessonCounts || {})[lessonId] || 0);
    if (count > 0 && count <= 100) {
      for (var i = 1; i <= count; i++) options.push(String(i));
    }
    (resources || []).forEach(function (resource) {
      var chapter = String(resource && resource.chapter || '').trim();
      if (chapter && options.indexOf(chapter) === -1) options.push(chapter);
    });
    options.sort(function (a, b) {
      var na = Number(a), nb = Number(b);
      if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
      if (Number.isFinite(na)) return -1;
      if (Number.isFinite(nb)) return 1;
      return a.localeCompare(b, 'fa');
    });
    return options;
  }
  function categoryMarkup(resources) {
    var cats = [{ id: ALL, label: 'همهٔ منابع', icon: 'sparkle' }].concat(Object.keys(TYPES).map(function (id) { return { id: id, label: TYPES[id].label, icon: TYPES[id].icon }; }));
    return cats.map(function (cat) {
      var count = cat.id === ALL ? resources.length : getCountByType(resources, cat.id);
      return '<button class="asl-shelf' + (current.category === cat.id ? ' is-active' : '') + '" type="button" data-asl-category="' + cat.id + '" aria-pressed="' + (current.category === cat.id ? 'true' : 'false') + '">' +
        '<span class="asl-shelf-icon asl-' + (cat.id === ALL ? 'all' : TYPES[cat.id].color) + '">' + svg(cat.icon) + '</span>' +
        '<span class="asl-shelf-copy"><strong>' + esc(cat.label) + '</strong><small>' + faDigits(count) + ' منبع</small></span>' +
        '<span class="asl-shelf-count">' + faDigits(count) + '</span></button>';
    }).join('');
  }
  function iconForType(type) { return TYPES[type] ? TYPES[type].icon : 'link'; }
  function resourceCard(resource, personal, index) {
    var type = TYPES[resource.type] || TYPES.link;
    var fav = personal.favorites.indexOf(resource.id) !== -1;
    var done = personal.completed.indexOf(resource.id) !== -1;
    var localResources = getLocalData()[current.lessonId];
    var localOnly = String(resource.id).indexOf('legacy-') !== 0 && String(resource.id).indexOf('official-') !== 0 && String(resource.id).indexOf('internal-') !== 0 && Array.isArray(localResources) && localResources.some(function (r) { return r && r.id === resource.id; });
    return '<article class="asl-resource-card' + (done ? ' is-complete' : '') + '" data-asl-card="' + esc(resource.id) + '">' +
      '<div class="asl-resource-card-top"><span class="asl-resource-type asl-' + type.color + '">' + svg(type.icon) + '<span>' + esc(type.short) + '</span></span>' +
      (resource.chapter ? '<span class="asl-chapter-tag">درس ' + faDigits(resource.chapter) + '</span>' : '<span class="asl-format-tag">' + esc(resource.format || 'منبع') + '</span>') + '</div>' +
      '<h3>' + esc(resource.title) + '</h3>' +
      '<p>' + esc(resource.description || 'منبع آموزشی ویژهٔ این درس در کتابخانهٔ اترک.') + '</p>' +
      '<div class="asl-resource-meta"><span>' + esc(resource.source || 'کتابخانهٔ اترک') + '</span>' + (resource.format ? '<span>' + esc(resource.format) + '</span>' : '') + '</div>' +
      '<div class="asl-resource-actions">' +
        '<button type="button" class="asl-open-resource" data-asl-action="open-resource" data-asl-id="' + esc(resource.id) + '">' + (resource.action ? 'ورود به ابزار' : 'مشاهدهٔ منبع') + ' ' + svg('arrow') + '</button>' +
        '<button type="button" class="asl-icon-action' + (fav ? ' is-saved' : '') + '" data-asl-action="favorite" data-asl-id="' + esc(resource.id) + '" aria-label="' + (fav ? 'حذف از نشان‌شده‌ها' : 'ذخیره در نشان‌شده‌ها') + '" title="' + (fav ? 'ذخیره شده' : 'ذخیره منبع') + '">' + svg('star') + '</button>' +
        '<button type="button" class="asl-icon-action' + (done ? ' is-done' : '') + '" data-asl-action="complete" data-asl-id="' + esc(resource.id) + '" aria-label="' + (done ? 'لغو علامت مطالعه' : 'علامت‌گذاری به‌عنوان مطالعه‌شده') + '" title="' + (done ? 'مطالعه شده' : 'علامت مطالعه شده') + '">' + svg('check') + '</button>' +
        (isAdmin() && localOnly ? '<button type="button" class="asl-icon-action asl-delete-resource" data-asl-action="delete-resource" data-asl-id="' + esc(resource.id) + '" aria-label="حذف منبع" title="حذف منبع">×</button>' : '') +
      '</div></article>';
  }
  function renderResourceList() {
    if (!current) return;
    var grid = document.getElementById('aslResourceGrid');
    if (!grid) return;
    var resources = current.resources.slice();
    if (current.category !== ALL) resources = resources.filter(function (r) { return r.type === current.category; });
    if (current.chapter) resources = resources.filter(function (r) { return String(r.chapter) === String(current.chapter); });
    if (current.onlySaved) {
      var saved = getPersonal().favorites;
      resources = resources.filter(function (r) { return saved.indexOf(r.id) !== -1; });
    }
    if (current.query) {
      var q = normalizeText(current.query);
      resources = resources.filter(function (r) { return normalizeText([r.title, r.description, r.chapter, r.source, r.format].join(' ')).indexOf(q) !== -1; });
    }
    if (current.sort === 'title') resources.sort(function (a, b) { return a.title.localeCompare(b.title, 'fa'); });
    else if (current.sort === 'chapter') resources.sort(function (a, b) { return (Number(a.chapter) || 9999) - (Number(b.chapter) || 9999); });
    else resources.sort(function (a, b) { return (a.action ? 1 : 0) - (b.action ? 1 : 0); });

    var personal = getPersonal();
    var count = document.getElementById('aslResultCount');
    if (count) count.textContent = faDigits(resources.length) + ' منبع در این نما';
    var clear = document.getElementById('aslClearFilters');
    if (clear) clear.hidden = !(current.category !== ALL || current.chapter || current.onlySaved || current.query);

    if (!resources.length) {
      grid.innerHTML = '<div class="asl-empty"><span class="asl-empty-icon">' + svg(current.onlySaved ? 'star' : 'book') + '</span><strong>' + (current.onlySaved ? 'هنوز منبعی نشان نکرده‌ای' : 'در این قفسه هنوز منبعی ثبت نشده است') + '</strong><p>' + (isAdmin() ? 'از بخش مدیریت منابع، فایل یا پیوند آموزشی این درس را اضافه کن.' : 'به‌محض انتشار منابع توسط مدرسه، این بخش به‌روزرسانی می‌شود.') + '</p>' + (isAdmin() ? '<button type="button" class="asl-primary-btn" data-asl-action="show-admin">' + svg('plus') + ' افزودن منبع جدید</button>' : '') + '</div>';
    } else {
      grid.innerHTML = resources.map(function (r, i) { return resourceCard(r, personal, i); }).join('');
    }
    updatePersonalStats();
  }
  function updatePersonalStats() {
    if (!current) return;
    var p = getPersonal();
    var fav = document.getElementById('aslSavedCount');
    var done = document.getElementById('aslDoneCount');
    var total = document.getElementById('aslTotalCount');
    if (total) total.textContent = faDigits(current.resources.length);
    if (fav) fav.textContent = faDigits(current.resources.filter(function (r) { return p.favorites.indexOf(r.id) !== -1; }).length);
    var completedCount = current.resources.filter(function (r) { return p.completed.indexOf(r.id) !== -1; }).length;
    if (done) done.textContent = faDigits(completedCount);
    var percent = current.resources.length ? Math.round((completedCount / current.resources.length) * 100) : 0;
    var progressLabel = document.getElementById('aslProgressLabel');
    var progressFill = document.getElementById('aslProgressFill');
    if (progressLabel) progressLabel.textContent = faDigits(percent) + '٪';
    if (progressFill) progressFill.style.width = percent + '%';
  }
  function renderRecent() {
    var host = document.getElementById('aslRecentList');
    if (!host || !current) return;
    var p = getPersonal();
    var recent = p.recent.filter(function (r) { return r.lessonId === current.lessonId; }).slice(0, 4);
    if (!recent.length) {
      host.innerHTML = '<p class="asl-muted-note">منابعی که باز می‌کنی، برای دسترسی سریع در این قسمت قرار می‌گیرند.</p>';
      return;
    }
    host.innerHTML = recent.map(function (r) {
      return '<button type="button" class="asl-recent-item" data-asl-action="reopen-recent" data-asl-id="' + esc(r.id) + '"><span>' + svg('clock') + '</span><span><strong>' + esc(r.title) + '</strong><small>' + esc(r.when || 'اخیراً') + '</small></span>' + svg('arrow') + '</button>';
    }).join('');
  }
  function renderAdminPanel() {
    var host = document.getElementById('aslAdminPanel');
    if (!host) return;
    if (!isAdmin()) { host.innerHTML = ''; return; }
    host.innerHTML = '<section class="asl-admin-panel" id="aslAdminArea">' +
      '<div class="asl-admin-heading"><div><span class="asl-admin-kicker">مدیریت محتوای درسی</span><h3>مدیریت منابع این درس</h3><p>منبع جدید اضافه کن یا فایل انتشار را برای بارگذاری روی سایت دریافت کن.</p></div><span class="asl-admin-shield">' + svg('shield') + '</span></div>' +
      '<form id="aslAddResourceForm" class="asl-admin-form">' +
        '<label>عنوان منبع<input name="title" maxlength="160" required placeholder="مثلاً جزوه جمع‌بندی درس سوم"></label>' +
        '<label>نوع منبع<select name="type"><option value="book">کتاب درسی</option><option value="note" selected>جزوه و خلاصه</option><option value="video">فیلم و آموزش</option><option value="question">سؤال و آزمون</option><option value="worksheet">تمرین و کاربرگ</option><option value="audio">صوت و شنیداری</option><option value="link">منابع تکمیلی</option></select></label>' +
        '<label>شماره درس / فصل<input name="chapter" maxlength="48" placeholder="مثلاً ۳ (اختیاری)"></label>' +
        '<label class="asl-admin-wide">پیوند فایل یا منبع<input name="url" type="text" inputmode="url" autocomplete="url" required placeholder="https://… یا مسیر فایل داخل پوشه assets"></label>' +
        '<label class="asl-admin-wide">توضیح کوتاه<textarea name="description" rows="2" maxlength="420" placeholder="این منبع چه چیزی را آموزش می‌دهد؟"></textarea></label>' +
        '<div class="asl-admin-form-actions"><button class="asl-primary-btn" type="submit">' + svg('plus') + ' ثبت در کتابخانه</button><button class="asl-secondary-btn" type="button" data-asl-action="export-data">' + svg('download') + ' دریافت فایل انتشار</button></div>' +
      '</form><div class="asl-admin-note" id="aslAdminNotice">' + svg('shield') + '<span>تغییرات اولیه روی همین مرورگر ذخیره می‌شوند. برای نمایش منابع به همهٔ دانش‌آموزان، فایل انتشار را دریافت و در مسیر <code>js/atrak-subject-library-data.js</code> جایگزین کن؛ سپس سایت را در GitHub به‌روزرسانی کن.</span></div>' +
      '</section>';
  }
  function renderShell(lessonId, lessonName) {
    var host = document.getElementById('mainAppContent');
    if (!host) return;
    var level = subjectLevel(lessonId);
    var chapters = Number((window.lessonCounts || {})[lessonId] || 0);
    var chapterOptions = getChapterOptions(lessonId, current.resources);
    var chapterHTML = chapterOptions.length ? '<option value="">همهٔ درس‌ها</option>' + chapterOptions.map(function (n) { return '<option value="' + esc(n) + '">درس ' + faDigits(n) + '</option>'; }).join('') : '<option value="">همهٔ منابع</option>';
    host.innerHTML = '<section class="asl-shell fade-in-up" dir="rtl">' +
      '<header class="asl-hero"><div class="asl-hero-top"><button class="asl-back-btn" type="button" data-asl-action="back">' + svg('arrow') + '<span>بازگشت به صفحهٔ درس</span></button><span class="asl-live-label"><i></i> کتابخانهٔ فعال اترک</span></div>' +
      '<div class="asl-hero-main"><div class="asl-hero-symbol">' + svg('book') + '<span>' + svg('sparkle') + '</span></div><div class="asl-hero-text"><span class="asl-eyebrow">ATRAK · SUBJECT LIBRARY</span><h1>کتابخانهٔ اختصاصی ' + esc(lessonName) + '</h1><p>' + esc(level) + ' <b>·</b> همهٔ منابع این درس در یک فضای یکپارچه</p></div></div>' +
      '<div class="asl-stat-row"><div class="asl-stat"><span>کل منابع</span><strong id="aslTotalCount">' + faDigits(current.resources.length) + '</strong></div><div class="asl-stat"><span>نشان‌شده‌ها</span><strong id="aslSavedCount">۰</strong></div><div class="asl-stat"><span>مطالعه‌شده</span><strong id="aslDoneCount">۰</strong></div><div class="asl-stat"><span>درس‌های کتاب</span><strong>' + faDigits(chapters || chapterOptions.length || '—') + '</strong></div></div>' +
      '<div class="asl-progress-wrap"><div class="asl-progress-heading"><span>پیشرفت مطالعهٔ من</span><strong id="aslProgressLabel">۰٪</strong></div><div class="asl-progress-track"><span id="aslProgressFill" style="width:0%"></span></div></div></header>' +
      '<div class="asl-shelves-wrap"><div class="asl-section-title"><div><span class="asl-section-kicker">قفسه‌های آموزشی</span><h2>از کجا شروع می‌کنی؟</h2></div><span class="asl-section-caption">منابع بر اساس نوع محتوا</span></div><div class="asl-shelves" id="aslShelves">' + categoryMarkup(current.resources) + '</div></div>' +
      '<div class="asl-tool-row"><label class="asl-search"><span>' + svg('search') + '</span><input id="aslSearchInput" type="search" placeholder="جست‌وجو در منابع این درس…" autocomplete="off"><kbd>/</kbd></label><label class="asl-filter"><span>' + svg('filter') + '</span><select id="aslChapterFilter" aria-label="فیلتر بر اساس درس یا فصل">' + chapterHTML + '</select></label><label class="asl-filter"><span>' + svg('clock') + '</span><select id="aslSortSelect" aria-label="مرتب‌سازی منابع"><option value="featured">پیشنهادی</option><option value="chapter">ترتیب درس</option><option value="title">ترتیب عنوان</option></select></label><button class="asl-saved-filter" id="aslSavedFilter" type="button" data-asl-action="toggle-saved">' + svg('star') + '<span>نشان‌شده‌های من</span></button></div>' +
      '<div class="asl-main-layout"><main class="asl-main-column"><div class="asl-results-heading"><div><h2 id="aslCurrentShelfTitle">همهٔ منابع</h2><p id="aslResultCount">' + faDigits(current.resources.length) + ' منبع در این نما</p></div><button class="asl-clear-filters" id="aslClearFilters" type="button" data-asl-action="clear-filters" hidden>پاک‌کردن فیلترها</button></div><div class="asl-resource-grid" id="aslResourceGrid"></div></main>' +
      '<aside class="asl-side-column"><section class="asl-side-card asl-study-path"><span class="asl-side-kicker">مسیر پیشنهادی مطالعه</span><h3>یادگیری مرحله‌به‌مرحله</h3><ol><li><i>۱</i><span><b>آشنایی با درس</b><small>ابتدا متن کتاب و موضوع را مرور کن.</small></span></li><li><i>۲</i><span><b>یادگیری عمیق</b><small>جزوه و آموزش تکمیلی را ببین.</small></span></li><li><i>۳</i><span><b>تمرین و سنجش</b><small>با پرسش‌ها یادگیری را محک بزن.</small></span></li><li><i>۴</i><span><b>مرور نهایی</b><small>منابع مهم را نشان‌دار کن.</small></span></li></ol></section><section class="asl-side-card"><div class="asl-side-heading"><h3>آخرین منابع بازشده</h3>' + svg('clock') + '</div><div id="aslRecentList"></div></section><section class="asl-side-tip"><span>' + svg('sparkle') + '</span><div><b>کتابخانهٔ تو، همیشه مرتب</b><p>منابع را جست‌وجو کن، نشان‌دار کن و پس از مطالعه علامت بزن تا سریع‌تر به آن‌ها برگردی.</p></div></section></aside></div>' +
      '<div id="aslAdminPanel"></div>' +
      '<footer class="asl-footer"><span>ATRAK LEARNING LIBRARY</span><span>مخصوص درس ' + esc(lessonName) + ' · مدرسه آموزش از راه دور اترک</span></footer>' +
      '</section>';
    renderResourceList();
    renderRecent();
    renderAdminPanel();
    updateBreadcrumbsForLibrary();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function updateBreadcrumbsForLibrary() {
    try { if (typeof updateBreadcrumbs === 'function') updateBreadcrumbs(); } catch (e) {}
  }
  function setCategory(category) {
    if (!current) return;
    current.category = category;
    current.onlySaved = false;
    var title = document.getElementById('aslCurrentShelfTitle');
    if (title) title.textContent = category === ALL ? 'همهٔ منابع' : TYPES[category].label;
    var button = document.getElementById('aslSavedFilter');
    if (button) button.classList.remove('is-active');
    document.querySelectorAll('[data-asl-category]').forEach(function (b) {
      var active = b.getAttribute('data-asl-category') === category;
      b.classList.toggle('is-active', active); b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    renderResourceList();
  }
  function markRecent(resource) {
    var p = getPersonal();
    p.recent = p.recent.filter(function (r) { return r.id !== resource.id || r.lessonId !== current.lessonId; });
    p.recent.unshift({ id: resource.id, title: resource.title, lessonId: current.lessonId, when: 'آخرین بازدید' });
    p.recent = p.recent.slice(0, 30);
    savePersonal(p);
    renderRecent();
  }
  function googleDrivePreview(url) {
    var match = String(url || '').match(/drive\.google\.com\/file\/d\/([^/]+)/i);
    return match ? 'https://drive.google.com/file/d/' + match[1] + '/preview' : url;
  }
  function youtubeEmbed(url) {
    var u = String(url || '');
    var m = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
    return m ? 'https://www.youtube-nocookie.com/embed/' + m[1] : '';
  }
  function openPreview(url, title, format) {
    var safe = safeUrl(url);
    if (!safe) return;
    var youtube = youtubeEmbed(safe);
    var frameURL = youtube || (/drive\.google\.com\/file/i.test(safe) ? googleDrivePreview(safe) : safe);
    var modal = document.getElementById('aslPreviewModal');
    if (!modal) {
      modal = document.createElement('div'); modal.id = 'aslPreviewModal'; modal.className = 'asl-preview-modal';
      modal.innerHTML = '<div class="asl-preview-backdrop" data-asl-action="close-preview"></div><section class="asl-preview-window" role="dialog" aria-modal="true" aria-label="پیش‌نمایش منبع"><header><strong id="aslPreviewTitle"></strong><button type="button" data-asl-action="close-preview" aria-label="بستن">×</button></header><iframe id="aslPreviewFrame" title="پیش‌نمایش منبع" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="fullscreen; autoplay; encrypted-media" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe><div class="asl-preview-foot"><span>در صورت باز نشدن پیش‌نمایش، منبع را در برگهٔ جدید باز کن.</span><a id="aslPreviewOpenNew" target="_blank" rel="noopener noreferrer">باز کردن در برگهٔ جدید ↗</a></div></section>';
      document.body.appendChild(modal);
    }
    var frame = modal.querySelector('#aslPreviewFrame');
    var heading = modal.querySelector('#aslPreviewTitle');
    var external = modal.querySelector('#aslPreviewOpenNew');
    heading.textContent = title || 'پیش‌نمایش منبع';
    frame.src = frameURL;
    external.href = safe;
    modal.classList.add('is-open');
    document.body.classList.add('asl-preview-open');
  }
  function closePreview() {
    var modal = document.getElementById('aslPreviewModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    var frame = modal.querySelector('iframe'); if (frame) frame.src = 'about:blank';
    document.body.classList.remove('asl-preview-open');
  }
  function openResource(resource) {
    if (!resource || !current) return;
    markRecent(resource);
    if (resource.action === 'videos') {
      if (typeof window.openLessonVideos === 'function') window.openLessonVideos(current.lessonId, current.lessonName);
      return;
    }
    if (resource.action === 'questions') {
      if (typeof window.openQuestionCategories === 'function') window.openQuestionCategories(current.lessonId, current.lessonName);
      return;
    }
    var dedicatedPage = safePageUrl(resource.pageUrl || '');
    if (dedicatedPage) { window.location.assign(dedicatedPage); return; }
    if (resource.action === 'question-item' || resource.type === 'question') { storeStandaloneReader('question', resource, current.lessonId, current.lessonName); return; }
    if (resource.type === 'video' || resource.format === 'ویدئو' || /aparat\.com\/video\/video\/embed/i.test(resource.url || '')) { storeStandaloneReader('video', resource, current.lessonId, current.lessonName); return; }
    if (!resource.url) return;
    var url = safeUrl(resource.url);
    if (!url) return;
    if (resource.format === 'PDF' || /\.pdf(?:[?#]|$)|drive\.google\.com\/file/i.test(url) || youtubeEmbed(url)) {
      openPreview(url, resource.title, resource.format);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }
  function toggleArrayValue(array, value) {
    var index = array.indexOf(value);
    if (index >= 0) array.splice(index, 1); else array.push(value);
  }
  function updateAdminNotice(message, error) {
    var el = document.getElementById('aslAdminNotice');
    if (!el) return;
    el.classList.toggle('is-error', !!error);
    var span = el.querySelector('span'); if (span) span.textContent = message;
  }
  function saveNewResource(form) {
    if (!current || !isAdmin()) return;
    var data = new FormData(form);
    var title = String(data.get('title') || '').trim();
    var url = safeUrl(data.get('url'));
    if (!title || !url) { updateAdminNotice('عنوان و پیوند معتبر را وارد کن.', true); return; }
    var local = getLocalData();
    if (!Array.isArray(local[current.lessonId])) local[current.lessonId] = [];
    var item = {
      id: 'admin-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      title: title, type: String(data.get('type') || 'note'), chapter: String(data.get('chapter') || '').trim(),
      url: url, description: String(data.get('description') || '').trim(), format: detectFormat(url), source: 'افزوده‌شده توسط مدیریت', createdAt: new Date().toISOString()
    };
    if (!TYPES[item.type]) item.type = 'link';
    local[current.lessonId].unshift(item);
    if (!writeJSON(LOCAL_KEY, local)) { updateAdminNotice('فضای ذخیره‌سازی مرورگر کافی نیست؛ پیوند یا فایل کوچک‌تری انتخاب کن.', true); return; }
    form.reset();
    current.resources = collectResources(current.lessonId, current.lessonName);
    current.chapter = '';
    var chapterSelect = document.getElementById('aslChapterFilter'); if (chapterSelect) chapterSelect.value = '';
    renderShelvesAndOptions();
    renderResourceList();
    updateAdminNotice('منبع با موفقیت به کتابخانهٔ همین درس اضافه شد. برای انتشار عمومی، فایل انتشار را دریافت کن.', false);
  }
  function renderShelvesAndOptions() {
    var shelves = document.getElementById('aslShelves');
    if (shelves) shelves.innerHTML = categoryMarkup(current.resources);
    var select = document.getElementById('aslChapterFilter');
    if (select) {
      var chapters = getChapterOptions(current.lessonId, current.resources);
      select.innerHTML = '<option value="">همهٔ درس‌ها</option>' + chapters.map(function (n) { return '<option value="' + esc(n) + '">درس ' + faDigits(n) + '</option>'; }).join('');
    }
  }
  function exportPublishFile() {
    var data = JSON.parse(JSON.stringify(getStaticData()));
    var local = getLocalData();
    Object.keys(local).forEach(function (lessonId) {
      if (!Array.isArray(local[lessonId])) return;
      var merged = Array.isArray(data[lessonId]) ? data[lessonId].slice() : (data[lessonId] && Array.isArray(data[lessonId].resources) ? data[lessonId].resources.slice() : []);
      local[lessonId].forEach(function (item) {
        var index = merged.findIndex(function (existing) { return existing && existing.id === item.id; });
        if (index >= 0) merged[index] = item; else merged.push(item);
      });
      data[lessonId] = merged;
    });
    var content = '/* Atrak Subject Library published resources. Generated from the school admin panel. */\nwindow.ATRAK_SUBJECT_LIBRARY_DATA = ' + JSON.stringify(data, null, 2) + ';\n';
    var blob = new Blob([content], { type: 'text/javascript;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = 'atrak-subject-library-data.js'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
    updateAdminNotice('فایل انتشار آماده شد. آن را جایگزین js/atrak-subject-library-data.js کن و پروژه را در GitHub بارگذاری کن.', false);
  }
  function deleteResource(id) {
    if (!current || !isAdmin()) return;
    var local = getLocalData();
    if (!Array.isArray(local[current.lessonId])) return;
    local[current.lessonId] = local[current.lessonId].filter(function (r) { return r.id !== id; });
    writeJSON(LOCAL_KEY, local);
    current.resources = collectResources(current.lessonId, current.lessonName);
    renderShelvesAndOptions(); renderResourceList();
    updateAdminNotice('منبع از پیش‌نویس همین مرورگر حذف شد. منابع پایهٔ کتابخانه دست‌نخورده باقی ماندند.', false);
  }
  function backToLesson() {
    if (!current) return;
    var id = current.lessonId, name = current.lessonName;
    current = null;
    if (/^m2-p(?:10|11|12)-(?:riazi|tajrobi|ensani)-/.test(id) && typeof window.showLessonContent === 'function') {
      window.showLessonContent(name, id);
    } else if (typeof window.navigateTo === 'function') {
      window.navigateTo(id);
    } else if (typeof window.showLessonContent === 'function') {
      window.showLessonContent(name, id);
    }
  }

  window.openAtrakSubjectLibrary = function (lessonId, lessonName) {
    lessonId = String(lessonId || window.currentLessonId || '').trim();
    lessonName = String(lessonName || window.currentLessonName || 'درس').trim();
    if (!lessonId) return;
    window.currentLessonId = lessonId;
    window.currentLessonName = lessonName;
    try { if (typeof state !== 'undefined' && state) state.currentView = 'subject-library'; } catch (e) {}
    current = {
      lessonId: lessonId, lessonName: lessonName, category: ALL, chapter: '', query: '', sort: 'featured', onlySaved: false,
      resources: collectResources(lessonId, lessonName)
    };
    renderShell(lessonId, lessonName);
  };

  // Pro owns the interface and interactions; V1 remains the data-provider API.
  if (!window.ATRAK_SUBJECT_LIBRARY_PRO_ACTIVE) {
    document.addEventListener('click', function (event) {
      var target = event.target && event.target.closest ? event.target.closest('[data-asl-action], [data-asl-category]') : null;
      if (!target) return;
      if (target.hasAttribute('data-asl-category')) {
        event.preventDefault(); setCategory(target.getAttribute('data-asl-category')); return;
      }
      var action = target.getAttribute('data-asl-action');
      if (action === 'back') { event.preventDefault(); backToLesson(); }
      else if (action === 'open-resource' || action === 'reopen-recent') {
        event.preventDefault(); var id = target.getAttribute('data-asl-id');
        var r = current && current.resources.find(function (item) { return item.id === id; });
        if (r) openResource(r);
      } else if (action === 'favorite' || action === 'complete') {
        event.preventDefault(); var p = getPersonal(); var rid = target.getAttribute('data-asl-id');
        toggleArrayValue(action === 'favorite' ? p.favorites : p.completed, rid); savePersonal(p); renderResourceList(); renderRecent();
      } else if (action === 'toggle-saved') {
        event.preventDefault(); current.onlySaved = !current.onlySaved;
        target.classList.toggle('is-active', current.onlySaved);
        target.setAttribute('aria-pressed', current.onlySaved ? 'true' : 'false');
        if (current.onlySaved) { current.category = ALL; document.querySelectorAll('[data-asl-category]').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-asl-category') === ALL); }); }
        renderResourceList();
      } else if (action === 'clear-filters') {
        event.preventDefault(); current.category = ALL; current.chapter = ''; current.query = ''; current.onlySaved = false;
        var search = document.getElementById('aslSearchInput'); if (search) search.value = '';
        var chapter = document.getElementById('aslChapterFilter'); if (chapter) chapter.value = '';
        var savedBtn = document.getElementById('aslSavedFilter'); if (savedBtn) savedBtn.classList.remove('is-active');
        var title = document.getElementById('aslCurrentShelfTitle'); if (title) title.textContent = 'همهٔ منابع';
        setCategory(ALL);
      } else if (action === 'show-admin') {
        event.preventDefault(); var area = document.getElementById('aslAdminArea'); if (area) area.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (action === 'export-data') {
        event.preventDefault(); if (isAdmin()) exportPublishFile();
      } else if (action === 'delete-resource') {
        event.preventDefault(); if (confirm('این منبع از پیش‌نویس محلی حذف شود؟')) deleteResource(target.getAttribute('data-asl-id'));
      } else if (action === 'close-preview') {
        event.preventDefault(); closePreview();
      }
    });

    document.addEventListener('submit', function (event) {
      if (event.target && event.target.id === 'aslAddResourceForm') {
        event.preventDefault(); saveNewResource(event.target);
      }
    });
    document.addEventListener('input', function (event) {
      if (!current) return;
      if (event.target && event.target.id === 'aslSearchInput') {
        current.query = event.target.value || '';
        renderResourceList();
      }
    });
    document.addEventListener('change', function (event) {
      if (!current) return;
      if (event.target && event.target.id === 'aslChapterFilter') {
        current.chapter = event.target.value || ''; renderResourceList();
      }
      if (event.target && event.target.id === 'aslSortSelect') {
        current.sort = event.target.value || 'featured'; renderResourceList();
      }
    });
    document.addEventListener('keydown', function (event) {
      if (!current) return;
      if (event.key === 'Escape') closePreview();
      if (event.key === '/' && !/input|textarea|select/i.test((document.activeElement && document.activeElement.tagName) || '')) {
        var search = document.getElementById('aslSearchInput'); if (search) { event.preventDefault(); search.focus(); }
      }
    });

  }

  /* Public API for later admin integrations. */
  window.AtrakSubjectLibrary = {
    open: window.openAtrakSubjectLibrary,
    refresh: function () { if (current) window.openAtrakSubjectLibrary(current.lessonId, current.lessonName); },
    getResources: collectResources
  };
})();
