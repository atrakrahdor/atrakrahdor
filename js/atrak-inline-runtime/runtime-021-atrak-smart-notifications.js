/* Atrak Smart Notifications — in-app inbox, read state, opt-in browser alerts and admin publishing. */
(function () {
  'use strict';

  var ROOT_ID = 'atrakNotificationsRoot';
  var READ_KEY = 'atrak_notifications_read_v1';
  var SEEN_KEY = 'atrak_notifications_seen_v1';
  var PROMPT_KEY = 'atrak_browser_notification_prompt_v1';
  var PUSH_ENDPOINT_KEY = 'atrak_web_push_endpoint_v1';
  var PUSH_READY_KEY = 'atrak_web_push_ready_v1';
  var PUSH_VAPID_KEY = 'atrak_web_push_vapid_public_v1';
  var lastAuthAccessToken = '';
  var cachedVapidPublicKey = '';
  var cachedVapidReady = false;
  var serviceWorkerReadyPromise = null;
  var refreshTimer = null;
  var promptCheckInFlight = false;
  var promptShownForUser = '';
  var authListenerBound = false;
  var state = { items: [], readIds: new Set(), userId: null, loading: false, initialized: false };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function projectConfig() {
    var url = '';
    var key = '';
    try { if (typeof SUPABASE_URL !== 'undefined') url = SUPABASE_URL; } catch (e) {}
    try { if (typeof SUPABASE_ANON_KEY !== 'undefined') key = SUPABASE_ANON_KEY; } catch (e) {}
    return { url: url, key: key };
  }

  function client() {
    try { return typeof window.getStudentAuthClient === 'function' ? window.getStudentAuthClient() : null; }
    catch (e) { return null; }
  }

  function isAdmin() {
    try { return typeof window.atrakIsAdminNow === 'function' && window.atrakIsAdminNow() === true; }
    catch (e) { return false; }
  }

  function adminToken() {
    try { return typeof atrakAdminAccessToken !== 'undefined' ? String(atrakAdminAccessToken || '') : (sessionStorage.getItem('atrak_admin_access_token') || ''); }
    catch (e) { return ''; }
  }

  function readLocalIds() {
    try {
      var parsed = JSON.parse(localStorage.getItem(READ_KEY) || '[]');
      return new Set(Array.isArray(parsed) ? parsed.filter(function (id) { return typeof id === 'string'; }) : []);
    } catch (e) { return new Set(); }
  }

  function saveLocalIds() {
    try { localStorage.setItem(READ_KEY, JSON.stringify(Array.from(state.readIds).slice(-300))); } catch (e) {}
  }

  function icon(name) {
    var paths = {
      bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
      close: '<path d="m18 6-12 12M6 6l12 12"/>',
      check: '<path d="m5 12 4 4L19 6"/>',
      shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
      sparkles: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || paths.bell) + '</svg>';
  }

  function categoryLabel(category) {
    return ({ important: 'مهم', academic: 'آموزشی', system: 'سامانه', support: 'پشتیبانی', general: 'عمومی' })[category] || 'عمومی';
  }

  function formatDate(value) {
    try { return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
    catch (e) { return ''; }
  }

  function safeActionUrl(value) {
    var raw = String(value || '').trim();
    if (!raw) return '';
    if (/^\?page=[a-z0-9-]+$/i.test(raw)) return raw;
    try {
      var parsed = new URL(raw, window.location.origin);
      if (parsed.protocol !== 'https:' && parsed.origin !== window.location.origin) return '';
      if (parsed.origin !== window.location.origin && parsed.protocol !== 'https:') return '';
      return parsed.href;
    } catch (e) { return ''; }
  }

  function readId(item) { return String(item && item.id || ''); }

  function isRead(item) {
    return state.readIds.has(readId(item));
  }

  function updateBadges() {
    var unread = state.items.filter(function (item) { return !isRead(item); }).length;
    document.querySelectorAll('[data-atrak-notification-button] .atrak-notification-badge').forEach(function (badge) {
      badge.textContent = unread > 99 ? '۹۹+' : String(unread);
      badge.hidden = unread === 0;
    });
    var summary = document.getElementById('atrakNotificationUnreadCount');
    if (summary) summary.textContent = unread ? (unread.toLocaleString('fa-IR') + ' اعلان خوانده‌نشده') : 'همه اعلان‌ها خوانده شده‌اند';
  }

  async function getUser() {
    var c = client();
    if (!c || !c.auth) return null;
    try {
      var result = await c.auth.getUser();
      if (!result.error && result.data && result.data.user) return result.data.user;
    } catch (e) {}
    return null;
  }

  async function fetchItems() {
    if (state.loading) return;
    state.loading = true;
    renderLoading();
    try {
      var cfg = projectConfig();
      var c = client();
      var rows = null;
      if (isAdmin() && adminToken() && cfg.url && cfg.key) {
        var adminResponse = await fetch(cfg.url + '/rest/v1/atrak_notifications?select=id,title,body,category,audience,action_label,action_url,is_published,published_at,expires_at,created_at&order=published_at.desc&limit=50', {
          headers: { apikey: cfg.key, Authorization: 'Bearer ' + adminToken() }
        });
        if (!adminResponse.ok) throw new Error('خواندن اعلان‌ها برای مدیر ناموفق بود.');
        rows = await adminResponse.json();
      } else {
        if (!c) throw new Error('اتصال به سامانه اعلان‌ها در دسترس نیست.');
        var response = await c.from('atrak_notifications')
          .select('id,title,body,category,audience,action_label,action_url,published_at,expires_at,created_at')
          .eq('is_published', true)
          .order('published_at', { ascending: false })
          .limit(40);
        if (response.error) throw response.error;
        rows = response.data || [];
      }
      var now = Date.now();
      state.items = (Array.isArray(rows) ? rows : []).filter(function (item) {
        if (isAdmin()) return true;
        var published = Date.parse(item.published_at || item.created_at || '') || 0;
        var expires = item.expires_at ? Date.parse(item.expires_at) : Infinity;
        return item.is_published !== false && published <= now && expires > now;
      });
      state.readIds = readLocalIds();
      var user = await getUser();
      state.userId = user ? user.id : null;
      if (user && c) {
        try {
          var receipts = await c.from('atrak_notification_reads').select('notification_id').eq('user_id', user.id).limit(500);
          if (!receipts.error && Array.isArray(receipts.data)) receipts.data.forEach(function (row) { state.readIds.add(String(row.notification_id)); });
        } catch (e) {}
      }
      saveLocalIds();
      notifyNewItems(state.items);
      renderItems();
      state.initialized = true;
    } catch (error) {
      console.warn('Atrak notifications could not be loaded:', error);
      renderError();
    } finally {
      state.loading = false;
      updateBadges();
    }
  }

  async function getNotificationServiceWorkerRegistration() {
    if (window.location.protocol === 'file:') {
      throw new Error('برای فعال‌سازی اعلان‌ها، سایت را از نشانی اصلی اترک باز کنید.');
    }
    if (!('serviceWorker' in navigator)) {
      throw new Error('مرورگر شما امکان دریافت اعلان را ندارد. لطفاً از نسخه به‌روز Chrome یا Edge استفاده کنید.');
    }
    if (!window.isSecureContext) {
      throw new Error('برای فعال‌سازی اعلان‌ها، سایت را از نشانی امن اترک باز کنید.');
    }

    // Resolve the app root from the current page. This is important for GitHub
    // Pages projects that run under /repository-name/ rather than the domain root.
    var appBaseUrl = new URL('./', document.baseURI || window.location.href);
    // Use the same worker as the offline cache. One registration per app scope
    // keeps cache handling and Web Push events in a single active worker.
    var serviceWorkerUrl = new URL('sw.js', appBaseUrl);

    try {
      // Register the exact worker and exact app scope instead of accepting an
      // unrelated registration returned for the current page.
      var registration = await navigator.serviceWorker.register(serviceWorkerUrl.href, {
        scope: appBaseUrl.pathname,
        updateViaCache: 'none'
      });

      // The worker calls skipWaiting(), so a fresh install should activate quickly.
      // Do not mistake an installing worker for a ready Push registration.
      if (!registration.active || registration.active.state !== 'activated') {
        var worker = registration.installing || registration.waiting || registration.active;
        if (worker) {
          await new Promise(function (resolve, reject) {
            var settled = false;
            var timeoutId = window.setTimeout(function () {
              finish(new Error('فعال‌سازی اعلان‌ها کامل نشد. لطفاً صفحه را تازه‌سازی و دوباره تلاش کنید.'));
            }, 12000);

            function finish(error) {
              if (settled) return;
              settled = true;
              window.clearTimeout(timeoutId);
              worker.removeEventListener('statechange', checkState);
              if (error) reject(error);
              else resolve();
            }

            function checkState() {
              if (registration.active && registration.active.state === 'activated') finish();
              else if (worker.state === 'redundant') finish(new Error('فعال‌سازی اعلان‌ها در این دستگاه انجام نشد. لطفاً دوباره تلاش کنید.'));
            }

            worker.addEventListener('statechange', checkState);
            checkState();
          });
        }
      }

      if (!registration.active || registration.active.state !== 'activated') {
        throw new Error('فعال‌سازی اعلان‌ها در این دستگاه انجام نشد. لطفاً صفحه را تازه‌سازی کنید.');
      }
      if (!registration.pushManager || typeof registration.pushManager.subscribe !== 'function') {
        throw new Error('مرورگر شما امکان دریافت اعلان را ندارد. لطفاً از نسخه به‌روز مرورگر استفاده کنید.');
      }
      return registration;
    } catch (e) {
      console.warn('Atrak notification service worker registration failed:', e);
      throw new Error('فعال‌سازی اعلان‌ها انجام نشد. لطفاً صفحه را تازه‌سازی کنید و دوباره تلاش کنید.');
    }
  }

  async function resolveNotificationServiceWorkerRegistration() {
    if (serviceWorkerReadyPromise) {
      try {
        var cachedRegistration = await serviceWorkerReadyPromise;
        if (cachedRegistration && cachedRegistration.active && cachedRegistration.pushManager) return cachedRegistration;
      } catch (e) {
        // A failed warm-up must not poison future attempts; retry on demand.
        console.warn('Atrak notification warm-up failed; retrying on demand:', e);
      }
    }

    serviceWorkerReadyPromise = getNotificationServiceWorkerRegistration();
    try {
      var registration = await serviceWorkerReadyPromise;
      if (!registration || !registration.pushManager) throw new Error('آماده‌سازی اعلان‌ها کامل نشد. لطفاً دوباره تلاش کنید.');
      return registration;
    } catch (e) {
      serviceWorkerReadyPromise = null;
      throw e;
    }
  }

  function webPushAvailable() {
    return browserNotificationAvailable() && ('serviceWorker' in navigator) && ('PushManager' in window);
  }

  function base64UrlToUint8Array(value) {
    var normalized = String(value || '').replace(/-/g, '+').replace(/_/g, '/');
    while (normalized.length % 4) normalized += '=';
    var raw = atob(normalized);
    var bytes = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
  }

  async function currentAccessToken() {
    var c = client();
    if (c && c.auth && typeof c.auth.getSession === 'function') {
      try {
        var result = await c.auth.getSession();
        var token = result && result.data && result.data.session && result.data.session.access_token;
        if (token) return String(token);
      } catch (e) {}
    }
    return adminToken() || lastAuthAccessToken || '';
  }

  async function callWebPushService(payload, token) {
    var cfg = projectConfig();
    if (!cfg.url || !cfg.key) throw new Error('اتصال به سامانه اعلان‌ها برقرار نشد. لطفاً دوباره تلاش کنید.');
    var headers = { apikey: cfg.key, 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    else headers.Authorization = 'Bearer ' + cfg.key;
    var response = await fetch(cfg.url + '/functions/v1/atrak-web-push', {
      method: 'POST', headers: headers, body: JSON.stringify(payload)
    });
    var result = await response.json().catch(function () { return {}; });
    if (!response.ok || result.ok === false) {
      console.warn('Atrak web push service returned an unsuccessful response:', response.status, result);
      throw new Error('سرویس اعلان‌ها در حال حاضر آماده نیست. لطفاً کمی بعد دوباره تلاش کنید.');
    }
    return result;
  }

  function currentDeviceLabel() {
    var ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua)) return 'Apple mobile';
    if (/Android/i.test(ua)) return 'Android';
    if (/Windows/i.test(ua)) return 'Windows desktop';
    if (/Macintosh|Mac OS/i.test(ua)) return 'Mac';
    if (/Linux/i.test(ua)) return 'Linux';
    return 'Browser device';
  }

  async function savePushSubscription(subscription, student) {
    var token = await currentAccessToken();
    if (!token || !student || !student.id) throw new Error('برای فعال‌سازی اعلان‌ها، ابتدا با حساب کاربری خود وارد شوید.');
    var result = await callWebPushService({
      action: 'subscribe',
      subscription: subscription.toJSON ? subscription.toJSON() : subscription,
      user_agent: String(navigator.userAgent || '').slice(0, 240),
      device_label: currentDeviceLabel()
    }, token);
    try {
      localStorage.setItem(PUSH_ENDPOINT_KEY, String(subscription.endpoint || ''));
      localStorage.setItem(PUSH_READY_KEY, String(student.id));
    } catch (e) {}
    return result;
  }

  async function activateWebPushForStudent(student, button) {
    if (!webPushAvailable()) {
      if (button) button.textContent = iosNeedsHomeScreen() ? 'راهنمای فعال‌سازی اعلان در آیفون' : 'اعلان‌ها در این مرورگر در دسترس نیستند';
      throw new Error(iosNeedsHomeScreen()
        ? 'برای دریافت اعلان در آیفون یا آیپد، سایت اترک را از مرورگر Safari به صفحه اصلی اضافه کنید و سپس آن را از همان آیکون باز کنید.'
        : 'این مرورگر امکان دریافت اعلان را ندارد. لطفاً از مرورگر به‌روز و نشانی امن سایت استفاده کنید.');
    }
    var registration = await resolveNotificationServiceWorkerRegistration();
    var publicKey = cachedVapidPublicKey;
    if (!publicKey || !cachedVapidReady) {
      var config = await callWebPushService({ action: 'config' }, '');
      publicKey = String(config.public_key || '');
      cachedVapidPublicKey = publicKey;
      cachedVapidReady = config.push_ready === true;
    }
    if (!publicKey) throw new Error('سرویس اعلان در حال حاضر آماده نیست. لطفاً کمی بعد دوباره تلاش کنید.');
    if (!cachedVapidReady) {
      throw new Error('فعال‌سازی اعلان‌ها در حال حاضر امکان‌پذیر نیست. لطفاً کمی بعد دوباره تلاش کنید.');
    }
    var user = await getPushEligibleUser();
    if (!user || String(user.id) !== String(student.id)) throw new Error('نشست کاربری شما معتبر نیست. لطفاً دوباره وارد حساب شوید.');
    var subscription = await registration.pushManager.getSubscription();
    var previousVapidKey = '';
    try { previousVapidKey = localStorage.getItem(PUSH_VAPID_KEY) || ''; } catch (e) {}
    // Existing subscriptions created by an older build may use another VAPID key.
    // Recreate them when the public key changes (or was never recorded) so that
    // the browser endpoint and the server's private key always belong to one pair.
    if (subscription && previousVapidKey !== publicKey) {
      var oldEndpoint = String(subscription.endpoint || '');
      try { await subscription.unsubscribe(); } catch (unsubscribeError) { console.warn('Atrak could not unsubscribe the previous Push key:', unsubscribeError); }
      if (oldEndpoint) {
        try { await callWebPushService({ action: 'unsubscribe', endpoint: oldEndpoint }, await currentAccessToken()); }
        catch (removeError) { console.warn('Atrak could not remove the previous server Push endpoint:', removeError); }
      }
      subscription = null;
      try { localStorage.removeItem(PUSH_ENDPOINT_KEY); localStorage.removeItem(PUSH_READY_KEY); } catch (e) {}
    }
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64UrlToUint8Array(publicKey)
      });
    }
    var saved = await savePushSubscription(subscription, student);
    try { localStorage.setItem(PUSH_VAPID_KEY, publicKey); } catch (e) {}
    writePromptRecord(student.id, { enabled: true, pushEnabled: true, enabledAt: Date.now() });
    updateBrowserPermissionButton();
    return saved;
  }

  function iosNeedsHomeScreen() {
    var isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var standalone = !!(window.navigator && window.navigator.standalone) || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    return isIos && !standalone;
  }

  function primeWebPushAssets() {
    if (!webPushAvailable()) return;
    if (!serviceWorkerReadyPromise) {
      serviceWorkerReadyPromise = getNotificationServiceWorkerRegistration();
      serviceWorkerReadyPromise.catch(function (error) {
        console.warn('Atrak notification service worker warm-up failed:', error);
        // Clear only the failed promise so the next user action can retry.
        serviceWorkerReadyPromise = null;
      });
    }
    if (!cachedVapidPublicKey || !cachedVapidReady) {
      callWebPushService({ action: 'config' }, '').then(function (config) {
        cachedVapidPublicKey = String(config.public_key || '');
        cachedVapidReady = config.push_ready === true;
      }).catch(function (error) {
        console.warn('Atrak VAPID public key is not available yet:', error);
      });
    }
  }

  async function getPushEligibleUser() {
    if (isAdmin()) {
      var adminUser = await getUser();
      return adminUser ? { id: String(adminUser.id), name: 'مدیر اترک' } : null;
    }
    return await getVerifiedStudent();
  }

  function dispatchBrowserNotification(item) {
    var title = String(item.title || 'اعلان جدید اترک').slice(0, 120);
    var actionUrl = safeActionUrl(item.action_url) || window.location.href;
    var options = {
      body: String(item.body || '').slice(0, 180),
      tag: 'atrak-' + item.id,
      icon: "./assets/images/b11aac845468666d.png",
      badge: "./assets/images/b11aac845468666d.png",
      dir: 'rtl',
      lang: 'fa',
      data: { url: actionUrl, notificationId: String(item.id) }
    };
    getNotificationServiceWorkerRegistration().then(function (registration) {
      if (registration && typeof registration.showNotification === 'function') {
        registration.showNotification(title, options).catch(function () {});
        return;
      }
      // Desktop fallback for browsers that support Notification but not Service Worker.
      try {
        var notification = new Notification(title, options);
        notification.onclick = function () { window.focus(); openDrawer(); notification.close(); };
      } catch (e) {}
    });
  }

  function notifyNewItems(items) {
    var previous = [];
    var pushReadyForCurrentDevice = false;
    try { previous = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'); } catch (e) {}
    if (!Array.isArray(previous)) previous = [];
    try { pushReadyForCurrentDevice = !!localStorage.getItem(PUSH_ENDPOINT_KEY); } catch (e) {}
    // The operating system notification is sent by the Web Push service worker.
    // Keep the old foreground-only notification as a fallback for devices not yet subscribed.
    if (state.initialized && !pushReadyForCurrentDevice && 'Notification' in window && Notification.permission === 'granted') {
      items.forEach(function (item) {
        if (previous.indexOf(String(item.id)) === -1 && !isRead(item)) dispatchBrowserNotification(item);
      });
    }
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(items.map(function (item) { return String(item.id); }).slice(0, 100))); } catch (e) {}
  }

  function renderLoading() {
    var list = document.getElementById('atrakNotificationsList');
    if (list) list.innerHTML = '<div class="atrak-notification-state"><span class="atrak-notification-spinner"></span><strong>در حال دریافت اعلان‌ها…</strong></div>';
  }

  function renderError() {
    var list = document.getElementById('atrakNotificationsList');
    if (list) list.innerHTML = '<div class="atrak-notification-state is-error"><strong>اعلان‌ها در حال حاضر بارگذاری نمی‌شوند</strong><p>لطفاً اتصال اینترنت را بررسی کنید و دوباره تلاش کنید. اگر مشکل ادامه داشت، بعداً دوباره سر بزنید.</p></div>';
  }

  function renderItems() {
    var list = document.getElementById('atrakNotificationsList');
    if (!list) return;
    if (!state.items.length) {
      list.innerHTML = '<div class="atrak-notification-state"><span class="atrak-notification-empty-icon">' + icon('bell') + '</span><strong>فعلاً اعلان تازه‌ای نداریم</strong><p>اطلاعیه‌های مهم و آموزشی اترک در همین قسمت نمایش داده می‌شوند.</p></div>';
      updateBadges();
      return;
    }
    list.innerHTML = state.items.map(function (item) {
      var url = safeActionUrl(item.action_url);
      return '<article class="atrak-notification-item ' + (isRead(item) ? 'is-read' : 'is-unread') + '" data-notification-id="' + esc(item.id) + '">' +
        '<div class="atrak-notification-item-top"><span class="atrak-notification-category is-' + esc(item.category || 'general') + '">' + esc(categoryLabel(item.category)) + '</span><time>' + esc(formatDate(item.published_at || item.created_at)) + '</time></div>' +
        '<h3>' + esc(item.title) + '</h3><p>' + esc(item.body) + '</p>' +
        '<div class="atrak-notification-item-actions">' +
          (url ? '<button type="button" class="atrak-notification-open" data-open-notification="' + esc(item.id) + '">' + esc(item.action_label || 'مشاهده جزئیات') + ' ' + icon('arrow') + '</button>' : '') +
          (!isRead(item) ? '<button type="button" class="atrak-notification-mark-read" data-read-notification="' + esc(item.id) + '">علامت‌گذاری به‌عنوان خوانده‌شده</button>' : '<span class="atrak-notification-read-label">خوانده‌شده</span>') +
        '</div></article>';
    }).join('');
    updateBadges();
  }

  async function persistRead(id) {
    state.readIds.add(String(id));
    saveLocalIds();
    if (state.userId) {
      var c = client();
      if (c) {
        try { await c.from('atrak_notification_reads').upsert({ notification_id: id, user_id: state.userId }, { onConflict: 'notification_id,user_id' }); }
        catch (e) {}
      }
    }
    renderItems();
  }

  async function markAllRead() {
    var ids = state.items.map(readId).filter(Boolean);
    ids.forEach(function (id) { state.readIds.add(id); });
    saveLocalIds();
    if (state.userId && ids.length) {
      var c = client();
      if (c) {
        try {
          await c.from('atrak_notification_reads').upsert(ids.map(function (id) { return { notification_id: id, user_id: state.userId }; }), { onConflict: 'notification_id,user_id' });
        } catch (e) {}
      }
    }
    renderItems();
  }

  function createAdminComposer() {
    return '<section class="atrak-notification-admin"><div class="atrak-notification-admin-head"><strong>' + icon('shield') + ' انتشار اعلان جدید</strong><span>ویژه مدیران</span></div>' +
      '<form id="atrakNotificationAdminForm"><label>عنوان اعلان<input name="title" maxlength="120" required placeholder="مثلاً اطلاعیه آموزشی جدید"></label>' +
      '<label>متن اعلان<textarea name="body" maxlength="1200" rows="3" required placeholder="متن روشن و کوتاه اعلان را بنویسید…"></textarea></label>' +
      '<div class="atrak-notification-admin-row"><label>دسته‌بندی<select name="category"><option value="general">عمومی</option><option value="academic">آموزشی</option><option value="important">مهم</option><option value="system">سامانه</option><option value="support">پشتیبانی</option></select></label>' +
      '<label>مخاطب<select name="audience"><option value="all">همه بازدیدکنندگان</option><option value="signed_in">کاربران واردشده</option><option value="admins">مدیران سایت</option></select></label></div>' +
      '<label>پیوند اختیاری<input name="action_url" maxlength="320" placeholder="?page=news-archive"></label>' +
      '<button type="submit" class="atrak-notification-publish">انتشار اعلان ' + icon('send') + '</button><p class="atrak-notification-admin-status" id="atrakNotificationAdminStatus" aria-live="polite"></p></form></section>';
  }

  function ensureRoot() {
    if (document.getElementById(ROOT_ID)) return;
    var root = document.createElement('div');
    root.id = ROOT_ID;
    root.innerHTML = '<div class="atrak-notifications-backdrop" data-close-notifications></div>' +
      '<aside class="atrak-notifications-drawer" role="dialog" aria-modal="true" aria-labelledby="atrakNotificationsTitle" aria-hidden="true">' +
        '<header class="atrak-notifications-header"><div><span class="atrak-notifications-kicker">مرکز اطلاع‌رسانی اترک</span><h2 id="atrakNotificationsTitle">اعلان‌های هوشمند</h2><p id="atrakNotificationUnreadCount">در حال بررسی اعلان‌ها</p></div><button type="button" class="atrak-notifications-close" aria-label="بستن اعلان‌ها" data-close-notifications>' + icon('close') + '</button></header>' +
        '<div class="atrak-notifications-tools"><button type="button" id="atrakNotificationsMarkAll">' + icon('check') + ' خواندن همه</button><button type="button" id="atrakNotificationsBrowserPermission">' + icon('bell') + ' فعال‌سازی اعلان مرورگر</button></div>' +
        '<div id="atrakNotificationsList" class="atrak-notifications-list" aria-live="polite"></div>' +
        '<div id="atrakNotificationAdminSlot"></div>' +
        '<footer class="atrak-notifications-footer">با فعال‌سازی اعلان‌ها، اطلاعیه‌های اترک می‌توانند حتی هنگام بسته‌بودن سایت به این دستگاه ارسال شوند. برای هر دستگاه، فعال‌سازی و اجازه دریافت اعلان جداگانه انجام می‌شود.</footer>' +
      '</aside>';
    document.body.appendChild(root);
    root.addEventListener('click', handleRootClick);
    root.querySelector('#atrakNotificationAdminSlot').innerHTML = isAdmin() ? createAdminComposer() : '';
    var form = document.getElementById('atrakNotificationAdminForm');
    if (form) form.addEventListener('submit', publishNotification);
  }

  function launcherButton() {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'atrak-notification-trigger';
    button.setAttribute('data-atrak-notification-button', 'true');
    button.setAttribute('aria-label', 'باز کردن اعلان‌های اترک');
    button.setAttribute('aria-haspopup', 'dialog');
    button.innerHTML = icon('bell') + '<span>اعلان‌ها</span><b class="atrak-notification-badge" hidden>0</b>';
    button.addEventListener('click', openDrawer);
    return button;
  }

  function mountTriggers() {
    // Keep a single notifications button in the compact (second) navigation bar.
    // Remove any legacy launcher injected into the first/top header.
    document.querySelectorAll('.top-navbar .nav-left [data-atrak-notification-button]').forEach(function (button) {
      button.remove();
    });

    var compact = document.querySelector('.compact-nav-left');
    if (compact && !compact.querySelector('[data-atrak-notification-button]')) {
      compact.insertBefore(launcherButton(), compact.firstChild);
    }
  }

  function openDrawer() {
    ensureRoot();
    var root = document.getElementById(ROOT_ID);
    root.classList.add('is-open');
    var drawer = root.querySelector('.atrak-notifications-drawer');
    drawer.setAttribute('aria-hidden', 'false');
    document.querySelectorAll('[data-atrak-notification-button]').forEach(function (button) { button.setAttribute('aria-expanded', 'true'); });
    fetchItems();
    if (isAdmin()) {
      var slot = document.getElementById('atrakNotificationAdminSlot');
      if (slot && !slot.querySelector('form')) {
        slot.innerHTML = createAdminComposer();
        slot.querySelector('form').addEventListener('submit', publishNotification);
      }
    }
    window.setTimeout(function () { var close = root.querySelector('.atrak-notifications-close'); if (close) close.focus(); }, 40);
  }

  function closeDrawer() {
    var root = document.getElementById(ROOT_ID);
    if (!root) return;
    root.classList.remove('is-open');
    var drawer = root.querySelector('.atrak-notifications-drawer');
    if (drawer) drawer.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('[data-atrak-notification-button]').forEach(function (button) { button.setAttribute('aria-expanded', 'false'); });
  }

  function navigateNotification(item) {
    var url = safeActionUrl(item && item.action_url);
    persistRead(readId(item));
    closeDrawer();
    if (!url) return;
    if (url.indexOf('?page=') === 0) {
      var key = new URLSearchParams(url.slice(1)).get('page');
      if (key && typeof window.navigateTo === 'function') window.navigateTo(key);
      return;
    }
    try {
      var parsed = new URL(url, window.location.origin);
      if (parsed.origin === window.location.origin && parsed.searchParams.has('page') && typeof window.navigateTo === 'function') {
        window.navigateTo(parsed.searchParams.get('page'));
      } else {
        window.open(parsed.href, '_blank', 'noopener,noreferrer');
      }
    } catch (e) {}
  }

  function handleRootClick(event) {
    var close = event.target.closest('[data-close-notifications]');
    if (close) { closeDrawer(); return; }
    var read = event.target.closest('[data-read-notification]');
    if (read) { persistRead(read.getAttribute('data-read-notification')); return; }
    var open = event.target.closest('[data-open-notification]');
    if (open) {
      var item = state.items.find(function (row) { return String(row.id) === String(open.getAttribute('data-open-notification')); });
      if (item) navigateNotification(item);
    }
  }

  async function publishNotification(event) {
    event.preventDefault();
    var form = event.currentTarget;
    var status = document.getElementById('atrakNotificationAdminStatus');
    var cfg = projectConfig();
    var token = adminToken();
    if (!isAdmin() || !token || !cfg.url || !cfg.key) {
      if (status) status.textContent = 'برای انتشار اعلان، دوباره وارد حساب مدیریت شوید.';
      return;
    }
    var data = new FormData(form);
    var title = String(data.get('title') || '').trim();
    var body = String(data.get('body') || '').trim();
    if (title.length < 3 || body.length < 3) { if (status) status.textContent = 'عنوان و متن اعلان را کامل کنید.'; return; }
    var button = form.querySelector('button[type="submit"]');
    if (button) { button.disabled = true; button.textContent = 'در حال انتشار…'; }
    if (status) status.textContent = '';
    try {
      var payload = {
        title: title,
        body: body,
        category: String(data.get('category') || 'general'),
        audience: String(data.get('audience') || 'all'),
        action_url: String(data.get('action_url') || '').trim() || null,
        action_label: String(data.get('action_url') || '').trim() ? 'مشاهده جزئیات' : null,
        is_published: true,
        published_at: new Date().toISOString(),
        created_by: null
      };
      var response = await fetch(cfg.url + '/rest/v1/atrak_notifications', {
        method: 'POST',
        headers: { apikey: cfg.key, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', Prefer: 'return=representation' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        var errorText = await response.text().catch(function () { return ''; });
        throw new Error(errorText.slice(0, 220) || 'انتشار اعلان انجام نشد.');
      }
      var insertedRows = await response.json().catch(function () { return []; });
      var inserted = Array.isArray(insertedRows) ? insertedRows[0] : insertedRows;
      form.reset();
      if (status) status.textContent = 'اعلان در مرکز اطلاع‌رسانی منتشر شد؛ در حال ارسال به دستگاه‌ها…';
      var pushMessage = '';
      try {
        if (!inserted || !inserted.id) throw new Error('ثبت اعلان کامل نشد. لطفاً دوباره تلاش کنید.');
        var pushResult = await callWebPushService({ action: 'publish', notification_id: inserted.id }, token);
        if (Number(pushResult.sent) > 0) {
          pushMessage = ' و به ' + Number(pushResult.sent).toLocaleString('fa-IR') + ' دستگاه ارسال شد.';
        } else if (Number(pushResult.matched) === 0) {
          pushMessage = '؛ هنوز دستگاهی برای دریافت اعلان‌ها فعال نشده است.';
        } else {
          pushMessage = '؛ ارسال به برخی دستگاه‌ها انجام نشد. لطفاً بعداً دوباره تلاش کنید.';
        }
      } catch (pushError) {
        console.warn('Atrak notification was published but device delivery failed:', pushError);
        pushMessage = '؛ اعلان در مرکز اطلاع‌رسانی ثبت شد، اما ارسال آن به دستگاه‌ها انجام نشد.';
      }
      if (status) status.textContent = 'اعلان با موفقیت منتشر شد' + pushMessage;
      await fetchItems();
    } catch (error) {
      if (status) status.textContent = 'انتشار اعلان انجام نشد. لطفاً اتصال را بررسی کنید و دوباره تلاش کنید.';
      console.warn('Atrak notification publishing failed:', error);
    } finally {
      if (button) { button.disabled = false; button.innerHTML = 'انتشار اعلان ' + icon('send'); }
    }
  }

  function enableBrowserNotifications() {
    var button = document.getElementById('atrakNotificationsBrowserPermission');
    if (!browserNotificationAvailable()) {
      if (button) button.textContent = 'برای فعال‌سازی اعلان‌ها، سایت را از نشانی امن اترک باز کنید';
      return;
    }
    if (iosNeedsHomeScreen()) {
      showPermissionFeedback('برای دریافت اعلان در آیفون یا آیپد، سایت اترک را از Safari به صفحه اصلی اضافه کنید و سپس آن را از همان آیکون باز کنید.');
      return;
    }
    if (Notification.permission === 'denied') {
      if (button) button.textContent = 'اجازه نمایش اعلان‌ها در تنظیمات مرورگر شما غیرفعال است';
      return;
    }
    // requestPermission is invoked synchronously from the user's click handler.
    var permissionRequest;
    try { permissionRequest = Notification.permission === 'granted' ? Promise.resolve('granted') : Notification.requestPermission(); }
    catch (permissionError) { if (button) button.textContent = 'درخواست فعال‌سازی اعلان‌ها انجام نشد'; return; }
    if (button) { button.disabled = true; button.textContent = 'در حال ثبت این دستگاه…'; }
    Promise.resolve(permissionRequest).then(async function (permission) {
      if (permission !== 'granted') throw new Error('برای فعال‌سازی اعلان‌ها، اجازه نمایش اعلان را در مرورگر تأیید کنید.');
      var student = await getPushEligibleUser();
      if (!student) throw new Error('برای فعال‌سازی اعلان‌ها، ابتدا وارد حساب کاربری خود شوید.');
      await activateWebPushForStudent(student, button);
      if (button) button.disabled = false;
      updateBrowserPermissionButton();
      removePermissionNudge();
      showPermissionFeedback('اعلان‌های اترک روی این دستگاه فعال شد.');
    }).catch(function (error) {
      if (button) { button.disabled = false; button.textContent = 'تلاش دوباره برای فعال‌سازی اعلان'; }
      showPermissionFeedback(error && error.message ? error.message : 'فعال‌سازی اعلان‌ها انجام نشد. لطفاً دوباره تلاش کنید.');
    });
  }

  function browserNotificationAvailable() {
    return ('Notification' in window) && window.isSecureContext === true;
  }

  function readPromptRecords() {
    try {
      var parsed = JSON.parse(localStorage.getItem(PROMPT_KEY) || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (e) { return {}; }
  }

  function writePromptRecord(userId, record) {
    if (!userId) return;
    var records = readPromptRecords();
    records[String(userId)] = record || {};
    try { localStorage.setItem(PROMPT_KEY, JSON.stringify(records)); } catch (e) {}
  }

  async function getVerifiedStudent() {
    if (isAdmin() || typeof window.getStudentSession !== 'function') return null;
    var snapshot = null;
    try { snapshot = window.getStudentSession(); } catch (e) { snapshot = null; }
    if (!snapshot || !snapshot.userId) return null;
    var c = client();
    if (!c || !c.auth || typeof c.auth.getUser !== 'function') return null;
    try {
      var result = await c.auth.getUser();
      var user = result && result.data && result.data.user;
      if (result.error || !user || String(user.id) !== String(snapshot.userId)) return null;
      return { id: String(user.id), name: String(snapshot.fullName || snapshot.username || 'دانش‌آموز') };
    } catch (e) { return null; }
  }

  function removePermissionNudge() {
    var current = document.getElementById('atrakBrowserPermissionNudge');
    if (!current) return;
    current.classList.remove('is-visible');
    window.setTimeout(function () { if (current.parentNode) current.parentNode.removeChild(current); }, 220);
  }

  function showPermissionNudge(student) {
    if (!student || !student.id || document.getElementById('atrakBrowserPermissionNudge')) return;
    var nudge = document.createElement('section');
    nudge.id = 'atrakBrowserPermissionNudge';
    nudge.className = 'atrak-browser-permission-nudge';
    nudge.setAttribute('role', 'region');
    nudge.setAttribute('aria-labelledby', 'atrakBrowserPermissionTitle');
    nudge.setAttribute('aria-live', 'polite');
    var alreadyGranted = ('Notification' in window) && Notification.permission === 'granted';
    var platformHint = iosNeedsHomeScreen()
      ? 'برای آیفون و آیپد، ابتدا از Safari گزینه Share و سپس Add to Home Screen را بزن و اترک را از آیکون صفحه اصلی باز کن.'
      : 'اعلان‌ها به بخش اعلان‌های اصلی گوشی یا لپ‌تاپ می‌آیند؛ برای هر دستگاه جداگانه فعال‌سازی را انجام بده.';
    nudge.innerHTML =
      '<div class="atrak-browser-permission-mark" aria-hidden="true">' + icon('bell') + '<i></i></div>' +
      '<div class="atrak-browser-permission-copy"><span class="atrak-browser-permission-kicker">اطلاع‌رسانی اترک</span>' +
      '<h2 id="atrakBrowserPermissionTitle">' + esc(student.name) + '، اعلان‌های اترک را روی دستگاهت دریافت کن</h2>' +
      '<p>خبرها و اطلاعیه‌های مهم را حتی وقتی سایت باز نیست، در اعلان‌های اصلی دستگاه ببین. ' + esc(platformHint) + '</p></div>' +
      '<div class="atrak-browser-permission-actions"><button type="button" class="atrak-browser-permission-allow" data-enable-browser-notifications>' + icon('bell') + (alreadyGranted ? ' فعال‌سازی اعلان‌ها روی این دستگاه' : ' فعال‌سازی اعلان‌ها') + '</button>' +
      '<button type="button" class="atrak-browser-permission-later" data-dismiss-browser-notifications>فعلاً نه</button></div>' +
      '<button type="button" class="atrak-browser-permission-close" aria-label="بستن" data-dismiss-browser-notifications>' + icon('close') + '</button>';
    document.body.appendChild(nudge);
    window.requestAnimationFrame(function () { nudge.classList.add('is-visible'); });

    var allow = nudge.querySelector('[data-enable-browser-notifications]');
    var later = nudge.querySelectorAll('[data-dismiss-browser-notifications]');
    if (allow) allow.addEventListener('click', function () { requestPermissionFromStudentNudge(student, allow); });
    later.forEach(function (button) {
      button.addEventListener('click', function () {
        var records = readPromptRecords();
        var previous = records[student.id] || {};
        writePromptRecord(student.id, { snoozedUntil: Date.now() + 7 * 24 * 60 * 60 * 1000, dismissedAt: Date.now(), previousEnabled: !!previous.enabled });
        promptShownForUser = '';
        removePermissionNudge();
      });
    });
  }

  function requestPermissionFromStudentNudge(student, button) {
    if (!browserNotificationAvailable()) {
      if (button) button.textContent = 'برای فعال‌سازی اعلان‌ها، سایت را از نشانی امن اترک باز کنید';
      return;
    }
    if (iosNeedsHomeScreen()) {
      if (button) button.disabled = false;
      showPermissionFeedback('برای دریافت اعلان در آیفون یا آیپد، سایت اترک را از Safari به صفحه اصلی اضافه کنید و سپس آن را از همان آیکون باز کنید.');
      return;
    }
    if (Notification.permission === 'denied') {
      if (button) button.textContent = 'اجازه نمایش اعلان‌ها در تنظیمات مرورگر شما غیرفعال است';
      return;
    }
    // Permission is requested directly from the user's click; PushManager.subscribe follows only after consent.
    var permissionRequest;
    try { permissionRequest = Notification.permission === 'granted' ? Promise.resolve('granted') : Notification.requestPermission(); }
    catch (permissionError) { if (button) button.textContent = 'درخواست فعال‌سازی اعلان‌ها انجام نشد'; return; }
    if (button) { button.disabled = true; button.textContent = 'در حال ثبت این دستگاه…'; }
    Promise.resolve(permissionRequest).then(async function (permission) {
      if (permission !== 'granted') throw new Error('برای فعال‌سازی اعلان‌ها، اجازه نمایش اعلان را در مرورگر تأیید کنید.');
      await activateWebPushForStudent(student, button);
      removePermissionNudge();
      updateBrowserPermissionButton();
      showPermissionFeedback('اعلان‌های اترک روی این دستگاه فعال شد.');
    }).catch(function (error) {
      if (button) { button.disabled = false; button.textContent = 'تلاش دوباره برای فعال‌سازی اعلان'; }
      showPermissionFeedback(error && error.message ? error.message : 'فعال‌سازی اعلان‌ها انجام نشد. لطفاً دوباره تلاش کنید.');
    });
  }

  function showPermissionFeedback(message) {
    var feedback = document.createElement('div');
    feedback.className = 'atrak-browser-permission-feedback';
    feedback.setAttribute('role', 'status');
    feedback.textContent = message;
    document.body.appendChild(feedback);
    window.requestAnimationFrame(function () { feedback.classList.add('is-visible'); });
    window.setTimeout(function () {
      feedback.classList.remove('is-visible');
      window.setTimeout(function () { if (feedback.parentNode) feedback.parentNode.removeChild(feedback); }, 250);
    }, 4200);
  }

  function updateBrowserPermissionButton() {
    var button = document.getElementById('atrakNotificationsBrowserPermission');
    if (!button || !('Notification' in window)) return;
    var registered = false;
    try { registered = !!localStorage.getItem(PUSH_ENDPOINT_KEY); } catch (e) {}
    if (Notification.permission === 'granted' && registered) button.innerHTML = icon('check') + ' اعلان‌های اترک روی این دستگاه فعال است';
    else if (Notification.permission === 'granted') button.innerHTML = icon('bell') + ' فعال‌سازی اعلان‌ها روی این دستگاه';
    else if (Notification.permission === 'denied') button.innerHTML = icon('shield') + ' بررسی تنظیمات اعلان مرورگر';
    else button.innerHTML = icon('bell') + ' فعال‌سازی اعلان‌ها';
  }

  async function maybeOfferStudentPermission() {
    if (promptCheckInFlight || !browserNotificationAvailable() || Notification.permission === 'denied' || isAdmin()) return;
    promptCheckInFlight = true;
    try {
      var student = await getVerifiedStudent();
      if (!student || promptShownForUser === student.id) return;
      var forceDeviceRefresh = false;
      if (Notification.permission === 'granted' && webPushAvailable()) {
        var registration = null;
        try { registration = await resolveNotificationServiceWorkerRegistration(); }
        catch (registrationError) { console.warn('Atrak could not inspect the current Push subscription:', registrationError); }
        var existing = registration && registration.pushManager ? await registration.pushManager.getSubscription() : null;
        if (existing) {
          var config = null;
          try { config = await callWebPushService({ action: 'config' }, ''); }
          catch (configError) { console.warn('Atrak could not verify the Web Push server configuration:', configError); }
          var publicKey = config ? String(config.public_key || '') : '';
          var storedKey = '';
          try { storedKey = localStorage.getItem(PUSH_VAPID_KEY) || ''; } catch (e) {}
          cachedVapidPublicKey = publicKey || cachedVapidPublicKey;
          cachedVapidReady = !!(config && config.push_ready === true);
          if (config && config.push_ready === true && publicKey && storedKey === publicKey) {
            try { await savePushSubscription(existing, student); return; }
            catch (syncError) { console.warn('Atrak push subscription sync failed:', syncError); }
          }
          // The device has an old/untracked subscription; offer an explicit
          // re-registration even when the previous reminder was snoozed.
          forceDeviceRefresh = true;
        }
      }
      var records = readPromptRecords();
      var record = records[student.id] || {};
      if (!forceDeviceRefresh && record.snoozedUntil && Number(record.snoozedUntil) > Date.now()) return;
      promptShownForUser = student.id;
      // Do not repeatedly interrupt the student if the card is ignored.
      writePromptRecord(student.id, { promptedAt: Date.now(), snoozedUntil: Date.now() + 24 * 60 * 60 * 1000 });
      showPermissionNudge(student);
    } finally { promptCheckInFlight = false; }
  }

  function bindStudentPermissionOnboarding() {
    // Existing students see the opt-in card on their next visit. Newly signed-in
    // students are detected through Supabase Auth and the approved student snapshot.
    window.setTimeout(maybeOfferStudentPermission, 900);
    var c = client();
    if (c && c.auth && typeof c.auth.onAuthStateChange === 'function' && !authListenerBound) {
      authListenerBound = true;
      c.auth.onAuthStateChange(function (event, session) {
        if (session && session.access_token) lastAuthAccessToken = String(session.access_token);
        if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') && session && session.user) {
          window.setTimeout(maybeOfferStudentPermission, 650);
        }
        if (event === 'SIGNED_OUT') {
          var endpoint = '';
          try { endpoint = localStorage.getItem(PUSH_ENDPOINT_KEY) || ''; } catch (e) {}
          var previousToken = lastAuthAccessToken;
          if (endpoint && previousToken) {
            // Remove this browser's endpoint from the previous account before another account uses this device.
            callWebPushService({ action: 'unsubscribe', endpoint: endpoint }, previousToken).catch(function () {});
          }
          try { localStorage.removeItem(PUSH_ENDPOINT_KEY); localStorage.removeItem(PUSH_READY_KEY); localStorage.removeItem(PUSH_VAPID_KEY); } catch (e) {}
          lastAuthAccessToken = '';
        }
      });
    }
    var loginButton = document.getElementById('studentLoginBtn');
    if (loginButton && window.MutationObserver) {
      var observer = new MutationObserver(function () {
        if (loginButton.classList.contains('student-logged-in')) window.setTimeout(maybeOfferStudentPermission, 500);
      });
      observer.observe(loginButton, { attributes: true, attributeFilter: ['class', 'data-student-name'] });
    }
  }

  function bindGlobalEvents() {
    var markAll = document.getElementById('atrakNotificationsMarkAll');
    if (markAll) markAll.addEventListener('click', markAllRead);
    var permission = document.getElementById('atrakNotificationsBrowserPermission');
    if (permission) permission.addEventListener('click', enableBrowserNotifications);
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape') closeDrawer(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && state.initialized) fetchItems(); });
    updateBrowserPermissionButton();
    bindStudentPermissionOnboarding();
    if (!refreshTimer) refreshTimer = window.setInterval(function () { if (!document.hidden && state.initialized) fetchItems(); }, 180000);
  }

  function init() {
    ensureRoot();
    mountTriggers();
    bindGlobalEvents();
    primeWebPushAssets();
    fetchItems();
    // The top navigation can be rebuilt by responsive/header scripts; restore triggers if needed.
    var header = document.querySelector('.top-navbar');
    if (header && window.MutationObserver) {
      var observer = new MutationObserver(function () { mountTriggers(); });
      observer.observe(header, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
  window.atrakOpenNotifications = openDrawer;
  window.atrakRefreshNotifications = fetchItems;
})();
