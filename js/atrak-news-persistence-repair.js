/*
 * ATRAK News Persistence Repair
 *
 * News records are stored in public.site_news, not in the large shared
 * public.site_state row. News images are stored as public Storage objects in
 * the existing site-media bucket; only their URLs are written to site_news.
 * Every admin write is verified through the anonymous/public read path.
 */
(function () {
  'use strict';

  var TABLE = 'site_news';
  var ROW_ID = 'main';
  var STORAGE_KEY = 'atrak_school_news_v1';
  var MAX_ITEMS = 100;
  var MAX_IMAGE_BYTES = 5 * 1024 * 1024;
  var saveQueue = Promise.resolve();
  var realtimeClient = null;
  var realtimeChannel = null;
  var migrationPromise = null;
  var lastLoadAt = 0;

  function config() {
    var url = '';
    var key = '';
    try { url = typeof SUPABASE_URL !== 'undefined' ? String(SUPABASE_URL || '') : ''; } catch (e) {}
    try { key = typeof SUPABASE_ANON_KEY !== 'undefined' ? String(SUPABASE_ANON_KEY || '') : ''; } catch (e) {}
    return { url: url.replace(/\/$/, ''), key: key };
  }

  function isAdmin() {
    try { return !!(typeof state !== 'undefined' && state && state.isAdmin === true); }
    catch (e) { return false; }
  }

  function restUrl(query) {
    var cfg = config();
    if (!cfg.url || !cfg.key) throw new Error('اتصال Supabase تنظیم نشده است.');
    return cfg.url + '/rest/v1/' + TABLE + (query ? '?' + query : '');
  }

  function publicHeaders() {
    var cfg = config();
    if (!cfg.key) throw new Error('کلید عمومی Supabase در دسترس نیست.');
    return { apikey: cfg.key, Accept: 'application/json' };
  }

  function writeHeaders() {
    if (!isAdmin()) throw new Error('برای مدیریت و انتشار خبر باید وارد حساب مدیریت باشید.');
    if (typeof getSupabaseWriteHeaders !== 'function') {
      throw new Error('اتصال امن مدیریت در دسترس نیست؛ صفحه را تازه‌سازی و دوباره وارد مدیریت شوید.');
    }
    var headers = getSupabaseWriteHeaders();
    if (!headers) headers = {};
    if (!headers.apikey) headers.apikey = config().key;
    if (!headers.Authorization) {
      var token = '';
      try { token = String(typeof atrakAdminAccessToken !== 'undefined' ? (atrakAdminAccessToken || '') : '').trim(); } catch (e) {}
      if (!token) {
        try { token = String(sessionStorage.getItem('atrak_admin_access_token') || '').trim(); } catch (e) {}
      }
      if (token) headers.Authorization = 'Bearer ' + token;
    }
    if (!headers.Authorization) {
      throw new Error('نشست امن مدیریت برای ذخیره خبر معتبر نیست؛ دوباره وارد مدیریت شوید.');
    }
    headers['Content-Type'] = 'application/json';
    headers.Prefer = 'resolution=merge-duplicates,return=minimal';
    return headers;
  }

  async function readError(response, label) {
    var details = await response.text().catch(function () { return ''; });
    return new Error(label + ' (' + response.status + ')' + (details ? ': ' + details.slice(0, 700) : ''));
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

  function cachedNews() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return null;
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (e) { return null; }
  }

  function storeLocal(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      return true;
    } catch (error) {
      console.warn('[AtrakNews] Cloud news is saved, but local cache could not be updated:', error);
      return false;
    }
  }

  function sanitizeFilePart(value) {
    return String(value || 'item').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'item';
  }

  function asFile(blob, name) {
    var type = String(blob.type || 'image/jpeg').toLowerCase();
    return new File([blob], name, { type: type, lastModified: Date.now() });
  }

  async function prepareNewsImage(file) {
    if (!file || !String(file.type || '').startsWith('image/')) {
      throw new Error('فایل انتخاب‌شده تصویر معتبر نیست.');
    }

    var prepared = file;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(String(file.type).toLowerCase())) {
      throw new Error('فرمت تصویر خبر باید JPG، PNG یا WebP باشد.');
    }

    if (typeof window.atrakCompressImage === 'function') {
      prepared = await window.atrakCompressImage(file, 1600, 0.84);
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(String(prepared.type || '').toLowerCase())) {
      throw new Error('فرمت خروجی تصویر پشتیبانی نمی‌شود. از JPG، PNG یا WebP استفاده کنید.');
    }
    if (prepared.size > MAX_IMAGE_BYTES) {
      throw new Error('حجم تصویر پس از فشرده‌سازی هنوز بیشتر از ۵ مگابایت است. تصویر کوچک‌تری انتخاب کنید.');
    }
    return prepared;
  }

  async function uploadNewsImageFile(file, itemId) {
    if (!isAdmin()) throw new Error('فقط مدیر می‌تواند تصویر خبر بارگذاری کند.');
    if (typeof window.atrakUploadMedia !== 'function') {
      throw new Error('سرویس بارگذاری تصاویر سایت در دسترس نیست.');
    }
    var prepared = await prepareNewsImage(file);
    var pathId = 'news-' + sanitizeFilePart(itemId || ('image-' + Date.now()));
    var url = await window.atrakUploadMedia(prepared, pathId);
    if (!/^https:\/\//i.test(String(url || '')) || url.indexOf('/storage/v1/object/public/site-media/') === -1) {
      throw new Error('آدرس عمومی تصویر از Supabase Storage معتبر نیست.');
    }
    return url;
  }

  async function uploadLegacyDataUrl(dataUrl, itemId) {
    var response;
    try { response = await fetch(dataUrl); }
    catch (error) { throw new Error('خواندن تصویر قدیمی خبر ناموفق بود.'); }
    if (!response.ok) throw new Error('تصویر قدیمی خبر قابل بازیابی نیست.');
    var blob = await response.blob();
    var type = String(blob.type || '').toLowerCase();
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) {
      throw new Error('فرمت تصویر قدیمی خبر قابل انتقال نیست: ' + (type || 'نامشخص'));
    }
    var ext = type === 'image/png' ? 'png' : (type === 'image/webp' ? 'webp' : 'jpg');
    var file = asFile(blob, sanitizeFilePart(itemId) + '.' + ext);
    return uploadNewsImageFile(file, itemId);
  }

  async function normalizeNewsItems(news) {
    if (!Array.isArray(news)) throw new Error('فهرست خبرها معتبر نیست.');
    if (news.length > MAX_ITEMS) throw new Error('حداکثر ۱۰۰ خبر قابل نگهداری است.');

    var seen = Object.create(null);
    var output = [];
    for (var i = 0; i < news.length; i++) {
      var source = news[i] || {};
      var item = Object.assign({}, source);
      item.id = String(item.id || ('news-' + Date.now() + '-' + i)).slice(0, 120);
      if (seen[item.id]) throw new Error('شناسهٔ خبر تکراری است: ' + item.id);
      seen[item.id] = true;
      item.title = String(item.title || '').trim();
      item.date = String(item.date || '').trim();
      item.content = String(item.content || '').trim();
      item.image = String(item.image || '').trim();

      if (!item.title || item.title.length > 180) throw new Error('عنوان خبر شماره ' + (i + 1) + ' خالی یا بیش از حد طولانی است.');
      if (!item.date || item.date.length > 40) throw new Error('تاریخ خبر شماره ' + (i + 1) + ' معتبر نیست.');
      if (!item.content || item.content.length > 100000) throw new Error('متن خبر شماره ' + (i + 1) + ' خالی یا بیش از حد طولانی است.');

      if (/^data:image\//i.test(item.image)) {
        item.image = await uploadLegacyDataUrl(item.image, item.id);
      } else if (item.image && !/^https:\/\//i.test(item.image) && item.image.charAt(0) !== '/') {
        var safeAssetPath = /^(?:\.\/)?assets\/[A-Za-z0-9._/-]+$/.test(item.image) && item.image.split('/').indexOf('..') === -1;
        if (!safeAssetPath) throw new Error('آدرس تصویر خبر باید HTTPS یا مسیر معتبر داخلی سایت باشد.');
      }
      output.push(item);
    }
    return output;
  }

  async function saveNewsToCloud(news) {
    var normalized = await normalizeNewsItems(news);
    var updatedAt = new Date().toISOString();
    var row = { id: ROW_ID, items: normalized, updated_at: updatedAt };

    var post = await fetch(restUrl('on_conflict=id'), {
      method: 'POST',
      headers: writeHeaders(),
      body: JSON.stringify(row),
      cache: 'no-store'
    });
    if (!post.ok) throw await readError(post, 'ثبت خبرها در Supabase ناموفق بود');

    /* Confirm the exact full news array through the visitor/anonymous path. */
    var check = await fetch(restUrl('select=items,updated_at&id=eq.main&limit=1'), {
      method: 'GET', headers: publicHeaders(), cache: 'no-store'
    });
    if (!check.ok) throw await readError(check, 'بازخوانی عمومی خبرها ناموفق بود');
    var rows = await check.json();
    if (!Array.isArray(rows) || !rows[0] || !Array.isArray(rows[0].items) || !sameJson(rows[0].items, normalized)) {
      throw new Error('Supabase همان فهرست خبرهای ارسال‌شده را برای بازدیدکنندگان برنگرداند؛ انتشار تأیید نشد.');
    }

    storeLocal(normalized);
    window.__atrakNewsCloudItems = normalized;
    window.dispatchEvent(new CustomEvent('atrak:news-saved', { detail: { count: normalized.length, updatedAt: rows[0].updated_at || updatedAt } }));
    window.dispatchEvent(new CustomEvent('atrak:news-loaded', { detail: { count: normalized.length, updatedAt: rows[0].updated_at || updatedAt, source: 'supabase' } }));
    return true;
  }

  function saveAtrakNews(news) {
    if (!isAdmin()) return Promise.reject(new Error('برای ذخیره و انتشار خبر باید وارد مدیریت باشید.'));
    var job = saveQueue.catch(function () {}).then(function () { return saveNewsToCloud(news); });
    saveQueue = job.catch(function (error) { console.error('[AtrakNews] save failed:', error); });
    return job;
  }

  async function loadAtrakNewsFromCloud(options) {
    var cfg = config();
    if (!cfg.url || !cfg.key) return false;
    var response = await fetch(restUrl('select=items,updated_at&id=eq.main&limit=1'), {
      method: 'GET', headers: publicHeaders(), cache: 'no-store'
    });
    if (!response.ok) throw await readError(response, 'دریافت خبرهای منتشرشده ناموفق بود');
    var rows = await response.json();
    if (!Array.isArray(rows) || !rows[0] || !Array.isArray(rows[0].items)) return false;

    var items = rows[0].items;
    window.__atrakNewsCloudItems = items;
    storeLocal(items);
    lastLoadAt = Date.now();
    window.dispatchEvent(new CustomEvent('atrak:news-loaded', {
      detail: { count: items.length, updatedAt: rows[0].updated_at || '', source: 'supabase' }
    }));

    var shouldMigrate = (!options || options.migrateLegacy !== false) && isAdmin() &&
      items.some(function (item) { return /^data:image\//i.test(String(item && item.image || '')); });
    if (shouldMigrate) {
      await migrateLegacyNewsImages(items);
    }
    return true;
  }

  async function migrateLegacyNewsImages(items) {
    if (migrationPromise) return migrationPromise;
    migrationPromise = (async function () {
      try {
        var hasLegacy = items.some(function (item) { return /^data:image\//i.test(String(item && item.image || '')); });
        if (!hasLegacy) return true;
        var migrated = await normalizeNewsItems(items);
        await saveNewsToCloud(migrated);
        updateOpenNewsEditor(migrated);
        if (typeof window.renderAtrakNews === 'function') window.renderAtrakNews();
        if (typeof window.renderAtrakNewsArchive === 'function') window.renderAtrakNewsArchive();
        console.info('[AtrakNews] تصاویر Base64 قدیمی به Supabase Storage منتقل شدند.');
        return true;
      } catch (error) {
        console.warn('[AtrakNews] انتقال خودکار تصاویر قدیمی خبر انجام نشد؛ داده‌های اصلی حفظ شده‌اند:', error);
        return false;
      } finally {
        migrationPromise = null;
      }
    })();
    return migrationPromise;
  }

  function updateOpenNewsEditor(items) {
    var editId = document.getElementById('atrakNewsEditId');
    if (!editId || !editId.value) return;
    var item = items.find(function (entry) { return String(entry.id) === String(editId.value); });
    if (!item) return;
    var imageInput = document.getElementById('atrakNewsImageInput');
    if (imageInput) imageInput.value = item.image || '';
    var preview = document.getElementById('atrakNewsImagePreview');
    if (preview) {
      preview.style.display = item.image ? 'block' : 'none';
      preview.innerHTML = item.image
        ? '<img alt="تصویر خبر" src="' + (window.escapeAtrakNewsHTML ? window.escapeAtrakNewsHTML(item.image) : item.image) + '" style="width:180px;height:110px;object-fit:cover;border-radius:12px;border:1px solid var(--card-border);display:block" decoding="async">'
        : '';
    }
  }

  async function handleNewsLocalImage(input) {
    if (!input || !input.files || !input.files[0]) return;
    if (!isAdmin()) { alert('برای بارگذاری تصویر خبر باید وارد مدیریت شوید.'); input.value = ''; return; }
    var file = input.files[0];
    input.value = '';
    try {
      var idNode = document.getElementById('atrakNewsEditId');
      var imageUrl = await uploadNewsImageFile(file, idNode && idNode.value ? idNode.value : 'new');
      var imageInput = document.getElementById('atrakNewsImageInput');
      var preview = document.getElementById('atrakNewsImagePreview');
      if (imageInput) imageInput.value = imageUrl;
      if (preview) {
        preview.style.display = 'block';
        var img = document.createElement('img');
        img.alt = 'تصویر خبر';
        img.src = imageUrl;
        img.decoding = 'async';
        img.style.cssText = 'width:180px;height:110px;object-fit:cover;border-radius:12px;border:1px solid var(--card-border);display:block';
        preview.replaceChildren(img);
      }
    } catch (error) {
      console.error('[AtrakNews] image upload failed:', error);
      alert('بارگذاری تصویر خبر انجام نشد.\n' + (error && error.message ? error.message : 'خطای نامشخص'));
    }
  }

  function startRealtime() {
    if (realtimeChannel || !window.supabase || typeof window.supabase.createClient !== 'function') return;
    var cfg = config();
    if (!cfg.url || !cfg.key) return;
    try {
      realtimeClient = window.supabase.createClient(cfg.url, cfg.key);
      realtimeChannel = realtimeClient.channel('atrak-public-news-live')
        .on('postgres_changes', {
          event: '*', schema: 'public', table: TABLE, filter: 'id=eq.main'
        }, function () {
          if (isAdmin()) return;
          loadAtrakNewsFromCloud({ migrateLegacy: false }).then(function () {
            if (typeof window.renderAtrakNews === 'function') window.renderAtrakNews();
            if (typeof window.renderAtrakNewsArchive === 'function') window.renderAtrakNewsArchive();
          }).catch(function (error) { console.warn('[AtrakNews] realtime refresh failed:', error); });
        })
        .subscribe();
    } catch (error) {
      realtimeChannel = null;
      console.warn('[AtrakNews] realtime connection failed:', error);
    }
  }

  /* Replace the legacy localStorage-only persistence path. */
  window.saveAtrakNews = saveAtrakNews;
  window.loadAtrakNewsFromCloud = loadAtrakNewsFromCloud;
  window.handleAtrakNewsLocalImage = handleNewsLocalImage;

  /* The normal cloud restore now loads the dedicated public news table afterwards. */
  var baseLoadState = window.loadStateFromCloud;
  window.loadStateFromCloud = async function () {
    if (typeof baseLoadState === 'function') await baseLoadState.apply(this, arguments);
    try {
      await loadAtrakNewsFromCloud();
    } catch (error) {
      console.warn('[AtrakNews] Cloud news could not be loaded; existing local copy was preserved:', error);
    }
    return true;
  };

  /* Always open the manager from the latest public database snapshot, not a stale local cache. */
  var baseOpenNewsAdmin = window.openAtrakNewsAdmin;
  if (typeof baseOpenNewsAdmin === 'function') {
    window.openAtrakNewsAdmin = function () {
      var self = this;
      var args = arguments;
      if (!isAdmin()) return baseOpenNewsAdmin.apply(self, args);
      return loadAtrakNewsFromCloud().catch(function (error) {
        console.warn('[AtrakNews] Admin news refresh failed; retaining the last local snapshot:', error);
        alert('دریافت تازه‌ترین خبرها از سرور انجام نشد. اطلاعات ذخیره‌شده قبلی پاک نشده‌اند؛ اتصال را بررسی کنید.');
        return false;
      }).then(function () {
        var result = baseOpenNewsAdmin.apply(self, args);
        if (typeof window.renderAtrakNewsAdminList === 'function') window.renderAtrakNewsAdminList();
        return result;
      });
    };
  }

  window.addEventListener('atrak:supabase-ready', startRealtime);
  function init() {
    startRealtime();
    /* If the admin was already authenticated at startup, migrate legacy embedded images. */
    if (isAdmin()) {
      loadAtrakNewsFromCloud().catch(function (error) { console.warn('[AtrakNews] Startup news restore failed:', error); });
    }
    [1200, 3000, 6500].forEach(function (delay) { setTimeout(startRealtime, delay); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
