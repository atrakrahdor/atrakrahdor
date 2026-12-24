/* ATRAK 1069.43 — complete Persian public-site search.
   Searches public view templates, FAQ copy, contact information and live news.
   Protected student/LMS routes are deliberately excluded. */
(function () {
  'use strict';

  var SEARCH_STOP_WORDS = new Set([
    'از', 'به', 'در', 'و', 'با', 'برای', 'را', 'که', 'این', 'آن', 'های', 'ها',
    'هم', 'تا', 'می', 'شود', 'است', 'یک', 'روی', 'بین', 'ما', 'شما', 'من',
    'چطور', 'چجوری', 'چگونه', 'کجا', 'کجاست', 'چیه', 'چیست', 'بشم', 'برم',
    'کنم', 'کنم', 'میشه', 'میخوام', 'میخواهم', 'لطفا', 'لطفاً', 'بخش', 'قسمت',
    'صفحه', 'داخل', 'وارد', 'پیدا', 'کردن', 'کنید', 'بکنم', 'بکنید', 'مدرسه'
  ]);

  var PUBLIC_ROUTE_LABELS = {
    home: 'صفحهٔ اصلی اترک',
    school: 'معرفی مدرسهٔ آموزش از راه دور اترک',
    faq: 'سؤالات متداول و پاسخ پرسش‌ها',
    services: 'خدمات آموزشی مدرسه اترک',
    'virtual-edu': 'آموزش مجازی و کلاس‌های آنلاین',
    monitoring: 'نظارت و پیگیری آموزشی',
    support: 'مشاوره و پشتیبانی و درخواست مشاوره آموزشی',
    'support-center': 'مرکز ارتباط با اترک، تماس تلفنی، چت پشتیبانی و گزارش خطا',
    resources: 'منابع آموزشی و کتاب‌های درسی',
    store: 'فروشگاه اشتراک‌های آموزشی اترک',
    certificate: 'صدور مدرک و گواهی تحصیلی',
    'online-school': 'مدرسه آنلاین و آموزش از راه دور',
    'distance-history': 'تاریخچه آموزش از راه دور',
    'news-archive': 'آرشیو اخبار و اطلاعیه‌های مدرسه',
    'contact-us': 'تماس با مدرسه، شماره تلفن و نشانی',
    'report-problem': 'گزارش مشکل فنی وب‌سایت و ارتباط با پشتیبانی',
    'footer-terms': 'شرایط استفاده از وب‌سایت',
    'footer-privacy': 'حریم خصوصی کاربران',
    'footer-registration': 'شرایط و راهنمای ثبت‌نام',
    'footer-content-rights': 'حقوق محتوای آموزشی',
    'footer-trust': 'اطلاعات اعتبار و نظارت',
    'maghta': 'مقاطع تحصیلی و انتخاب پایه',
    honors: 'افتخارآفرینان و موفقیت‌های تحصیلی',
    'maghta-m1': 'متوسطه اول؛ پایه‌های هفتم، هشتم و نهم',
    'maghta-m2': 'متوسطه دوم؛ پایه‌های دهم، یازدهم و دوازدهم',
    'maghta-kardanesh': 'کاردانش و مهارت‌آموزی',
    'maghta-m1-p7': 'پایه هفتم؛ متوسطه اول',
    'maghta-m1-p8': 'پایه هشتم؛ متوسطه اول',
    'maghta-m1-p9': 'پایه نهم؛ متوسطه اول',
    'maghta-m2-p10': 'پایه دهم؛ متوسطه دوم',
    'maghta-m2-p11': 'پایه یازدهم؛ متوسطه دوم',
    'maghta-m2-p12': 'پایه دوازدهم؛ متوسطه دوم'
  };

  // Search-friendly wording that people naturally use for each public page.
  // These terms affect matching only; they are never shown as page content.
  var PUBLIC_ROUTE_KEYWORDS = {
    home: 'خانه شروع سایت صفحه نخست ورود اصلی',
    school: 'معرفی اترک درباره ما درباره مدرسه اعتبار سابقه بجنورد خراسان شمالی',
    faq: 'پرسش پاسخ سوال سوالات پرسش‌های پرتکرار مدرسه آنلاین ثبت نام آموزش مجازی',
    services: 'خدمات سرویس امکانات مشاوره آموزش پشتیبانی ثبت نام',
    'virtual-edu': 'کلاس مجازی آنلاین اینترنت آموزش غیرحضوری یادگیری از راه دور',
    monitoring: 'پیگیری پیشرفت تحصیلی نظارت آموزشی کنترل برنامه درسی',
    support: 'مشاور مشاوره مشاوره تحصیلی درخواست مشاور راهنمایی برنامه ریزی درسی ارتباط با مشاور',
    'support-center': 'مرکز پشتیبانی تماس تلفن شماره اترک چت گفتگوی آنلاین ارتباط اینستاگرام تلگرام گزارش خطا باگ مشکل فنی پیگیری تیکت مشاوره هوش مصنوعی',
    resources: 'کتاب کتاب درسی جزوه فایل دانلود منبع آموزشی محتوای آموزشی منابع درسی',
    store: 'فروشگاه اشتراک عضویت خرید بسته اشتراک کربن نئون نقره پلاتین اورانیوم پلاس پرو مکس اولترا',
    certificate: 'گواهی گواهینامه مدرک دانشنامه دریافت مدرک پایان تحصیل',
    'online-school': 'مدرسه مجازی غیرحضوری الکترونیکی آنلاین آموزش از راه دور',
    'distance-history': 'تاریخچه سابقه آموزش غیرحضوری مدرسه از راه دور',
    'news-archive': 'خبر اخبار خبرها اطلاعیه اطلاعیه‌ها اعلامیه تازه‌ترین مطالب',
    'contact-us': 'تماس تلفن شماره تلفن شماره تماس موبایل آدرس نشانی موقعیت مکانی بجنورد خراسان شمالی 09905117017 09397069089',
    'report-problem': 'گزارش خطا ایراد اشکال مشکل فنی باگ پشتیبانی ارتباط با تیم فنی',
    'footer-registration': 'ثبت نام ثبت‌نام نام نویسی پذیرش شرایط مدارک لازم شهریه ثبت نام دانش آموز',
    'footer-privacy': 'اطلاعات شخصی داده حریم خصوصی امنیت محرمانگی',
    'footer-terms': 'قوانین مقررات شرایط استفاده ضوابط',
    'footer-trust': 'اعتبار مجوز نظارت آموزش و پرورش تأیید',
    maghta: 'پایه رشته مقطع هفتم هشتم نهم دهم یازدهم دوازدهم کاردانش متوسطه',
    honors: 'افتخار افتخارات برگزیده موفقیت دانش آموز ممتاز رتبه دستاورد',
    'maghta-m1': 'متوسطه اول هفتم هشتم نهم',
    'maghta-m2': 'متوسطه دوم دهم یازدهم دوازدهم',
    'maghta-kardanesh': 'کاردانش فنی حرفه ای مهارت آموزی'
  };

  var staticIndex = null;
  var lastNewsFingerprint = '';
  var dynamicNewsEntries = [];
  var lastActiveFingerprint = '';

  function cleanSearchText(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/ي/g, 'ی').replace(/ى/g, 'ی').replace(/ك/g, 'ک')
      .replace(/[ۀة]/g, 'ه').replace(/ؤ/g, 'و').replace(/[آأإٱ]/g, 'ا')
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
      .replace(/[\u200c\u200f\u200e]/g, ' ')
      .replace(/[ًٌٍَُِّْـ]/g, '')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isLmsSearchRoute(key) {
    key = String(key || '');
    if (!key || key === 'news-detail') return true;
    if (/^(?:lms-|m1-p[789](?:-|$)|m2-|lesson-videos?(?:-|$)|lesson-video-chapter(?:-|$)|content(?:-|$)|question(?:-|$)|admin(?:-|$)|student(?:-|$))/.test(key)) return true;
    try {
      if (Array.isArray(blockedSearchPages) && blockedSearchPages.indexOf(key) >= 0) return true;
    } catch (e) {}
    try {
      if (typeof isStudentProtectedView === 'function' && isStudentProtectedView(key)) return true;
    } catch (e) {}
    return false;
  }

  function cleanNodeText(root) {
    var textParts = [];
    function collectText(node) {
      if (node.nodeType === 3) { textParts.push(node.nodeValue || ''); return; }
      if (node.nodeType !== 1 && node.nodeType !== 11) return;
      if (node.nodeType === 1 && node.tagName === 'BR') { textParts.push(' '); return; }
      var block = node.nodeType === 1 && /^(ADDRESS|ARTICLE|ASIDE|BLOCKQUOTE|DD|DIV|DL|DT|FIELDSET|FIGCAPTION|FOOTER|FORM|H[1-6]|HEADER|LI|MAIN|NAV|OL|P|SECTION|SUMMARY|TABLE|TR|UL)$/.test(node.tagName);
      if (block) textParts.push(' ');
      Array.from(node.childNodes || []).forEach(collectText);
      if (block) textParts.push(' ');
    }
    collectText(root);
    return textParts.join(' ').replace(/\s+/g, ' ').trim();
  }

  function extractPublicViewDocument(key, rawHtml) {
    var holder = document.createElement('template');
    holder.innerHTML = String(rawHtml || '');
    var root = holder.content;
    root.querySelectorAll([
      'script', 'style', 'noscript', 'svg', 'iframe', 'canvas', 'template',
      '[hidden]', '[aria-hidden="true"]', '[data-search-ignore]',
      '.img-upload-overlay', '.admin-only', '[data-admin-only]',
      '.admin-toolbar', '.admin-editor-only', '.atrak-study-toolbar',
      '[data-lms-control]', '.lms-login-shell', '.lms-private-content',
      '.atrak-comments-root', '#atrak-comments-root'
    ].join(',')).forEach(function (node) { node.remove(); });

    var heading = root.querySelector('h1, h2, h3, .card-title, [data-editable$="-title"]');
    var title = String(PUBLIC_ROUTE_LABELS[key] || (heading ? heading.textContent : '') || key)
      .replace(/\s+/g, ' ').trim();
    var imageAlt = Array.from(root.querySelectorAll('img[alt]'))
      .map(function (img) { return img.getAttribute('alt') || ''; }).join(' ');
    var text = cleanNodeText(root) + ' ' + imageAlt;
    text = text.replace(/\s+/g, ' ').trim().slice(0, 24000);
    if (title && text.indexOf(title) < 0) text = title + ' ' + text;
    return { key: key, kind: 'page', title: title, text: text };
  }

  function finalizeEntry(entry) {
    var keywords = String(PUBLIC_ROUTE_KEYWORDS[entry.key] || '');
    entry.text = String(entry.text || '').replace(/\s+/g, ' ').trim();
    entry.normalized = cleanSearchText(entry.title + ' ' + entry.text + ' ' + keywords);
    entry.titleNormalized = cleanSearchText(entry.title);
    entry.words = Array.from(new Set(entry.normalized.split(' ').filter(Boolean)));
    entry.titleWords = Array.from(new Set(entry.titleNormalized.split(' ').filter(Boolean)));
    return entry;
  }

  function buildStaticPublicSiteSearchIndex() {
    var viewMap = {};
    var labels = {};
    try { viewMap = (typeof views !== 'undefined' && views) ? views : {}; } catch (e) {}
    try { labels = Object.assign({}, (typeof publicSearchPages !== 'undefined' && publicSearchPages) ? publicSearchPages : {}, PUBLIC_ROUTE_LABELS); } catch (e) { labels = PUBLIC_ROUTE_LABELS; }

    var keys = new Set(Object.keys(viewMap).concat(Object.keys(labels)));
    var index = [];
    keys.forEach(function (key) {
      if (isLmsSearchRoute(key)) return;
      if (key === 'news-detail') return;
      var raw = viewMap[key];
      if (typeof raw !== 'string' || !raw.trim()) raw = '';
      if (!raw && key !== 'services') return;
      var entry = raw
        ? extractPublicViewDocument(key, raw)
        : { key: key, kind: 'page', title: String(labels[key] || key), text: String(labels[key] || key) };
      if (!entry.title && labels[key]) entry.title = labels[key];
      finalizeEntry(entry);
      if (entry.normalized.length >= 2) index.push(entry);
    });

    // Keep an explicit directory card for services, which navigateTo handles as a
    // scroll-to-section route rather than a standalone view.
    if (!index.some(function (item) { return item.key === 'services'; })) {
      index.push(finalizeEntry({ key: 'services', kind: 'page', title: PUBLIC_ROUTE_LABELS.services, text: 'خدمات آموزشی اترک' }));
    }

    staticIndex = index;
    return index.length;
  }

  function refreshPublicNewsEntries() {
    var news = [];
    try { if (typeof getAtrakNews === 'function') news = getAtrakNews(); } catch (e) { news = []; }
    if (!Array.isArray(news)) news = [];

    var fingerprint = news.map(function (item) {
      item = item || {};
      return [item.id, item.title, item.date, item.content, item.summary, item.excerpt,
        item.category, item.tags, item.isPublished, item.published, item.status].join('|');
    }).join('¦');
    if (fingerprint === lastNewsFingerprint) return dynamicNewsEntries.length;
    lastNewsFingerprint = fingerprint;

    dynamicNewsEntries = news.filter(function (item) {
      var status = String(item && item.status || '').toLowerCase();
      return item && item.id != null && String(item.title || '').trim() &&
        item.isPublished !== false && item.published !== false && status !== 'draft' && status !== 'hidden';
    }).map(function (item) {
      var id = String(item.id);
      var title = String(item.title || 'خبر مدرسه اترک').trim();
      var text = [
        item.title, item.summary, item.excerpt, item.content, item.date,
        item.category, item.tags, 'خبر اخبار اطلاعیه مدرسه اترک'
      ].filter(Boolean).join(' ');
      return finalizeEntry({ key: 'news:' + id, newsId: item.id, kind: 'news', title: title, text: text });
    });
    return dynamicNewsEntries.length;
  }

  function refreshCurrentPublicPage() {
    var activeKey = '';
    try { activeKey = (typeof state !== 'undefined' && state && state.currentView) ? state.currentView : ''; } catch (e) {}
    if (!activeKey || isLmsSearchRoute(activeKey)) return;
    var main = document.getElementById('mainAppContent');
    if (!main) return;
    var cleanMain = main.cloneNode(true);
    cleanMain.querySelectorAll([
      '#atrak-comments-root', '.atrak-comments-card', '.admin-only', '[data-admin-only]',
      '.admin-toolbar', '.admin-editor-only', '.atrak-study-toolbar',
      '.img-upload-overlay', '[data-search-ignore]', '[hidden]', '[aria-hidden="true"]',
      '[class*="admin"]', '[id*="admin"]', '[id*="Admin"]'
    ].join(',')).forEach(function (node) { node.remove(); });
    var liveText = cleanNodeText(cleanMain).slice(0, 24000);
    if (liveText.length < 30) return;
    var fingerprint = activeKey + '|' + liveText;
    if (fingerprint === lastActiveFingerprint) return;
    lastActiveFingerprint = fingerprint;

    var existing = staticIndex.find(function (item) { return item.key === activeKey; });
    if (existing) {
      existing.text = liveText;
      finalizeEntry(existing);
    } else if (activeKey !== 'news-detail') {
      var title = (main.querySelector('h1,h2,h3') || {}).textContent || activeKey;
      staticIndex.push(finalizeEntry({ key: activeKey, kind: 'page', title: String(title).trim(), text: liveText }));
    }
  }

  function buildPublicSiteSearchIndex() {
    if (!staticIndex) buildStaticPublicSiteSearchIndex();
    refreshPublicNewsEntries();
    refreshCurrentPublicPage();
    siteSearchIndex = staticIndex.concat(dynamicNewsEntries);
    return siteSearchIndex.length;
  }

  function oneEditAway(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, edits = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      edits++;
      if (edits > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else { i++; j++; }
    }
    if (i < a.length || j < b.length) edits++;
    return edits <= 1;
  }

  function tokenMatchScore(queryWord, words) {
    var best = 0;
    words.forEach(function (word) {
      if (word === queryWord) { best = Math.max(best, 12); return; }
      if (queryWord.length < 3) return;
      if (word.indexOf(queryWord) === 0 || queryWord.indexOf(word) === 0 && word.length >= 3) best = Math.max(best, 8);
      else if (queryWord.length >= 4 && word.indexOf(queryWord) >= 0) best = Math.max(best, 6);
      else if (queryWord.length >= 4 && oneEditAway(queryWord, word)) best = Math.max(best, 4);
    });
    return best;
  }

  function getPublicSearchSnippet(entry, queryWords) {
    var text = String(entry.text || '').replace(/\s+/g, ' ').trim();
    var normalizedText = cleanSearchText(text);
    if (!text) return '';
    var bestAt = -1;
    queryWords.forEach(function (word) {
      var at = normalizedText.indexOf(word);
      if (at >= 0 && (bestAt < 0 || at < bestAt)) bestAt = at;
    });
    if (bestAt < 0) return text.slice(0, 142) + (text.length > 142 ? '…' : '');
    // Normalization keeps nearly all Persian character offsets stable; clamp to
    // the original source length for a readable, punctuation-preserving excerpt.
    var start = Math.max(0, Math.min(text.length, bestAt - 52));
    var end = Math.min(text.length, start + 148);
    var snippet = text.slice(start, end).trim();
    if (start > 0) snippet = '…' + snippet;
    if (end < text.length) snippet += '…';
    return snippet;
  }

  function rankSearchEntries(query, entries, limit) {
    var normalized = cleanSearchText(query);
    if (!normalized || normalized.length < 2) return [];
    var queryWords = normalized.split(' ').filter(function (word) {
      return word.length >= 2 && !SEARCH_STOP_WORDS.has(word);
    });
    if (!queryWords.length) return [];

    // A two-word natural-language query can still be useful when one term is
    // conversational filler or a synonym is present in the route metadata.
    var requiredMatches = queryWords.length === 1 ? 1 : Math.max(1, Math.ceil(queryWords.length * 0.45));
    var ranked = [];
    (entries || []).forEach(function (entry) {
      if (!entry || isLmsSearchRoute(entry.key)) return;
      var matched = 0;
      var score = 0;
      var titleMatches = 0;
      queryWords.forEach(function (word) {
        var bodyScore = tokenMatchScore(word, entry.words || []);
        var titleScore = tokenMatchScore(word, entry.titleWords || []);
        if (bodyScore || titleScore) matched++;
        if (titleScore) titleMatches++;
        score += bodyScore + titleScore * 1.9;
      });
      if (matched < requiredMatches) return;
      if (normalized.length >= 3 && entry.normalized.indexOf(normalized) >= 0) score += 24;
      if (entry.titleNormalized && entry.titleNormalized.indexOf(normalized) >= 0) score += 34;
      if (matched === queryWords.length) score += 9;
      score += (matched / queryWords.length) * 7;
      if (titleMatches) score += titleMatches * 2.5;
      ranked.push({ entry: entry, score: score, snippet: getPublicSearchSnippet(entry, queryWords) });
    });

    ranked.sort(function (a, b) {
      var byScore = b.score - a.score;
      if (byScore) return byScore;
      if (a.entry.kind !== b.entry.kind) return a.entry.kind === 'news' ? -1 : 1;
      return a.entry.title.localeCompare(b.entry.title, 'fa');
    });
    return ranked.slice(0, Math.max(1, limit || 8));
  }

  function renderSearchMessage(results, message, className) {
    results.innerHTML = '<div class="site-search-message ' + className + '">' + escapeHtml(message) + '</div>';
    results.style.display = 'block';
    results.setAttribute('role', 'status');
  }

  function performPublicSiteSearch(query) {
    var results = document.getElementById('siteSearchResults');
    if (!results) return;
    var normalized = cleanSearchText(query);
    if (!normalized) {
      results.innerHTML = '';
      results.style.display = 'none';
      results.removeAttribute('role');
      return;
    }
    if (normalized.length < 2) {
      renderSearchMessage(results, 'برای جست‌وجو دست‌کم دو حرف وارد کنید.', 'site-search-hint');
      return;
    }

    // Refresh only dynamic sources. Static templates are parsed once, avoiding
    // repeated DOM parsing every time the user opens the search box.
    if (!staticIndex || !Array.isArray(siteSearchIndex) || !siteSearchIndex.length) buildPublicSiteSearchIndex();
    var ranked = rankSearchEntries(query, siteSearchIndex, 8);
    results.innerHTML = '';
    if (!ranked.length) {
      renderSearchMessage(results, 'نتیجه‌ای پیدا نشد؛ نام کوتاه‌تر موضوع، پایه تحصیلی یا بخشی از شماره تماس را امتحان کنید.', 'site-search-empty');
      return;
    }

    var header = document.createElement('div');
    header.className = 'site-search-results-heading';
    header.textContent = ranked.length + ' نتیجه مرتبط در سایت اترک';
    results.appendChild(header);

    ranked.forEach(function (match) {
      var entry = match.entry;
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'site-search-result-item';
      button.setAttribute('role', 'option');
      button.setAttribute('aria-label', (entry.kind === 'news' ? 'باز کردن خبر ' : 'باز کردن بخش ') + entry.title);
      var kindLabel = entry.kind === 'news' ? 'خبر' : 'صفحه';
      button.innerHTML = '<span class="site-search-result-copy"><strong class="site-search-result-title">' +
        escapeHtml(entry.title) + '</strong><span class="site-search-result-snippet">' +
        escapeHtml(match.snippet) + '</span></span><span class="site-search-result-side"><span class="site-search-result-type">' +
        kindLabel + '</span><span class="site-search-result-arrow" aria-hidden="true">←</span></span>';
      button.addEventListener('click', function () {
        closeSiteSearch();
        if (entry.kind === 'news' && typeof openAtrakNews === 'function') {
          openAtrakNews(entry.newsId);
        } else if (!isLmsSearchRoute(entry.key) && typeof navigateTo === 'function') {
          navigateTo(entry.key);
        }
      });
      results.appendChild(button);
    });
    results.style.display = 'block';
    results.setAttribute('role', 'listbox');
  }

  function closePublicSiteSearch() {
    var box = document.getElementById('siteSearchBox');
    var input = document.getElementById('siteSearchInput');
    var results = document.getElementById('siteSearchResults');
    if (box) box.classList.remove('search-open');
    if (input) input.value = '';
    if (results) {
      results.innerHTML = '';
      results.style.display = 'none';
      results.removeAttribute('role');
    }
  }

  function togglePublicSiteSearch() {
    var box = document.getElementById('siteSearchBox');
    var input = document.getElementById('siteSearchInput');
    if (!box || !input) return;
    if (!box.classList.contains('search-open')) {
      buildPublicSiteSearchIndex();
      box.classList.add('search-open');
      window.setTimeout(function () { input.focus(); }, 80);
      return;
    }
    closePublicSiteSearch();
  }

  function wireSearchKeyboard() {
    var input = document.getElementById('siteSearchInput');
    var results = document.getElementById('siteSearchResults');
    var box = document.getElementById('siteSearchBox');
    if (!input || !results || !box || box.dataset.atrakSearchKeyboard === 'true') return;
    box.dataset.atrakSearchKeyboard = 'true';
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { closePublicSiteSearch(); return; }
      if (event.key === 'ArrowDown') {
        var first = results.querySelector('.site-search-result-item');
        if (first) { event.preventDefault(); first.focus(); }
      }
    });
    results.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      var items = Array.from(results.querySelectorAll('.site-search-result-item'));
      var index = items.indexOf(document.activeElement);
      if (event.key === 'ArrowDown' && index < items.length - 1) {
        event.preventDefault(); items[index + 1].focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (index > 0) items[index - 1].focus(); else input.focus();
      }
    });
  }

  window.buildSiteSearchIndex = buildPublicSiteSearchIndex;
  window.performSiteSearch = performPublicSiteSearch;
  window.toggleSiteSearch = togglePublicSiteSearch;
  window.closeSiteSearch = closePublicSiteSearch;
  window.normalizeSearchText = cleanSearchText;
  window.AtrakSearch = {
    normalize: cleanSearchText,
    rank: rankSearchEntries,
    isProtectedRoute: isLmsSearchRoute,
    refresh: buildPublicSiteSearchIndex,
    getStats: function () {
      if (!staticIndex) buildStaticPublicSiteSearchIndex();
      refreshPublicNewsEntries();
      return { pages: staticIndex.length, news: dynamicNewsEntries.length, total: staticIndex.length + dynamicNewsEntries.length };
    }
  };

  wireSearchKeyboard();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireSearchKeyboard, { once: true });
  }
  window.setTimeout(buildPublicSiteSearchIndex, 700);
})();
