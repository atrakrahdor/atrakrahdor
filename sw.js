/* ATRAK V60.2 navigation release service worker — cache-first for repeat visits and weak connections. */
'use strict';
var CACHE_NAME = 'atrak-static-v60.2';
var BASE_URL = new URL('./', self.registration.scope);
var SHELL_URLS = [
  new URL('index.html', BASE_URL).href,
  new URL('css/atrak.min.css', BASE_URL).href,
  new URL('js/atrak-performance.js', BASE_URL).href
];
function isSameOriginAsset(url) {
  return url.origin === self.location.origin &&
    /\.(?:css|js|woff2?|svg|webp|png|jpe?g|gif|json|html)$/i.test(url.pathname);
}
self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    var cache = await caches.open(CACHE_NAME);
    await Promise.all(SHELL_URLS.map(async function (url) {
      try {
        var response = await fetch(url, { cache: 'reload' });
        if (response && response.ok && response.type === 'basic') await cache.put(url, response);
      } catch (e) { /* optional shell pre-cache must not block worker installation */ }
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) {
      return key.indexOf('atrak-static-') === 0 && key !== CACHE_NAME;
    }).map(function (key) { return caches.delete(key); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  var scopePath = new URL('./', self.registration.scope).pathname;
  if (url.pathname.indexOf(scopePath) !== 0) return;
  if (request.mode === 'navigate') {
    event.respondWith((async function () {
      var cache = await caches.open(CACHE_NAME);
      var pathKey = new URL(url.pathname, self.location.origin).href;
      var cached = await cache.match(pathKey, { ignoreSearch: true });
      if (cached) return cached;
      try {
        var response = await fetch(request);
        if (response && response.ok && response.type === 'basic') await cache.put(pathKey, response.clone());
        return response;
      } catch (e) {
        var shell = await cache.match(new URL('index.html', BASE_URL).href);
        if (shell) return shell;
        return new Response('صفحه در حالت آفلاین در دسترس نیست. پس از اتصال دوباره تلاش کنید.', {
          status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
    return;
  }
  if (!isSameOriginAsset(url)) return;
  event.respondWith((async function () {
    var cache = await caches.open(CACHE_NAME);
    var cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      var response = await fetch(request);
      if (response && response.ok && response.type === 'basic') await cache.put(request, response.clone());
      return response;
    } catch (e) {
      return new Response('', { status: 504, statusText: 'Gateway Timeout' });
    }
  })());
});


// Web Push shares this worker with offline caching so registrations cannot conflict.
function getSafeNotificationTarget(value) {
  var fallback = new URL('index.html', BASE_URL);
  if (!value) return fallback.href;
  try {
    var candidate = new URL(String(value), BASE_URL);
    var scopePath = new URL('./', self.registration.scope).pathname;
    if (candidate.origin !== self.location.origin || candidate.pathname.indexOf(scopePath) !== 0) {
      return fallback.href;
    }
    return candidate.href;
  } catch (e) {
    return fallback.href;
  }
}

self.addEventListener('push', function (event) {
  var payload = {};
  try {
    if (event.data) {
      try { payload = event.data.json() || {}; }
      catch (e) { payload = { body: event.data.text() }; }
    }
  } catch (e) { payload = {}; }

  var nested = payload.notification && typeof payload.notification === 'object' ? payload.notification : {};
  var details = payload.data && typeof payload.data === 'object' ? payload.data : {};
  var title = String(payload.title || nested.title || 'اعلان جدید مدرسه اترک').slice(0, 120);
  var body = String(payload.body || nested.body || payload.message || '').slice(0, 500);
  var target = getSafeNotificationTarget(payload.url || payload.action_url || details.url || details.action_url || '');
  var iconUrl = new URL('assets/images/ed9fdb9faad7b8e9.png', BASE_URL).href;

  event.waitUntil(self.registration.showNotification(title, {
    body: body,
    icon: iconUrl,
    badge: iconUrl,
    tag: String(payload.tag || payload.id || 'atrak-notification').slice(0, 100),
    data: { url: target }
  }));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var target = getSafeNotificationTarget(event.notification && event.notification.data && event.notification.data.url);
  event.waitUntil((async function () {
    var windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (var i = 0; i < windows.length; i++) {
      var client = windows[i];
      if (client.url && new URL(client.url).origin === self.location.origin) {
        if (typeof client.navigate === 'function') {
          try { await client.navigate(target); } catch (e) {}
        }
        return client.focus();
      }
    }
    return self.clients.openWindow(target);
  })());
});
