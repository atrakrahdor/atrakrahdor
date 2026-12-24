/* js/lms-fix.js */
/* =========================================================
   lms-fix.js
   اصلاحیه بخش سوالات سامانه محتوا (LMS)
 
   این فایل باید در index.html «بعد از supabase.js» بارگذاری شود.
 
   مشکلاتی که حل می‌کند:
   1) سوالاتی که مدیر از داخل صفحه‌ی هر درس ذخیره می‌کرد، زیر شناسه‌ی
      «همان درس» در Supabase ذخیره می‌شد، ولی صفحه‌ی عمومی از شناسه‌ی
      «کتاب» می‌خواند؛ برای همین فقط داخل پنل مدیریت دیده می‌شد.
   2) عنوان و توضیح کارت‌های درس‌ها فقط در localStorage مرورگر مدیر
      ذخیره می‌شد و به Supabase نمی‌رفت.
   3) هر تغییر ذخیره‌شده توسط مدیر، با Realtime صفحه‌ی همه‌ی کاربران را
      به صفحه‌ی اصلی برمی‌گرداند.
   4) بعد از F5 کاربر از صفحه‌ی سوالات به صفحه‌ی اصلی می‌پرید.
   5) متن‌های ویرایش‌شده‌ی داخل صفحه‌ی سوالات بعد از ساخت صفحه
      دوباره اعمال نمی‌شدند.
   ========================================================= */
(function () {
    'use strict';
    console.log('[lms-fix] v6 بارگذاری شد');
 
    var LOCATION_KEY = 'atrak_last_lms_location_v1';
 
    /* ---------------------------------------------------------
       ابزارهای کمکی
       --------------------------------------------------------- */
 
    function esc(value) {
        if (typeof escapeQuestionHTML === 'function') {
            return escapeQuestionHTML(value);
        }
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
 
    function sleep(ms) {
        return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }
 
    // صفحاتی که با innerHTML ساخته می‌شوند و داخل views نیستند
    function isDynamicView() {
        try {
            return !!state.currentView &&
                state.currentView !== 'home' &&
                !views[state.currentView];
        } catch (e) {
            return false;
        }
    }
 
    /* ---------------------------------------------------------
       ذخیره و بازیابی محل کاربر (برای F5)
       --------------------------------------------------------- */
 
    var initialLocation = null;
    try {
        initialLocation = JSON.parse(sessionStorage.getItem(LOCATION_KEY) || 'null');
    } catch (e) {
        initialLocation = null;
    }
 
    function saveLocation(loc) {
        try { sessionStorage.setItem(LOCATION_KEY, JSON.stringify(loc)); } catch (e) {}
    }
 
    function clearLocation() {
        try { sessionStorage.removeItem(LOCATION_KEY); } catch (e) {}
    }
 
    // وقتی کاربر به یک صفحه‌ی معمولی می‌رود، محل ذخیره‌شده پاک شود
    (function wrapNavigation() {
        var originalNavigate = window.navigateTo;
        if (typeof originalNavigate === 'function') {
            window.navigateTo = function () {
                return originalNavigate.apply(this, arguments);
            };
        }
 
        var originalRender = window.renderCurrentView;
        if (typeof originalRender === 'function') {
            window.renderCurrentView = function () {
                var result = originalRender.apply(this, arguments);
                if (!isDynamicView()) {
                    if (state.currentView && state.currentView !== 'home') {
                        saveLocation({ t: 'view', view: state.currentView });
                    } else {
                        clearLocation();
                    }
                }
                return result;
            };
        }
    })();
 
    var restored = false;
 
    async function restoreLocationOnce() {
        // بازگردانی بعد از F5 اکنون توسط js/nav-fix.js (همراه با تاریخچه‌ی کامل) انجام می‌شود.
        if (window.AtrakNav) return;
        if (restored) return;
        restored = true;
 
        var loc = initialLocation;
        if (!loc || !loc.t) return;
 
        // اگر مدیر بوده، صبر کن نشست مدیر برگردد (حداکثر ۴ ثانیه)
        var hasToken = false;
        try { hasToken = !!sessionStorage.getItem('atrak_admin_access_token'); } catch (e) {}
        if (hasToken) {
            for (var i = 0; i < 40 && !(state && state.isAdmin); i++) {
                await sleep(100);
            }
        }
 
        var allowed = (state && state.isAdmin) ||
            (typeof isStudentLoggedIn === 'function' && isStudentLoggedIn());
        var needsLogin = loc.t !== 'view' ||
            (typeof isStudentProtectedView === 'function' && isStudentProtectedView(loc.view));
        console.log('[lms-fix] بازگشت به صفحه‌ی قبلی:', loc, 'allowed=', allowed);
        if (needsLogin && !allowed) return;
 
        try {
            if (loc.t === 'view') {
                if (views[loc.view]) {
                    state.currentView = loc.view;
                    renderCurrentView();
                }
            } else if (loc.t === 'chapter') {
                await window.openQuestionChapter(
                    loc.chapterId, loc.chapterTitle, loc.category,
                    loc.lessonId, loc.lessonName,
                    { silent: true }
                );
            } else if (loc.t === 'cat') {
                window.openQuestionCategory(loc.lessonId, loc.lessonName, loc.category);
            } else if (loc.t === 'cats') {
                window.openQuestionCategories(loc.lessonId, loc.lessonName);
            }
        } catch (e) {
            console.warn('بازگشت به صفحه‌ی قبلی انجام نشد:', e);
        }
    }
 
    /* ---------------------------------------------------------
       متن تیره روی زمینه‌ی تیره (حالت شب)
       منبع رنگ هرچه باشد (inline، کلاس، پیست از Word و ...) بر اساس
       «رنگ نهایی» بررسی می‌شود و فقط در حالت شب روشن‌تر نمایش داده می‌شود.
       چیزی در متن ذخیره‌شده تغییر نمی‌کند.
       --------------------------------------------------------- */
 
    (function injectInkStyle() {
        var st = document.createElement('style');
        st.textContent = '[data-theme="dark"] .atrak-ink-fix{color:var(--text-color,#f5f0ff)!important;}';
        document.head.appendChild(st);
    })();
 
    function parseRgba(text) {
        var m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s\/]+([\d.]+))?/.exec(String(text || ''));
        return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null;
    }
 
    function lumOf(c) {
        return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
    }
 
    function backgroundLum(el) {
        var node = el;
        while (node && node.nodeType === 1) {
            var c = parseRgba(getComputedStyle(node).backgroundColor);
            if (c && c.a >= 0.6) return lumOf(c);
            node = node.parentElement;
        }
        return 0; // پس‌زمینه‌ی صفحه در حالت شب تیره است
    }
 
    function normalizeInk() {
        if (!isDynamicView()) return 0;
        var root = document.getElementById('mainAppContent');
        if (!root) return 0;
 
        var dark = document.body.getAttribute('data-theme') === 'dark';
        var count = 0;
 
        root.querySelectorAll('*').forEach(function (el) {
            el.classList.remove('atrak-ink-fix');
            if (!dark) return;
 
            if (el.closest('[data-lms-control], button, input, textarea, select, .atrak-dynamic-item')) return;
 
            var hasText = Array.prototype.some.call(el.childNodes, function (n) {
                return n.nodeType === 3 && n.nodeValue.trim();
            });
            if (!hasText) return;
 
            var c = parseRgba(getComputedStyle(el).color);
            if (!c) return;
 
            var spread = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
            if (spread <= 60 && lumOf(c) < 0.42 && backgroundLum(el) < 0.5) {
                el.classList.add('atrak-ink-fix');
                count++;
            }
        });
 
        if (count) console.log('[lms-fix] متن‌های تیره‌ی اصلاح‌شده در حالت شب:', count);
        return count;
    }
 
    var inkTimer = null;
    function scheduleInkNormalize() {
        clearTimeout(inkTimer);
        inkTimer = setTimeout(normalizeInk, 250);
    }
 
    (function watchContent() {
        function start() {
            var root = document.getElementById('mainAppContent');
            if (root && typeof MutationObserver !== 'undefined') {
                new MutationObserver(scheduleInkNormalize).observe(root, {
                    subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'color']
                });
            }
            if (typeof MutationObserver !== 'undefined') {
                new MutationObserver(scheduleInkNormalize).observe(document.body, {
                    attributes: true, attributeFilter: ['data-theme']
                });
            }
        }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', start);
        } else {
            start();
        }
    })();
 
    /* ---------------------------------------------------------
       بعد از ساخته شدن هر صفحه‌ی پویا:
       متن‌های ویرایش‌شده دوباره اعمال شوند
       --------------------------------------------------------- */
 
    function afterDynamicRender() {
        try {
            var root = document.getElementById('mainAppContent');
 
            // شناسه‌ی متن‌ها برای همه ساخته می‌شود؛ فقط مدیر می‌تواند ویرایش کند
            if (typeof enableAdminEditableFields === 'function') enableAdminEditableFields();
            if (!state.isAdmin && typeof disableAdminEditableFields === 'function') {
                disableAdminEditableFields();
            }
 
            if (typeof loadSavedImages === 'function') loadSavedImages();
 
            // دکمه‌های کنترلی نباید قابل ویرایش متنی باشند
            if (root) {
                root.querySelectorAll('[data-lms-control]').forEach(function (el) {
                    el.removeAttribute('contenteditable');
                    el.removeAttribute('data-editable');
                });
            }
 
            snapshotBaseline();
            applyPageEdits(false);
            scheduleInkNormalize();
        } catch (e) {
            console.warn('اعمال متن‌های ذخیره‌شده روی صفحه انجام نشد:', e);
        }
    }
 
    /* ---------------------------------------------------------
       ذخیره‌ی متن‌های ویرایش‌شده‌ی صفحه‌های سوالات
       در یک رکورد کوچک و جدا (به‌جای رکورد سنگین main که تایم‌اوت می‌داد)
       --------------------------------------------------------- */
 
    var PAGE_EDIT_PREFIX = 'lms_edits_';
    var baseline = {};
    var pageEditsCache = {};
    var pageSaveTimer = null;
    var pendingPage = null;
 
    function pageKey() {
        var v = state.currentView;
        if (v === 'question-chapter' && window.currentQuestionChapterId) {
            return 'chapter__' + window.currentQuestionChapterId;
        }
        if (v === 'question-chapters' && window.currentLessonId) {
            return 'cat__' + window.currentLessonId + '__' + (window.currentQuestionCategory || '');
        }
        if (v === 'question-categories' && window.currentLessonId) {
            return 'cats__' + window.currentLessonId;
        }
        return null;
    }
 
    function pageRowId(key) {
        return PAGE_EDIT_PREFIX + encodeURIComponent(key);
    }
 
    function pageElements() {
        var root = document.getElementById('mainAppContent');
        if (!root) return [];
        return Array.prototype.slice.call(root.querySelectorAll('[data-editable]'))
            .filter(function (el) { return !el.hasAttribute('data-lms-control'); });
    }
 
    function snapshotBaseline() {
        baseline = {};
        pageElements().forEach(function (el) {
            baseline[el.getAttribute('data-editable')] = el.innerHTML;
        });
    }
 
    // فقط متن‌هایی که نسبت به حالت اولیه تغییر کرده‌اند
    function collectPageEdits() {
        var edits = {};
        pageElements().forEach(function (el) {
            var id = el.getAttribute('data-editable');
            var changed = el.innerHTML !== baseline[id] || el.style.color || el.style.fontSize;
            if (changed) {
                edits[id] = {
                    html: el.innerHTML,
                    color: el.style.color || '',
                    fontSize: el.style.fontSize || ''
                };
            }
        });
        return edits;
    }
 
    function stripLocalEdits() {
        try {
            var all = JSON.parse(localStorage.getItem('atrak_saved_edits') || '{}');
            var changed = false;
 
            pageElements().forEach(function (el) {
                var id = el.getAttribute('data-editable');
                if (id in all) { delete all[id]; changed = true; }
            });
 
            // متن‌های قدیمیِ صفحه‌های سوالات که در رکورد main جمع شده‌اند
            Object.keys(all).forEach(function (id) {
                if (/^auto-text-question-(chapter|chapters|categories)-/.test(id)) {
                    delete all[id];
                    changed = true;
                }
            });
 
            if (changed) localStorage.setItem('atrak_saved_edits', JSON.stringify(all));
        } catch (e) {}
    }
 
    async function writePageEdits(key, edits) {
        var response = await fetch(
            SUPABASE_URL + '/rest/v1/site_state?on_conflict=id',
            {
                method: 'POST',
                headers: getSupabaseWriteHeaders(),
                keepalive: JSON.stringify(edits).length < 50000,
                body: JSON.stringify({
                    id: pageRowId(key),
                    data: { schemaVersion: 1, updatedAt: String(Date.now()), edits: edits }
                })
            }
        );
        if (!response.ok) {
            var details = await response.text().catch(function () { return ''; });
            throw new Error('ذخیره‌ی متن صفحه ناموفق بود: ' + response.status + ' ' + details);
        }
        pageEditsCache[key] = edits;
        return true;
    }
 
    async function flushPageEdits() {
        clearTimeout(pageSaveTimer);
        var job = pendingPage;
        pendingPage = null;
        if (!job) return true;
        try {
            await writePageEdits(job.key, job.edits);
            console.log('[lms-fix] متن صفحه ذخیره شد:', job.key);
            return true;
        } catch (e) {
            console.error('[lms-fix]', e);
            return false;
        }
    }
 
    function schedulePageEdits(key, edits) {
        pendingPage = { key: key, edits: edits };
        clearTimeout(pageSaveTimer);
        pageSaveTimer = setTimeout(flushPageEdits, 1200);
    }
 
    async function fetchPageEdits(key) {
        var response = await fetch(
            SUPABASE_URL + '/rest/v1/site_state?select=data&id=eq.' +
            encodeURIComponent(pageRowId(key)),
            { headers: { apikey: SUPABASE_ANON_KEY }, cache: 'no-store' }
        );
        if (!response.ok) throw new Error('status ' + response.status);
        var rows = await response.json();
        var data = rows[0] && rows[0].data;
        return (data && data.edits && typeof data.edits === 'object') ? data.edits : {};
    }
 
    async function applyPageEdits(useCache) {
        var key = pageKey();
        if (!key) return;
 
        try {
            var edits = (useCache && pageEditsCache[key]) ? pageEditsCache[key] : await fetchPageEdits(key);
            pageEditsCache[key] = edits;
 
            // اگر کاربر در این فاصله صفحه را عوض کرده، چیزی اعمال نشود
            if (pageKey() !== key) return;
 
            var root = document.getElementById('mainAppContent');
            if (!root) return;
 
            Object.keys(edits).forEach(function (id) {
                var el;
                try { el = root.querySelector('[data-editable="' + id.replace(/"/g, '\\"') + '"]'); } catch (e) { el = null; }
                if (!el || document.activeElement === el) return;
                var item = edits[id] || {};
                if (item.html !== undefined) el.innerHTML = item.html;
                if (item.color) el.style.color = item.color;
                if (item.fontSize) el.style.fontSize = item.fontSize;
            });
        } catch (e) {
            console.warn('[lms-fix] دریافت متن‌های صفحه انجام نشد:', e);
        }
    }
 
    // ذخیره‌ی متن‌ها: روی صفحه‌های سوالات به رکورد جدا می‌رود
    (function wrapSaveAllEdits() {
        var originalSave = window.saveAllEdits;
        if (typeof originalSave !== 'function') return;
 
        window.saveAllEdits = function (showMessage, syncCloud) {
            var key = pageKey();
            if (!key) return originalSave.apply(this, arguments);
 
            var self = this;
            var isAdmin = state.isAdmin === true;
            var edits = isAdmin ? collectPageEdits() : {};
 
            // نسخه‌ی محلی را بدون متن‌های این صفحه نگه دار و رکورد main را سنگین نکن
            var result = originalSave.call(self, false, false);
            if (isAdmin) stripLocalEdits();
 
            if (!isAdmin) return result;
 
            if (showMessage) {
                pendingPage = { key: key, edits: edits };
                return flushPageEdits().then(function (ok) {
                    alert(ok ? 'تمامی تغییرات با موفقیت ذخیره شدند!'
                             : 'ذخیره در سرور انجام نشد. Console را بررسی کنید.');
                });
            }
 
            schedulePageEdits(key, edits);
            return result;
        };
 
        window.addEventListener('pagehide', function () {
            if (pendingPage) flushPageEdits();
        });
    })();
 
    // رکورد main را پشت سر هم نفرست (هر حرف یک درخواست سنگین بود)
    (function debounceMainSync() {
        var originalSync = window.syncStateToCloud;
        if (typeof originalSync !== 'function') return;
 
        var timer = null;
        var waiters = [];
 
        window.syncStateToCloud = function () {
            return new Promise(function (resolve) {
                waiters.push(resolve);
                clearTimeout(timer);
                timer = setTimeout(function () {
                    var list = waiters;
                    waiters = [];
                    try {
                        var sizes = {};
                        ['atrak_saved_edits', 'atrak_saved_icons', 'atrak_saved_images',
                         'atrak_dynamic_elements_v1', 'atrak_honors_v1']
                            .forEach(function (k) {
                                sizes[k] = Math.round((localStorage.getItem(k) || '').length / 1024) + ' KB';
                            });
                        console.log('[lms-fix] حجم داده‌های رکورد main:', sizes);
                    } catch (e) {}
                    Promise.resolve(originalSync()).then(
                        function () { list.forEach(function (f) { f(); }); },
                        function () { list.forEach(function (f) { f(); }); }
                    );
                }, 1500);
            });
        };
    })();
 
    /* ---------------------------------------------------------
       ۱) صفحه‌ی سوالات یک درس (openQuestionChapter)
          خواندن از همان شناسه‌ای که پنل مدیریت در آن ذخیره می‌کند
       --------------------------------------------------------- */
 
    function categoryTitleOf(category) {
        if (category === 'first-term' || category === 'firstTerm' || category === 'first_term') return 'سوالات نوبت اول';
        if (category === 'second-term' || category === 'secondTerm' || category === 'second_term') return 'سوالات نوبت دوم';
        return 'سوالات متن کتاب';
    }

    function canonicalQuestionCategory(category) {
        var value = String(category || '').trim();
        if (value === 'first-term' || value === 'first_term' || value === 'firstTerm') return 'first-term';
        if (value === 'second-term' || value === 'second_term' || value === 'secondTerm') return 'second-term';
        return 'textbook';
    }

    function normalizeQuestionRecord(source) {
        if (!source || typeof source !== 'object' || Array.isArray(source)) return {};
        var data = source.questions && typeof source.questions === 'object'
            ? source.questions
            : source;
        var result = {};
        var aliases = {
            textbook: ['textbook', 'textBook', 'bookText', 'textbookQuestions'],
            'first-term': ['first-term', 'first_term', 'firstTerm'],
            'second-term': ['second-term', 'second_term', 'secondTerm']
        };
        Object.keys(aliases).forEach(function (canonical) {
            var found = null;
            aliases[canonical].some(function (key) {
                if (Array.isArray(data[key]) && data[key].length) {
                    found = data[key];
                    return true;
                }
                return false;
            });
            result[canonical] = found || [];
        });
        return result;
    }

    function mergeQuestionRecords(records) {
        var result = { textbook: [], 'first-term': [], 'second-term': [] };
        records.forEach(function (record) {
            var normalized = normalizeQuestionRecord(record);
            ['textbook', 'first-term', 'second-term'].forEach(function (category) {
                if (!result[category].length && normalized[category].length) {
                    result[category] = normalized[category];
                }
            });
        });
        return result;
    }

    function readLegacyLocalQuestionRecord(lessonKey) {
        var records = [];
        var keys = ['MIDDLE1_QUESTIONS_FINAL_V3', 'atrak_middle1_questions'];
        keys.forEach(function (storageKey) {
            try {
                var raw = localStorage.getItem(storageKey);
                if (!raw) return;
                var parsed = JSON.parse(raw);
                if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
                if (parsed[lessonKey] && typeof parsed[lessonKey] === 'object') {
                    records.push(parsed[lessonKey]);
                }
                var flat = {};
                ['textbook', 'first-term', 'first_term', 'firstTerm', 'second-term', 'second_term', 'secondTerm'].forEach(function (cat) {
                    var value = parsed[String(lessonKey) + '__' + cat];
                    if (Array.isArray(value)) flat[cat] = value;
                });
                if (Object.keys(flat).length) records.push(flat);
            } catch (e) {
                console.warn('[lms-fix] خواندن ذخیره محلی قدیمی سؤال‌ها ناموفق بود:', storageKey, e);
            }
        });
        try {
            if (typeof lessonQuestionsData !== 'undefined' && lessonQuestionsData && lessonQuestionsData[lessonKey]) {
                records.push(lessonQuestionsData[lessonKey]);
            }
        } catch (e) {}
        try {
            var cache = window.__atrakQuestionsCloudCache;
            if (cache && cache[lessonKey]) records.unshift(cache[lessonKey]);
        } catch (e) {}
        return mergeQuestionRecords(records);
    }

    async function loadQuestionRecordForKey(lessonKey) {
        var records = [];
        var errors = [];

        // قالب جدید: questions_lesson_<lessonKey>
        try {
            if (typeof loadQuestionsLessonFromCloud === 'function') {
                var modern = await loadQuestionsLessonFromCloud(lessonKey);
                if (modern) records.push(modern);
            }
        } catch (error) {
            errors.push(error);
        }

        // قالب قدیمی: lms_questions_<lessonKey>
        try {
            if (typeof loadLmsLessonFromCloud === 'function') {
                var legacy = await loadLmsLessonFromCloud(lessonKey);
                if (legacy) records.push(legacy);
            }
        } catch (error) {
            errors.push(error);
        }

        var local = readLegacyLocalQuestionRecord(String(lessonKey));
        records.push(local);

        var merged = mergeQuestionRecords(records);
        var hasAny = ['textbook', 'first-term', 'second-term'].some(function (category) {
            return Array.isArray(merged[category]) && merged[category].length > 0;
        });
        if (!hasAny && errors.length && records.length <= 1) throw errors[0];
        return merged;
    }

    // API مشترک برای سایر صفحات قدیمی LMS نیز در دسترس باشد.
    window.atrakLoadQuestionRecord = loadQuestionRecordForKey;

    async function loadChapterData(chapterId, parentLessonId, category) {
        var safeCategory = canonicalQuestionCategory(category);
        var firstRecord = {};

        // اول سوالات ذخیره‌شده مخصوص همین فصل/درس را بررسی کن.
        try {
            firstRecord = await loadQuestionRecordForKey(chapterId);
        } catch (error) {
            firstRecord = {};
            console.warn('[lms-fix] دریافت سوالات شناسه فصل ناموفق بود:', error);
        }
        if (Array.isArray(firstRecord[safeCategory]) && firstRecord[safeCategory].length) {
            return firstRecord;
        }

        // سپس قالب ذخیره‌شده در سطح کل کتاب را بررسی کن.
        if (parentLessonId && parentLessonId !== chapterId) {
            var parentRecord = {};
            try {
                parentRecord = await loadQuestionRecordForKey(parentLessonId);
            } catch (error) {
                console.warn('[lms-fix] دریافت سوالات شناسه کتاب ناموفق بود:', error);
            }
            if (Array.isArray(parentRecord[safeCategory]) && parentRecord[safeCategory].length) {
                return parentRecord;
            }
            if (!['textbook', 'first-term', 'second-term'].some(function (key) {
                return Array.isArray(firstRecord[key]) && firstRecord[key].length;
            })) return parentRecord;
        }

        return firstRecord;
    }
 
    function buildQuestionsHTML(list) {
        var html = '';
        list.forEach(function (item, index) {
            var question = typeof item === 'string'
                ? item
                : (item && (item.question || item.text)) || '.';
            var answer = typeof item === 'string' ? '' : ((item && item.answer) || '');
 
            html +=
                '<div style="margin-bottom:18px;padding:18px;border:1px solid var(--card-border);' +
                'border-radius:14px;background:rgba(255,255,255,.12);">' +
                '<div style="font-weight:900;font-size:14px;color:var(--accent-pink);">سوال ' + (index + 1) + '</div>' +
                '<div style="white-space:pre-wrap;line-height:2;font-size:16px;color:var(--text-color);margin-top:8px;">' +
                esc(question) + '</div>' +
                (answer
                    ? '<div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--card-border);">' +
                      '<div style="font-weight:900;color:var(--accent-pink);margin-bottom:6px;">پاسخ:</div>' +
                      '<div style="white-space:pre-wrap;line-height:2;font-size:15px;color:var(--text-color);">' +
                      esc(answer) + '</div></div>'
                    : '') +
                '</div>';
        });
        return html;
    }
 
    window.openQuestionChapter = async function (
        chapterId, chapterTitle, category, parentLessonId, parentLessonName, options
    ) {
        var container = document.getElementById('mainAppContent');
        if (!container) return;
 
        var silent = !!(options && options.silent);
 
        state.currentView = 'question-chapter';
 
        window.currentQuestionChapterId = chapterId;
        window.currentQuestionChapterTitle = chapterTitle;
        window.currentQuestionChapterCategory = category;
        window.currentLessonId = parentLessonId;
        window.currentLessonName = parentLessonName;
        window.currentQuestionCategory = category;
 
        saveLocation({
            t: 'chapter',
            chapterId: chapterId,
            chapterTitle: chapterTitle,
            category: category,
            lessonId: parentLessonId,
            lessonName: parentLessonName
        });
 
        var data;
        var loadError = null;
        try {
            data = await loadChapterData(chapterId, parentLessonId, category);
        } catch (error) {
            console.error('دریافت سوالات این درس ناموفق بود:', error);
            loadError = error;
            data = {};
        }
 
        // اگر کاربر در همین فاصله صفحه را عوض کرده، چیزی نساز
        if (state.currentView !== 'question-chapter' ||
            window.currentQuestionChapterId !== chapterId) {
            return;
        }
 
        var renderCategory = canonicalQuestionCategory(category);
        var list = Array.isArray(data[renderCategory]) ? data[renderCategory] : [];
 
        var bodyHTML = loadError
            ? '<div style="text-align:center;padding:30px;color:var(--text-muted);">' +
              'دریافت سوالات از سرور انجام نشد. اینترنت خود را بررسی کنید.<br><br>' +
              '<button type="button" id="lmsRetryBtn" data-lms-control="1" ' +
              'style="border:none;padding:10px 20px;border-radius:10px;cursor:pointer;' +
              'background:var(--primary);color:#fff;font-family:inherit;font-weight:800;">تلاش دوباره</button></div>'
            : (list.length
                ? buildQuestionsHTML(list)
                : '<div style="text-align:center;padding:30px;color:var(--text-muted);">' +
                  'هنوز سوالی برای این بخش ثبت نشده است.</div>');
 
        container.innerHTML =
            '<section class="glass-card fade-in-up" style="padding:25px;">' +
            '<button type="button" id="lmsBackBtn" data-lms-control="1" ' +
            'style="border:none;padding:10px 18px;border-radius:10px;cursor:pointer;' +
            'background:var(--primary);color:white;font-weight:800;font-family:inherit;margin-bottom:25px;">' +
            '← بازگشت به فهرست درس‌ها</button>' +
            '<div style="text-align:center;margin-bottom:25px;">' +
            '<h2 style="margin:0;font-size:23px;font-weight:900;color:var(--text-color);">' +
            esc(chapterTitle) + '</h2>' +
            '<p style="margin-top:8px;color:var(--text-muted);font-size:13px;">' +
            esc(categoryTitleOf(category)) + '</p></div>' +
            '<div style="min-height:60px;">' + bodyHTML + '</div>' +
            (state.isAdmin
                ? '<div style="margin-top:25px;">' +
                  '<button type="button" id="lmsAdminBtn" data-lms-control="1" ' +
                  'style="width:100%;border:none;padding:14px;border-radius:12px;cursor:pointer;' +
                  'background:#7c3aed;color:white;font-family:inherit;font-size:15px;font-weight:900;">' +
                  '✏️ مدیریت سوالات این درس</button></div>'
                : '') +
            '</section>';
 
        var back = document.getElementById('lmsBackBtn');
        if (back) {
            back.addEventListener('click', function () {
                window.openQuestionCategory(parentLessonId, parentLessonName, category);
            });
        }
 
        var retry = document.getElementById('lmsRetryBtn');
        if (retry) {
            retry.addEventListener('click', function () {
                window.openQuestionChapter(
                    chapterId, chapterTitle, category, parentLessonId, parentLessonName
                );
            });
        }
 
        var adminBtn = document.getElementById('lmsAdminBtn');
        if (adminBtn) {
            adminBtn.addEventListener('click', function () {
                // پنل مدیریت روی همان بخشی باز می‌شود که کاربر داخلش است
                window.showQuestionAdminPanel(chapterId, chapterTitle, category);
            });
        }
 
        afterDynamicRender();
 
        if (typeof updateBreadcrumbs === 'function') {
            try { updateBreadcrumbs(); } catch (e) {}
        }
 
        if (!silent) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };
 
    /* ---------------------------------------------------------
       ۲) پنل مدیریت: باز شدن روی بخش درست + تازه شدن صفحه بعد از بستن
       --------------------------------------------------------- */
 
    (function wrapAdminPanel() {
        var originalShow = window.showQuestionAdminPanel;
        if (typeof originalShow === 'function') {
            window.showQuestionAdminPanel = async function (lessonId, lessonName, initialCategory) {
                await originalShow.call(this, lessonId, lessonName);
                if (initialCategory && initialCategory !== 'textbook' &&
                    typeof renderQuestionAdminCategory === 'function') {
                    renderQuestionAdminCategory(lessonId, lessonName, initialCategory);
                }
            };
        }
 
        var originalClose = window.closeQuestionAdminPanel;
        if (typeof originalClose === 'function') {
            window.closeQuestionAdminPanel = function () {
                originalClose.apply(this, arguments);
 
                // بعد از بستن پنل، صفحه‌ی پشت آن با آخرین سوالات ذخیره‌شده تازه شود
                if (state.currentView === 'question-chapter' && window.currentQuestionChapterId) {
                    window.openQuestionChapter(
                        window.currentQuestionChapterId,
                        window.currentQuestionChapterTitle,
                        window.currentQuestionChapterCategory,
                        window.currentLessonId,
                        window.currentLessonName,
                        { silent: true }
                    );
                }
            };
        }
    })();
 
    /* ---------------------------------------------------------
       ۳) ذخیره‌ی محل در صفحه‌های فهرست سوالات
       --------------------------------------------------------- */
 
    (function wrapCategoryPages() {
        var originalCategory = window.openQuestionCategory;
        if (typeof originalCategory === 'function') {
            window.openQuestionCategory = function (lessonId, lessonName, category) {
                var result = originalCategory.apply(this, arguments);
                saveLocation({ t: 'cat', lessonId: lessonId, lessonName: lessonName, category: category });
                setTimeout(afterDynamicRender, 0);
                return result;
            };
        }
 
        var originalCategories = window.openQuestionCategories;
        if (typeof originalCategories === 'function') {
            window.openQuestionCategories = function (lessonId, lessonName) {
                var result = originalCategories.apply(this, arguments);
                saveLocation({ t: 'cats', lessonId: lessonId, lessonName: lessonName });
                return result;
            };
        }
    })();
 
    /* ---------------------------------------------------------
       ۴) عنوان و توضیح کارت‌ها: ذخیره در Supabase برای همه
       --------------------------------------------------------- */
 
    window.saveQuestionChapterSettings = function (settings) {
        localStorage.setItem('atrak_question_chapter_settings', JSON.stringify(settings));
 
        if (state.isAdmin && typeof saveQuestionChapterSettingsToCloud === 'function') {
            return saveQuestionChapterSettingsToCloud(settings);
        }
        return Promise.resolve(false);
    };
 
    window.editQuestionChapterText = async function (
        lessonId, lessonName, category, chapterId, defaultTitle
    ) {
        if (!state.isAdmin) return;
 
        // آخرین نسخه‌ی سرور را بگیر تا تنظیمات دیگران پاک نشود
        try { await loadQuestionChapterSettingsFromCloud(); } catch (e) {}
 
        var current = getQuestionChapterText(lessonId, category, chapterId, defaultTitle);
 
        var newTitle = prompt('عنوان این بخش را وارد کنید:', current.title);
        if (newTitle === null) return;
 
        var newDescription = prompt('توضیح زیر عنوان را وارد کنید:', current.description);
        if (newDescription === null) return;
 
        var settings = getQuestionChapterSettings();
        var key = lessonId + '__' + category + '__' + chapterId;
 
        settings[key] = {
            title: newTitle.trim() || defaultTitle,
            description: newDescription.trim() || 'برای مشاهده سوالات وارد شوید'
        };
 
        await window.saveQuestionChapterSettings(settings);
 
        window.openQuestionCategory(lessonId, lessonName, category);
    };
 
    /* ---------------------------------------------------------
       ۵) Realtime: تغییرات را بدون پرت کردن کاربر به صفحه‌ی اصلی اعمال کن
       --------------------------------------------------------- */
 
    window.applyCloudStateAfterRealtime = function () {
        try {
            state.theme = localStorage.getItem('atrak_theme') || state.theme;
            applyTheme(state.theme);
 
            // صفحه‌های پویا (مثل سوالات) از نو ساخته نمی‌شوند؛
            // فقط متن‌های ذخیره‌شده روی همان صفحه اعمال می‌شود.
            if (!isDynamicView()) {
                renderCurrentView();
            }
 
            loadSavedImages();
            loadSavedEdits();
            restoreIcons();
            initCarousel();
            generate100IconsList();
            renderAtrakDynamicElements();
 
            if (typeof renderAtrakNews === 'function') {
                try { renderAtrakNews(); } catch (e) {}
            }
        } catch (error) {
            console.warn('اعمال تغییرات لحظه‌ای سایت انجام نشد:', error);
        }
    };
 
    var rtStarted = false;
    var rtClient = null;
    var rtChannel = null;
 
    function onSiteStateChange(payload) {
        var row = payload && payload.new;
        if (!row || typeof row.id !== 'string') return;
 
        var id = row.id;
 
        // ----- تنظیمات و متن‌های کلی سایت -----
        if (id === SUPABASE_ROW_ID) {
            var incoming = row.data;
            if (!incoming || typeof incoming !== 'object') return;
 
            var incomingAt = Number(incoming.updatedAt || 0);
            var localAt = Number(localStorage.getItem('atrak_state_updated_at') || 0);
            if (incomingAt && localAt >= incomingAt) return;
 
            scheduleRealtimeSiteRefresh();
            return;
        }
 
        // مدیر تغییرِ خودش را دوباره دریافت نکند
        if (state && state.isAdmin === true) return;
 
        // ----- عنوان و توضیح کارت‌های درس‌ها -----
        if (id === ATRAK_QCHAPTER_ROW_ID) {
            loadQuestionChapterSettingsFromCloud().then(function () {
                if (state.currentView === 'question-chapters' &&
                    window.currentLessonId && window.currentQuestionCategory) {
                    var y = window.scrollY;
                    window.openQuestionCategory(
                        window.currentLessonId,
                        window.currentLessonName,
                        window.currentQuestionCategory
                    );
                    requestAnimationFrame(function () {
                        window.scrollTo({ top: y, behavior: 'auto' });
                    });
                }
            });
            return;
        }
 
        // ----- متن‌های ویرایش‌شده‌ی صفحه‌های سوالات -----
        if (id.indexOf(PAGE_EDIT_PREFIX) === 0) {
            var key = pageKey();
            if (key && id === pageRowId(key)) applyPageEdits(false);
            return;
        }
 
        // ----- سوالات یک درس -----
        if (id.indexOf(ATRAK_QLESSON_PREFIX) === 0 || id.indexOf('lms_questions_') === 0) {
            loadQuestionsBankFromCloud().then(function () {
                if (state.currentView === 'question-chapter' && window.currentQuestionChapterId) {
                    var y = window.scrollY;
                    window.openQuestionChapter(
                        window.currentQuestionChapterId,
                        window.currentQuestionChapterTitle,
                        window.currentQuestionChapterCategory,
                        window.currentLessonId,
                        window.currentLessonName,
                        { silent: true }
                    ).then(function () {
                        window.scrollTo({ top: y, behavior: 'auto' });
                    });
                }
            });
        }
    }
 
    // main.js این تابع را در آخرین مرحله‌ی بارگذاری سایت صدا می‌زند؛
    // بنابراین همین‌جا بهترین زمان بازگرداندن کاربر به صفحه‌ی قبلی است.
    window.startAtrakRealtime = async function () {
        restoreLocationOnce();
 
        if (rtStarted || !isCloudStorageConfigured()) return;
 
        if (!window.supabase || typeof window.supabase.createClient !== 'function') {
            console.warn('کتابخانه Supabase برای Realtime بارگذاری نشده است.');
            return;
        }
 
        rtStarted = true;
 
        try {
            rtClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
 
            rtChannel = rtClient
                .channel('atrak-site-state-realtime')
                .on(
                    'postgres_changes',
                    { event: '*', schema: 'public', table: 'site_state' },
                    onSiteStateChange
                )
                .subscribe(function (status) {
                    if (status === 'SUBSCRIBED') {
                        console.log('✅ Supabase Realtime فعال شد!');
                    } else {
                        console.warn('وضعیت اتصال Realtime:', status);
                    }
                });
        } catch (error) {
            rtStarted = false;
            console.error('❌ خطا در راه‌اندازی Realtime:', error);
        }
    };
})();
 
 
/* =========================================================
   grade7/data.js
   همه‌ی لینک‌های جزوه‌ها و سوالات پایه‌ی هفتم اینجاست.
 
   برای اضافه کردن لینک جدید فقط همین فایل را ویرایش کنید
   (راهنمای کامل در README.md).
 
   شناسه‌ی درس‌ها:
     m1-p7-lesson1 = قرآن           m1-p7-lesson5 = علوم
     m1-p7-lesson2 = پیام‌های آسمانی  m1-p7-lesson6 = مطالعات اجتماعی
     m1-p7-lesson3 = فارسی           m1-p7-lesson7 = عربی
     m1-p7-lesson4 = ریاضی           m1-p7-lesson8 = انگلیسی
   ========================================================= */
window.GRADE7 = window.GRADE7 || {};
 
 
/* ---------------------------------------------------------
   جزوه‌ها
   هر درس یک آرایه‌ی دو‌تایی است: [ جزوه ۱ ، جزوه ۲ ]
   ترتیب آرایه‌ها = ترتیب درس‌ها (اولی درس ۱، دومی درس ۲ ...)
   --------------------------------------------------------- */
window.GRADE7.notes = {
 
    // ---------------- قرآن هفتم ----------------
    'm1-p7-lesson1': {
        title: 'قرآن هفتم',
        lessons: [
            [   // درس 1
                'https://drive.google.com/file/d/1mm5sp5BKFwE-JZKmAQ6G7JYPk4AyOqdw/view?usp=sharing',
                'https://drive.google.com/file/d/1jWibRtJtYr-ExGM_oeAGxRFdV1r7VYAc/view?usp=sharing'
            ],
            [   // درس 2
                'https://drive.google.com/file/d/1czcGJIDx5rYFuVyzYJK3NDE774IIcn_k/view?usp=sharing',
                'https://drive.google.com/file/d/18SzgM6by1tEpsB37D9xyXvX1bYBVX3kM/view?usp=sharing'
            ],
            [   // درس 3
                'https://drive.google.com/file/d/1wGBzF6cr8avYwU3cvZU6EgxUnD9fYXY0/view?usp=sharing',
                'https://drive.google.com/file/d/1DZ4VG9P-q91z5MMdhRtWTMLGSZHKDJ8n/view?usp=sharing'
            ],
            [   // درس 4
                'https://drive.google.com/file/d/1fJPKMhc5nKp3JByvxLGV5mHia33CcrkY/view?usp=sharing',
                'https://drive.google.com/file/d/1QcFmvSh_SsrTCRkDednJS9w4_Z2WVT5F/view?usp=sharing'
            ],
            [   // درس 5
                'https://drive.google.com/file/d/1kYkL8unNRui5gtFlgQyceB-ad8U3lljE/view?usp=sharing',
                'https://drive.google.com/file/d/12U_nXue_afOCBvezTKSNbAPthZnB9wwQ/view?usp=sharing'
            ],
            [   // درس 6
                'https://drive.google.com/file/d/1IewjMZoSaMhv-pVpw0fjEsI5leMbVkKO/view?usp=sharing',
                'https://drive.google.com/file/d/1M4WhBwQB_J4oBEkxsvWbXumm4WPA97i2/view?usp=sharing'
            ],
            [   // درس 7
                'https://drive.google.com/file/d/1eJHuUEbuqU6m0h7ZRtVlzgnXrfZxjA0n/view?usp=sharing',
                'https://drive.google.com/file/d/1CC2-jO5LCt0mn2lHBoourk7So2AgxAdB/view?usp=sharing'
            ],
            [   // درس 8
                'https://drive.google.com/file/d/1waGve1U86Xk5Zoj2cZD33nHq1krr6e4U/view?usp=sharing',
                'https://drive.google.com/file/d/1kJVClW843HzAHH4f8Doup281jYTZAtyR/view?usp=sharing'
            ],
            [   // درس 9
                'https://drive.google.com/file/d/1JsgXRu_keQr5ohGPdPgz7fULxy9gn1Pi/view?usp=sharing',
                'https://drive.google.com/file/d/1jZTbbCSCkD8-whz4u42ZpZ6Nrb4uM6IL/view?usp=sharing'
            ],
            [   // درس 10
                'https://drive.google.com/file/d/1AiY3aGdDzIP9ZACtKKQumA10NfwDiUEx/view?usp=sharing',
                'https://drive.google.com/file/d/1sZHHQCtnaE_62gSSyyQLYVQ7rezKdrpK/view?usp=sharing'
            ],
            [   // درس 11
                'https://drive.google.com/file/d/1HaRYfAZAcWVcjz0XJKfWFfonf1rnjsvC/view?usp=sharing',
                'https://drive.google.com/file/d/1aStP3G4LyOMOrDM8Fi6XkPXAciBi7xWk/view?usp=sharing'
            ],
            [   // درس 12
                'https://drive.google.com/file/d/16Q4eHFu5cytfXmbqs4czwfM3cyXRO23l/view?usp=sharing',
                'https://drive.google.com/file/d/1elAb28P7ho1RQR_-kd_fit_scPe2qtSm/view?usp=sharing'
            ]
        ]
    }
 
    // ---------------- درس بعدی را اینجا اضافه کنید ----------------
    // ,'m1-p7-lesson2': { title: 'پیام‌های آسمانی هفتم', lessons: [ [لینک۱, لینک۲], ... ] }
};
 
 
/* ---------------------------------------------------------
   سوالات (دکمه‌ی لینک داخل صفحه‌ی سوالات هر درس)
   دسته‌ها: textbook (متن کتاب) | 'first-term' (نوبت اول) | 'second-term' (نوبت دوم)
   کلیدها شماره‌ی درس هستند.
   --------------------------------------------------------- */
window.GRADE7.questions = {
 
    // ---------------- ریاضی هفتم ----------------
    'm1-p7-lesson4': {
        title: 'ریاضی هفتم',
        textbook: {
            1: 'https://drive.google.com/file/d/1X_fDDsD4-Fxk2V9kFa61gqH5sbI92FkL/view?usp=sharing',
            2: 'https://drive.google.com/file/d/1dVyfZj91rTZkLGYz1ju9vjW9evFyKIAk/view?usp=sharing',
            3: 'https://drive.google.com/file/d/18Ci7Kp9lnTXC5aNVkKxZnsWIVLIsELiU/view?usp=sharing',
            4: 'https://drive.google.com/file/d/1IvO0iHtY3POvUdUtpMtd4lbNr8GiZMnp/view?usp=sharing',
            5: 'https://drive.google.com/file/d/10p_fsigU4WJ0xJ5yRXFgA02Wti_W8RY0/view?usp=sharing',
            6: 'https://drive.google.com/file/d/1seYzOL1wTSdK8OQryiCyuYbnTZhpI00H/view?usp=sharing',
            7: 'https://drive.google.com/file/d/1-eg9tEUpR3vIMsy3FfO1e79PD_PIceIf/view?usp=sharing',
            8: 'https://drive.google.com/file/d/14EcaBy2zOZdjU6R26KXAMhOa_RYO6YcP/view?usp=sharing',
            9: 'https://drive.google.com/file/d/1pTsfud1rme607KR3SUBrVI4zoXIYxP-U/view?usp=sharing'
        }
    }
};
 
 
/* =========================================================
   grade7/notes.js
   صفحه‌ی «جزوه‌ها» برای دروس پایه‌ی هفتم.
   داده‌ها از grade7/data.js (window.GRADE7.notes) خوانده می‌شوند.
   این فایل باید بعد از main.js و data.js بارگذاری شود.
   ========================================================= */
(function () {
    'use strict';
 
    var COLOR = 'var(--primary-purple,#4a154b)';
 
    /* استایل ردیف جزوه‌ها: با رفتن ماوس روی هر ردیف، کادرش کمی پررنگ و برجسته می‌شود */
    var NOTES_CSS =
        '.g7-note-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;' +
        'gap:12px;padding:14px 18px;margin-bottom:12px;border-radius:14px;' +
        'border:1px solid var(--card-border);background:rgba(255,255,255,.12);' +
        'transition:background .25s ease,border-color .25s ease,box-shadow .25s ease,transform .25s ease;}' +
        '.g7-note-title{font-weight:900;font-size:16px;color:var(--text-color);transition:color .25s ease;}' +
        '.g7-note-row:hover{border-color:rgba(74,21,75,.45);background:rgba(74,21,75,.07);' +
        'box-shadow:0 10px 24px -14px rgba(74,21,75,.55);transform:translateY(-2px);}' +
        '.g7-note-row:hover{border-color:color-mix(in srgb,var(--primary-purple,#4a154b) 45%,transparent);' +
        'background:color-mix(in srgb,var(--primary-purple,#4a154b) 8%,transparent);' +
        'box-shadow:0 10px 24px -14px color-mix(in srgb,var(--primary-purple,#4a154b) 60%,transparent);}' +
        '.g7-note-row:hover .g7-note-title{color:var(--primary-purple,#4a154b);}' +
        '@media (prefers-reduced-motion:reduce){.g7-note-row{transition:none;}.g7-note-row:hover{transform:none;}}';
 
    function getNotes() {
        return (window.GRADE7 && window.GRADE7.notes) || {};
    }
 
    function toFa(n) {
        return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
    }
 
    function noteButton(url, label) {
        return '<a href="' + url + '" target="_blank" rel="noopener noreferrer" ' +
            'style="display:inline-flex;align-items:center;gap:7px;padding:8px 18px;' +
            'border-radius:10px;border:2px solid ' + COLOR + ';color:' + COLOR + ';' +
            'background:transparent;font-family:inherit;font-size:14px;font-weight:800;' +
            'text-decoration:none;cursor:pointer;transition:background .2s,color .2s;" ' +
            'onmouseover="this.style.background=\'' + COLOR + '\';this.style.color=\'#fff\'" ' +
            'onmouseout="this.style.background=\'transparent\';this.style.color=\'' + COLOR + '\'">' +
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
            'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>' +
            '<polyline points="14 2 14 8 20 8"></polyline></svg>' +
            '<span>' + label + '</span></a>';
    }
 
    var originalNotes = window.openLessonNotes;
    var prevHTML = null;
    var prevView = null;
 
    /* ---------------------------------------------------------
       باز کردن صفحه‌ی جزوه‌ها
       --------------------------------------------------------- */
    window.openLessonNotes = function (lessonId, lessonName) {
        var cfg = getNotes()[String(lessonId || '').trim()];
        var container = document.getElementById('mainAppContent');
 
        // درس‌هایی که هنوز جزوه ندارند مثل قبل عمل می‌کنند
        if (!cfg || !container) {
            if (typeof originalNotes === 'function') return originalNotes.apply(this, arguments);
            return;
        }
 
        if (state.currentView !== 'lesson-notes') {
            prevHTML = container.innerHTML;
            prevView = state.currentView;
        }
        state.currentView = 'lesson-notes';
        window.currentLessonId = lessonId;
        window.currentLessonName = lessonName;
 
        var rows = '';
        cfg.lessons.forEach(function (links, i) {
            var buttons = '';
            links.forEach(function (url, j) {
                if (url) buttons += noteButton(url, 'جزوه ' + toFa(j + 1));
            });
            rows +=
                '<div class="g7-note-row">' +
                '<div class="g7-note-title">' +
                'جزوه درس ' + toFa(i + 1) + ' ' + cfg.title + '</div>' +
                '<div style="display:flex;gap:10px;flex-wrap:wrap;">' + buttons + '</div></div>';
        });
 
        container.innerHTML =
            '<style>' + NOTES_CSS + '</style>' +
            '<section class="glass-card fade-in-up" style="padding:25px;">' +
            '<button type="button" id="notesBackBtn" data-lms-control="1" ' +
            'style="border:none;padding:10px 18px;border-radius:10px;cursor:pointer;' +
            'background:' + COLOR + ';color:white;font-weight:800;font-family:inherit;margin-bottom:25px;">' +
            '← بازگشت</button>' +
            '<div style="text-align:center;margin-bottom:25px;">' +
            '<h2 style="margin:0;font-size:23px;font-weight:900;color:var(--text-color);">جزوه‌های ' + cfg.title + '</h2>' +
            '<p style="margin-top:8px;color:var(--text-muted);font-size:13px;">درس مورد نظر را پیدا کنید و جزوه را باز کنید</p></div>' +
            rows + '</section>';
 
        var back = document.getElementById('notesBackBtn');
        if (back) {
            back.addEventListener('click', function () {
                if (prevHTML !== null) {
                    container.innerHTML = prevHTML;
                    state.currentView = prevView || 'home';
                    prevHTML = null;
                    prevView = null;
                    if (state.isAdmin && typeof enableAdminEditableFields === 'function') {
                        try { enableAdminEditableFields(); } catch (e) {}
                    }
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                    location.reload();
                }
            });
        }
 
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
 
    /* ---------------------------------------------------------
       کارت «جزوه‌ها» در صفحه‌ی درس (ساخته‌شده با lessonCards در main.js)
       مستقیم پیام «به‌زودی فعال می‌شود» را نشان می‌داد و openLessonNotes را
       صدا نمی‌زد. اینجا کلیک روی آن را برای درس‌هایی که جزوه دارند
       به صفحه‌ی جزوه‌ها وصل می‌کنیم.
       --------------------------------------------------------- */
    document.addEventListener('click', function (e) {
        var card = e.target && e.target.closest ? e.target.closest('.drilldown-card') : null;
        if (!card) return;
 
        var handler = card.getAttribute('onclick') || '';
        if (handler.indexOf('alert(') === -1 || handler.indexOf('جزوه') === -1) return;
 
        var section = card.closest('section');
        var titleEl = section && section.querySelector('[data-editable$="-title"]');
        var lessonId = titleEl ? String(titleEl.getAttribute('data-editable')).replace(/-title$/, '') : '';
        var cfg = getNotes()[lessonId];
        if (!cfg) return; // درس بدون جزوه: همان پیام قبلی
 
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        window.openLessonNotes(lessonId, cfg.title);
    }, true);
})();
 
 
/* =========================================================
   grade7/questions.js
   دکمه‌ی لینک فایل (Google Drive) داخل صفحه‌ی سوالات هر درس.
   داده‌ها از grade7/data.js (window.GRADE7.questions) خوانده می‌شوند.
   این فایل باید بعد از lms-fix.js و data.js بارگذاری شود.
   ========================================================= */
(function () {
    'use strict';
 
    var COLOR = 'var(--primary-purple,#4a154b)';
    var BTN_ID = 'driveLinkBtnWrap';
 
    // شناسه‌ی صفحه: <درس>__questions__<دسته>__chapter_<شماره>
    var ID_PATTERN = /^(.+?)__questions__(.+?)__chapter_(.+)$/;
 
    function findLink(chapterId) {
        var m = ID_PATTERN.exec(String(chapterId || ''));
        if (!m) return '';
        var all = (window.GRADE7 && window.GRADE7.questions) || {};
        var lesson = all[m[1]];
        var category = lesson && lesson[m[2]];
        return (category && category[m[3]]) || '';
    }
 
    function injectDriveButton() {
        try {
            var url = findLink(window.currentQuestionChapterId);
            var container = document.getElementById('mainAppContent');
            if (!url || !container || document.getElementById(BTN_ID)) return;
            if (state.currentView !== 'question-chapter') return;
 
            var body = container.querySelector('section > div[style*="min-height"]');
            if (!body) return;
 
            var wrap = document.createElement('div');
            wrap.id = BTN_ID;
            wrap.setAttribute('data-lms-control', '1');
            wrap.style.cssText = 'text-align:center;margin:-8px 0 22px;';
            wrap.innerHTML =
                '<a href="' + url + '" target="_blank" rel="noopener noreferrer" ' +
                'style="display:inline-flex;align-items:center;gap:10px;padding:12px 26px;' +
                'border-radius:12px;border:2px solid ' + COLOR + ';color:' + COLOR + ';' +
                'background:transparent;font-family:inherit;font-size:15px;font-weight:800;' +
                'text-decoration:none;cursor:pointer;transition:background .2s,color .2s;" ' +
                'onmouseover="this.style.background=\'' + COLOR + '\';this.style.color=\'#fff\'" ' +
                'onmouseout="this.style.background=\'transparent\';this.style.color=\'' + COLOR + '\'">' +
                '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
                'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
                '<polyline points="7 10 12 15 17 10"></polyline>' +
                '<line x1="12" y1="15" x2="12" y2="3"></line></svg>' +
                '<span>مشاهده و دانلود فایل سوالات با جواب</span></a>';
 
            body.parentNode.insertBefore(wrap, body);
        } catch (e) {
            console.warn('افزودن دکمه‌ی لینک فایل انجام نشد:', e);
        }
    }
 
    var original = window.openQuestionChapter;
    if (typeof original !== 'function') return;
 
    window.openQuestionChapter = async function () {
        var result = await original.apply(this, arguments);
        injectDriveButton();
        return result;
    };
})();
;
