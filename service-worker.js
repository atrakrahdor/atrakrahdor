'use strict';

/*
 * Atrak School Web Push service worker.
 * Deliberately does not cache application files: GitHub Pages remains the
 * source of truth for the site, and this worker only handles push events.
 */
self.addEventListener('install', function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

function getSafeNotificationUrl(value) {
  var scopeUrl = new URL(self.registration.scope);
  try {
    var target = new URL(String(value || './'), scopeUrl);
    // Notifications may open only URLs inside this Atrak app scope.
    if (target.origin !== scopeUrl.origin || !target.pathname.startsWith(scopeUrl.pathname)) {
      return scopeUrl.href;
    }
    return target.href;
  } catch (error) {
    return scopeUrl.href;
  }
}

self.addEventListener('push', function (event) {
  var payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (error) {
    try { payload = { body: event.data ? event.data.text() : '' }; } catch (ignored) {}
  }

  var title = String(payload.title || 'اعلان جدید اترک').slice(0, 120);
  var body = String(payload.body || 'یک اعلان جدید در سامانه اترک ثبت شده است.').slice(0, 240);
  var targetUrl = getSafeNotificationUrl(payload.url || './');
  var tag = String(payload.tag || ('atrak-' + (payload.notification_id || 'notice'))).slice(0, 100);
  var iconUrl = new URL('assets/icons/atrak-apple-touch-icon.png', self.registration.scope).href;

  event.waitUntil(self.registration.showNotification(title, {
    body: body,
    icon: iconUrl,
    badge: iconUrl,
    tag: tag,
    renotify: false,
    data: {
      url: targetUrl,
      notificationId: String(payload.notification_id || '')
    }
  }));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var targetUrl = getSafeNotificationUrl(
    event.notification && event.notification.data && event.notification.data.url
      ? event.notification.data.url
      : './'
  );

  event.waitUntil(self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true
  }).then(function (windows) {
    var scopeUrl = new URL(self.registration.scope);
    var existing = windows.find(function (client) {
      try {
        var clientUrl = new URL(client.url);
        return clientUrl.origin === scopeUrl.origin &&
          clientUrl.pathname.startsWith(scopeUrl.pathname);
      } catch (error) {
        return false;
      }
    });

    if (existing) {
      return existing.focus().then(function () {
        if (typeof existing.navigate === 'function') return existing.navigate(targetUrl);
        return existing;
      });
    }
    return self.clients.openWindow(targetUrl);
  }));
});
