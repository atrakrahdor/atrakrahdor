/* ATRAK Text Persistence Repair
 * Separates homepage text from the large shared state row, makes LMS page saves
 * immediate on explicit save, verifies anonymous read-back, and prevents false
 * success notices when Supabase rejects a write.
 */
(function () {
  'use strict';

  var STATE_TABLE = 'site_state';
  var MAIN_TEXT_TABLE = 'site_text_edits';
  var MAIN_TEXT_ID = 'main';
  var LMS_PREFIX = 'lms_edits_';
  var SAVE_TIMEOUT_MS = 20000;
  var mainSaveQueue = Promise.resolve();
  var mainTextQueue = Promise.resolve();
  var pageSaveQueue = Promise.resolve();
  var mainAutoSaveTimer = null;
  var pageAutoSaveTimer = null;
  var realtimeClient = null;
  var realtimeChannel = null;
  var toastTimer = null;
  var baseSaveAllEdits = window.saveAllEdits;

  function hasCloudConfig() {
    return typeof SUPABASE_URL === 'string' && !!SUPABASE_URL &&
      typeof SUPABASE_ANON_KEY === 'string' && !!SUPABASE_ANON_KEY;
  }

  function isAdmin() {
    try { return !!(typeof state !== 'undefined' && state && state.isAdmin === true); }
    catch (e) { return false; }
  }

  function adminToken() {
    try {
      if (typeof atrakAdminAccessToken !== 'undefined' && atrakAdminAccessToken) {
        return String(atrakAdminAccessToken).trim();
      }
    } catch (e) {}
    try { return String(sessionStorage.getItem('atrak_admin_access_token') || '').trim(); }
    catch (e) { return ''; }
  }

  function authHeaders() {
    if (!hasCloudConfig()) throw new Error('اتصال Supabase تنظیم نشده است.');
    if (!isAdmin()) throw new Error('برای ذخیرهٔ تغییرات باید وارد حساب مدیریت باشید.');
    var token = adminToken();
    if (!token) throw new Error('نشست امن مدیریت در دسترس نیست؛ یک‌بار خارج شوید و دوباره وارد مدیریت شوید.');
    return {
      apikey: SUPABASE_ANON_KEY,
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal'
    };
  }

  function publicHeaders() {
    if (!hasCloudConfig()) throw new Error('اتصال Supabase تنظیم نشده است.');
    return { apikey: SUPABASE_ANON_KEY, Accept: 'application/json' };
  }

  function restUrl(table, query) {
    return SUPABASE_URL + '/rest/v1/' + table + (query ? '?' + query : '');
  }

  function timeoutFetch(url, options) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, SAVE_TIMEOUT_MS) : null;
    var opts = Object.assign({}, options || {});
    if (controller) opts.signal = controller.signal;
    return fetch(url, opts).finally(function () { if (timer) clearTimeout(timer); });
  }

  function stable(value) {
    if (Array.isArray(value)) return value.map(stable);
    if (value && typeof value === 'object') {
      var out = {};
      Object.keys(value).sort().forEach(function (key) { out[key] = stable(value[key]); });
      return out;
    }
    return value;
  }

  function sameJson(a, b) {
    try { return JSON.stringify(stable(a)) === JSON.stringify(stable(b)); }
    catch (e) { return false; }
  }

  async function responseError(response, label) {
    var detail = await response.text().catch(function () { return ''; });
    return new Error(label + ' (' + response.status + ')' + (detail ? ': ' + detail.slice(0, 900) : ''));
  }

  async function upsertAndVerify(table, row, id, expectedField, expectedValue) {
    var post = await timeoutFetch(restUrl(table, 'on_conflict=id'), {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(row)
    });
    if (!post.ok) throw await responseError(post, 'ثبت اطلاعات در Supabase ناموفق بود');

    /* Verify through the anonymous/public path, not through the admin token. */
    var query = 'select=' + encodeURIComponent(expectedField) + '&id=eq.' + encodeURIComponent(id) + '&limit=1';
    var check = await timeoutFetch(restUrl(table, query), {
      method: 'GET',
      headers: publicHeaders(),
      cache: 'no-store'
    });
    if (!check.ok) throw await responseError(check, 'بازخوانی عمومی اطلاعات ناموفق بود');
    var rows = await check.json();
    if (!Array.isArray(rows) || !rows.length || !sameJson(rows[0][expectedField], expectedValue)) {
      throw new Error('اطلاعات ارسال شد اما نسخهٔ عمومی Supabase همان داده را برنگرداند؛ انتشار تأیید نشد.');
    }
    return true;
  }

  function parseObject(raw) {
    try {
      var value = typeof raw === 'string' ? JSON.parse(raw || '{}') : raw;
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch (e) { return {}; }
  }

  function localValue(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (e) { return fallback; }
  }

  function collectMainEdits() {
    return parseObject(localValue('atrak_saved_edits', '{}'));
  }

  function collectMainStatePayload() {
    return {
      schemaVersion: 4,
      /* Text edits are stored in site_text_edits to keep this row small. */
      edits: '{}',
      icons: localValue('atrak_saved_icons', '{}'),
      images: localValue('atrak_saved_images', '{}'),
      iconColor: localValue('atrak_icon_color', ''),
      theme: localValue('atrak_theme', 'light'),
      /* News are stored independently in public.site_news, never duplicated here. */
      news: '[]',
      components: localValue('atrak_dynamic_elements_v1', '[]'),
      honors: localValue('atrak_honors_v1', '[]'),
      updatedAt: String(Date.now())
    };
  }

  async function saveMainTextEdits() {
    var edits = collectMainEdits();
    var row = { id: MAIN_TEXT_ID, edits: edits, updated_at: new Date().toISOString() };
    var job = mainTextQueue.catch(function () {}).then(function () {
      return upsertAndVerify(MAIN_TEXT_TABLE, row, MAIN_TEXT_ID, 'edits', edits);
    });
    mainTextQueue = job.catch(function (error) { console.error('[AtrakTextSave] homepage text write failed:', error); });
    return job;
  }

  async function saveMainAuxiliaryState() {
    var data = collectMainStatePayload();
    var row = { id: 'main', data: data };
    var post = await timeoutFetch(restUrl(STATE_TABLE, 'on_conflict=id'), {
      method: 'POST', headers: authHeaders(), body: JSON.stringify(row)
    });
    if (!post.ok) throw await responseError(post, 'ذخیرهٔ تنظیمات عمومی سایت ناموفق بود');

    var query = 'select=data&id=eq.main&limit=1';
    var check = await timeoutFetch(restUrl(STATE_TABLE, query), {
      method: 'GET', headers: publicHeaders(), cache: 'no-store'
    });
    if (!check.ok) throw await responseError(check, 'بازخوانی عمومی تنظیمات سایت ناموفق بود');
    var rows = await check.json();
    var saved = rows && rows[0] && rows[0].data;
    if (!saved || String(saved.updatedAt || '') !== data.updatedAt || String(saved.edits || '') !== '{}') {
      throw new Error('تغییرات عمومی سایت از مسیر بازدیدکننده تأیید نشد.');
    }
    try { localStorage.setItem('atrak_state_updated_at', data.updatedAt); } catch (e) {}
    return true;
  }

  async function saveMainStateAndText() {
    var job = mainSaveQueue.catch(function () {}).then(async function () {
      await saveMainTextEdits();
      try {
        await saveMainAuxiliaryState();
      } catch (error) {
        error.textSaved = true;
        throw error;
      }
      return true;
    });
    mainSaveQueue = job.catch(function (error) {
      console.error('[AtrakTextSave] main save failed:', error);
    });
    return job;
  }

  async function fetchMainTextEdits() {
    var query = 'select=edits,updated_at&id=eq.main&limit=1';
    var response = await timeoutFetch(restUrl(MAIN_TEXT_TABLE, query), {
      method: 'GET', headers: publicHeaders(), cache: 'no-store'
    });
    if (!response.ok) throw await responseError(response, 'خواندن متن‌های اصلی از Supabase ناموفق بود');
    var rows = await response.json();
    return Array.isArray(rows) && rows[0] && rows[0].edits && typeof rows[0].edits === 'object'
      ? rows[0].edits : null;
  }

  async function loadMainStateFromCloud() {
    if (!hasCloudConfig()) return false;
    var query = 'select=data&id=eq.main&limit=1';
    var response = await timeoutFetch(restUrl(STATE_TABLE, query), {
      method: 'GET', headers: publicHeaders(), cache: 'no-store'
    });
    if (!response.ok) throw await responseError(response, 'دریافت وضعیت سایت ناموفق بود');
    var rows = await response.json();
    var data = rows && rows[0] && rows[0].data;
    if (!data || typeof data !== 'object') return false;

    var setters = [
      ['icons', 'atrak_saved_icons'],
      ['images', 'atrak_saved_images'],
      ['components', 'atrak_dynamic_elements_v1'],
      ['honors', 'atrak_honors_v1'],
      ['iconColor', 'atrak_icon_color'],
      ['theme', 'atrak_theme']
    ];
    setters.forEach(function (pair) {
      if (typeof data[pair[0]] === 'string') {
        try { localStorage.setItem(pair[1], data[pair[0]]); } catch (e) {}
      }
    });

    /* Prefer the dedicated table. Only use legacy data when the new row does not exist.
       On a network/permission error, keep the current local snapshot instead of replacing it with '{}'. */
    var cloudEdits = null;
    var dedicatedReadSucceeded = false;
    try {
      cloudEdits = await fetchMainTextEdits();
      dedicatedReadSucceeded = true;
    } catch (error) {
      console.warn('[AtrakTextSave] dedicated homepage text read failed; current local edits were preserved:', error);
    }
    if (cloudEdits && typeof cloudEdits === 'object') {
      try { localStorage.setItem('atrak_saved_edits', JSON.stringify(cloudEdits)); } catch (e) {}
    } else if (dedicatedReadSucceeded) {
      var legacyEdits = parseObject(data.edits);
      if (Object.keys(legacyEdits).length) {
        try { localStorage.setItem('atrak_saved_edits', JSON.stringify(legacyEdits)); } catch (e) {}
      }
    }

    if (data.updatedAt) {
      try { localStorage.setItem('atrak_state_updated_at', String(data.updatedAt)); } catch (e) {}
    }
    return true;
  }

  function pageKey() {
    try {
      var view = state && state.currentView;
      if (view === 'question-chapter' && window.currentQuestionChapterId) {
        return 'chapter__' + window.currentQuestionChapterId;
      }
      if (view === 'question-chapters' && window.currentLessonId) {
        return 'cat__' + window.currentLessonId + '__' + (window.currentQuestionCategory || '');
      }
      if (view === 'question-categories' && window.currentLessonId) {
        return 'cats__' + window.currentLessonId;
      }
    } catch (e) {}
    return null;
  }

  function collectLmsPageEdits() {
    var root = document.getElementById('mainAppContent');
    if (!root) throw new Error('صفحهٔ محتوای LMS پیدا نشد.');
    var edits = {};
    Array.prototype.forEach.call(root.querySelectorAll('[data-editable]'), function (el) {
      if (el.hasAttribute('data-lms-control') || el.closest('[data-lms-control]')) return;
      if (el.closest('#adminBanner, #adminLoginModal, #questionAdminModal, #questionEditorModal')) return;
      var id = el.getAttribute('data-editable');
      if (!id) return;
      edits[id] = {
        html: el.innerHTML,
        color: el.style.color || '',
        fontSize: el.style.fontSize || ''
      };
    });
    if (!Object.keys(edits).length) {
      throw new Error('متن قابل ویرایشی در این صفحه پیدا نشد؛ صفحه را تازه‌سازی و دوباره تلاش کن.');
    }
    return edits;
  }

  function saveLmsLocalBackup(edits, key) {
    /* Keep LMS recovery data separate from homepage edits; otherwise page-specific
       data-editable IDs can leak into the homepage's local text snapshot. */
    try {
      var all = parseObject(localValue('atrak_lms_page_edits_v1', '{}'));
      all[key] = { updatedAt: String(Date.now()), edits: edits };
      localStorage.setItem('atrak_lms_page_edits_v1', JSON.stringify(all));
      localStorage.setItem('atrak_lms_last_local_backup', key);
    } catch (e) {}
  }

  function getLmsLocalBackup(key) {
    var all = parseObject(localValue('atrak_lms_page_edits_v1', '{}'));
    var record = all[String(key || '')];
    return record && record.edits && typeof record.edits === 'object' ? record.edits : null;
  }

  async function writeLmsPageEdits(key, edits) {
    var id = LMS_PREFIX + encodeURIComponent(String(key));
    var row = {
      id: id,
      data: { schemaVersion: 2, updatedAt: String(Date.now()), edits: edits }
    };
    var job = pageSaveQueue.catch(function () {}).then(async function () {
      return upsertAndVerify(STATE_TABLE, row, id, 'data', row.data);
    });
    pageSaveQueue = job.catch(function (error) {
      console.error('[AtrakTextSave] LMS save failed:', key, error);
    });
    return job;
  }

  function notify(message, type) {
    var node = document.getElementById('atrak-text-save-toast');
    if (!node) {
      node = document.createElement('div');
      node.id = 'atrak-text-save-toast';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.style.cssText = 'position:fixed;z-index:2147483600;inset:auto 18px 22px 18px;margin-inline:auto;max-width:460px;padding:12px 16px;border-radius:13px;font:700 13px/1.8 Vazirmatn,Tahoma,sans-serif;box-shadow:0 12px 36px rgba(0,0,0,.18);text-align:center;opacity:0;transform:translateY(8px);transition:opacity .18s ease,transform .18s ease;pointer-events:none;';
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.style.background = type === 'error' ? '#7f1d1d' : '#14532d';
    node.style.color = '#fff';
    node.style.opacity = '1';
    node.style.transform = 'translateY(0)';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      node.style.opacity = '0';
      node.style.transform = 'translateY(8px)';
    }, type === 'error' ? 6500 : 3200);
  }

  async function saveLmsCurrentPage(showMessage) {
    var key = pageKey();
    if (!key) throw new Error('شناسهٔ صفحهٔ LMS مشخص نیست.');
    if (!isAdmin()) throw new Error('برای ذخیرهٔ متن‌های LMS باید وارد مدیریت باشید.');
    var edits = collectLmsPageEdits();
    saveLmsLocalBackup(edits, key);
    await writeLmsPageEdits(key, edits);
    if (showMessage) notify('متن‌های این صفحه در Supabase ذخیره و از مسیر عمومی تأیید شدند.', 'success');
    return true;
  }

  function saveLmsLocalOnly() {
    try {
      var key = pageKey();
      if (!key) return;
      var edits = collectLmsPageEdits();
      saveLmsLocalBackup(edits, key);
    } catch (e) {}
  }

  /* Replace the legacy sync function: no swallowing errors and no repeated 1.28 MB text blob. */
  window.syncStateToCloud = function () {
    var job = mainSaveQueue.catch(function () {}).then(saveMainAuxiliaryState);
    mainSaveQueue = job.catch(function (error) {
      console.error('[AtrakTextSave] auxiliary state sync failed:', error);
    });
    return job;
  };

  /* Reload shared homepage text from the dedicated public table on every full cloud restore. */
  window.loadMainStateFromCloud = loadMainStateFromCloud;
  window.loadStateFromCloud = async function () {
    /* Keep startup resilient: one unavailable table must not block other LMS/site data. */
    try { await loadMainStateFromCloud(); }
    catch (error) { console.warn('[AtrakTextSave] homepage state restore failed; local snapshot kept:', error); }
    if (typeof loadQuestionsBankFromCloud === 'function') {
      try { await loadQuestionsBankFromCloud(); }
      catch (error) { console.warn('[AtrakTextSave] question bank restore failed:', error); }
    }
    if (typeof loadQuestionChapterSettingsFromCloud === 'function') {
      try { await loadQuestionChapterSettingsFromCloud(); }
      catch (error) { console.warn('[AtrakTextSave] LMS chapter settings restore failed:', error); }
    }
    return true;
  };

  /* A single save path for both the homepage and dynamic LMS pages. */
  window.saveAllEdits = function (showMessage, syncCloud) {
    var shouldShow = typeof showMessage === 'undefined' ? true : !!showMessage;
    var shouldSync = typeof syncCloud === 'undefined' ? true : !!syncCloud;
    var key = pageKey();

    if (!shouldSync) {
      if (key) saveLmsLocalOnly();
      else if (typeof baseSaveAllEdits === 'function') {
        try { return baseSaveAllEdits(false, false); } catch (e) { console.error(e); }
      }
      return Promise.resolve(false);
    }

    if (!isAdmin()) {
      notify('برای ذخیرهٔ تغییرات باید وارد مدیریت باشید.', 'error');
      return Promise.resolve(false);
    }

    var task;
    if (key) {
      task = saveLmsCurrentPage(false);
    } else {
      try {
        if (typeof baseSaveAllEdits === 'function') baseSaveAllEdits(false, false);
      } catch (error) {
        notify('آماده‌سازی متن‌ها برای ذخیره ناموفق بود: ' + error.message, 'error');
        return Promise.resolve(false);
      }
      task = saveMainStateAndText();
    }

    return Promise.resolve(task).then(function () {
      if (shouldShow) {
        notify(key
          ? 'متن‌های LMS ذخیره شدند و برای بازدیدکنندگان تأیید شدند.'
          : 'متن‌های صفحات اصلی و تنظیمات سایت در Supabase ذخیره و تأیید شدند.', 'success');
      }
      return true;
    }).catch(function (error) {
      console.error('[AtrakTextSave] save failed:', error);
      if (error && error.textSaved) {
        notify('متن‌ها با موفقیت در Supabase ذخیره شدند؛ اما ذخیرهٔ سایر تنظیمات سایت ناموفق بود. ' + (error.message || ''), 'error');
      } else {
        notify('ذخیرهٔ آنلاین انجام نشد؛ تغییرات جدید فقط روی همین دستگاه باقی مانده‌اند. ' + (error && error.message ? error.message : ''), 'error');
      }
      return false;
    });
  };

  /* Save edits in LMS question records through one canonical key, with public read-back. */
  async function saveLessonQuestionsVerified(lessonId, lessonQuestions) {
    if (!isAdmin()) throw new Error('برای ذخیرهٔ سوالات باید وارد مدیریت باشید.');
    if (!hasCloudConfig()) throw new Error('اتصال Supabase تنظیم نشده است.');
    var rowId = 'questions_lesson_' + encodeURIComponent(String(lessonId));
    var data = {
      schemaVersion: 4,
      lessonId: String(lessonId),
      updatedAt: String(Date.now()),
      questions: lessonQuestions || {}
    };
    await upsertAndVerify(STATE_TABLE, { id: rowId, data: data }, rowId, 'data', data);
    window.__atrakQuestionsCloudCache = window.__atrakQuestionsCloudCache || {};
    window.__atrakQuestionsCloudCache[String(lessonId)] = data.questions;
    return true;
  }
  window.saveQuestionsLessonToCloud = saveLessonQuestionsVerified;
  window.saveLmsLessonToCloud = saveLessonQuestionsVerified;

  window.loadQuestionsLessonFromCloud = async function (lessonId) {
    if (!hasCloudConfig()) throw new Error('اتصال Supabase تنظیم نشده است.');
    var rowId = 'questions_lesson_' + encodeURIComponent(String(lessonId));
    var query = 'select=data&id=eq.' + encodeURIComponent(rowId) + '&limit=1';
    var response = await timeoutFetch(restUrl(STATE_TABLE, query), {
      method: 'GET', headers: publicHeaders(), cache: 'no-store'
    });
    if (!response.ok) throw await responseError(response, 'دریافت سوالات درس ناموفق بود');
    var rows = await response.json();
    var data = rows && rows[0] && rows[0].data;
    var questions = data && data.questions && typeof data.questions === 'object' ? data.questions : null;
    if (questions) {
      window.__atrakQuestionsCloudCache = window.__atrakQuestionsCloudCache || {};
      window.__atrakQuestionsCloudCache[String(lessonId)] = questions;
    }
    return questions;
  };

  window.saveQuestionChapterSettingsToCloud = async function (settings) {
    if (!isAdmin()) throw new Error('برای ذخیرهٔ عنوان درس‌ها باید وارد مدیریت باشید.');
    var data = { schemaVersion: 2, updatedAt: String(Date.now()), settings: settings || {} };
    await upsertAndVerify(STATE_TABLE, { id: 'question_chapter_settings', data: data },
      'question_chapter_settings', 'data', data);
    return true;
  };

  var baseEditQuestionChapterText = window.editQuestionChapterText;
  if (typeof baseEditQuestionChapterText === 'function') {
    window.editQuestionChapterText = async function () {
      try { return await baseEditQuestionChapterText.apply(this, arguments); }
      catch (error) {
        console.error('[AtrakTextSave] LMS chapter label save failed:', error);
        notify('عنوان یا توضیح کارت درس ذخیره نشد: ' + (error && error.message ? error.message : ''), 'error');
        return false;
      }
    };
  }

  /* Autosave on edit, without noisy alerts. Manual toolbar save still verifies immediately. */
  function isEditableInput(target) {
    if (!target || !target.closest) return false;
    var editable = target.closest('[data-editable][contenteditable="true"]');
    if (!editable || editable.closest('[data-lms-control], #adminBanner, #adminLoginModal, #questionAdminModal, #questionEditorModal')) return false;
    var root = document.getElementById('mainAppContent');
    return !!(root && root.contains(editable));
  }

  document.addEventListener('input', function (event) {
    if (!isAdmin() || !isEditableInput(event.target)) return;
    var key = pageKey();
    if (key) {
      clearTimeout(pageAutoSaveTimer);
      pageAutoSaveTimer = setTimeout(function () {
        saveLmsCurrentPage(false).catch(function (error) {
          console.error('[AtrakTextSave] LMS autosave failed:', error);
          notify('ذخیرهٔ خودکار متن LMS ناموفق بود. از دکمهٔ ذخیره دوباره اقدام کن.', 'error');
        });
      }, 1400);
    } else {
      clearTimeout(mainAutoSaveTimer);
      mainAutoSaveTimer = setTimeout(function () {
        try {
          if (typeof baseSaveAllEdits === 'function') baseSaveAllEdits(false, false);
          saveMainTextEdits().catch(function (error) {
            console.error('[AtrakTextSave] homepage autosave failed:', error);
            notify('ذخیرهٔ خودکار متن صفحه انجام نشد. از دکمهٔ ذخیره دوباره اقدام کن.', 'error');
          });
        } catch (error) { console.error(error); }
      }, 1600);
    }
  }, true);

  document.addEventListener('focusout', function (event) {
    if (!isAdmin() || !isEditableInput(event.target)) return;
    var key = pageKey();
    if (key) {
      clearTimeout(pageAutoSaveTimer);
      pageAutoSaveTimer = setTimeout(function () {
        saveLmsCurrentPage(false).catch(function (error) {
          console.error('[AtrakTextSave] LMS blur save failed:', error);
        });
      }, 250);
    }
  }, true);

  /* Public Realtime subscription for homepage text edits. */
  function startTextRealtime() {
    if (realtimeChannel || !window.supabase || typeof window.supabase.createClient !== 'function' || !hasCloudConfig()) return;
    try {
      realtimeClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      realtimeChannel = realtimeClient.channel('atrak-public-text-edits')
        .on('postgres_changes', {
          event: '*', schema: 'public', table: MAIN_TEXT_TABLE, filter: 'id=eq.main'
        }, async function () {
          if (isAdmin()) return;
          try {
            var edits = await fetchMainTextEdits();
            if (!edits) return;
            localStorage.setItem('atrak_saved_edits', JSON.stringify(edits));
            var dynamic = !!(state && state.currentView && state.currentView !== 'home' &&
              !(typeof views !== 'undefined' && views[state.currentView]));
            if (!dynamic && typeof loadSavedEdits === 'function') loadSavedEdits();
          } catch (error) {
            console.warn('[AtrakTextSave] realtime homepage text update failed:', error);
          }
        })
        .subscribe();
    } catch (error) {
      realtimeClient = null;
      realtimeChannel = null;
      console.warn('[AtrakTextSave] realtime connection failed:', error);
    }
  }

  function bootRealtime() {
    startTextRealtime();
    if (!realtimeChannel) setTimeout(startTextRealtime, 1200);
  }
  window.addEventListener('atrak:supabase-ready', bootRealtime);
  window.addEventListener('load', bootRealtime);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootRealtime, { once: true });
  } else {
    bootRealtime();
  }

  window.AtrakTextPersistence = {
    saveMainTextEdits: saveMainTextEdits,
    saveMainAuxiliaryState: saveMainAuxiliaryState,
    saveLmsPage: saveLmsCurrentPage,
    fetchMainTextEdits: fetchMainTextEdits,
    pageKey: pageKey,
    getLmsLocalBackup: getLmsLocalBackup,
    version: '2.0.1'
  };

  console.info('[AtrakTextSave] v2.0.1 active: dedicated homepage text table, LMS read-back, refresh-safe restoration, and verified saves.');
})();
