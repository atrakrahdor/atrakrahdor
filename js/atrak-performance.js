/* Atrak V60.1 performance layer retained in V60.2 — local fallbacks, lazy maps and offline-ready shell. */
(function () {
  'use strict';
  var root = document.documentElement;
  var localFallback = './assets/images/education-placeholder-01.svg';
  var stockPattern = /^(?:https?:)?\/\/images\.unsplash\.com\//i;
  function safeImageValue(value) {
    var text = String(value == null ? '' : value).trim();
    return stockPattern.test(text) ? localFallback : value;
  }
  try {
    var descriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if (descriptor && descriptor.configurable && descriptor.set && descriptor.get) {
      Object.defineProperty(HTMLImageElement.prototype, 'src', {
        configurable: true, enumerable: descriptor.enumerable,
        get: function () { return descriptor.get.call(this); },
        set: function (value) {
          if (!this.hasAttribute('loading') && !this.hasAttribute('fetchpriority') && !this.classList.contains('school-logo')) this.loading = 'lazy';
          this.decoding = 'async';
          descriptor.set.call(this, safeImageValue(value));
        }
      });
    }
  } catch (e) {}
  try {
    var nativeSetAttribute = HTMLImageElement.prototype.setAttribute;
    HTMLImageElement.prototype.setAttribute = function (name, value) {
      var key = String(name).toLowerCase();
      if (key === 'src') {
        if (!this.hasAttribute('loading') && !this.hasAttribute('fetchpriority') && !this.classList.contains('school-logo')) this.setAttribute('loading', 'lazy');
        if (!this.hasAttribute('decoding')) this.setAttribute('decoding', 'async');
        value = safeImageValue(value);
      } else if (key === 'srcset' && stockPattern.test(String(value || ''))) {
        value = localFallback;
      }
      return nativeSetAttribute.call(this, name, value);
    };
  } catch (e) {}
  function sanitizeImage(img) {
    if (!img || img.nodeType !== 1 || img.tagName !== 'IMG') return;
    var src = img.getAttribute('src') || '';
    var srcset = img.getAttribute('srcset') || '';
    if (stockPattern.test(src)) img.setAttribute('src', localFallback);
    if (stockPattern.test(srcset)) img.removeAttribute('srcset');
    if (!img.hasAttribute('loading') && !img.hasAttribute('fetchpriority') && !img.classList.contains('school-logo') && !img.classList.contains('compact-school-logo')) img.setAttribute('loading', 'lazy');
    if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
  }
  function scanImages(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.tagName === 'IMG') sanitizeImage(node);
    if (node.querySelectorAll) node.querySelectorAll('img').forEach(sanitizeImage);
  }
  scanImages(document.documentElement);
  if ('MutationObserver' in window) {
    var imageObserver = new MutationObserver(function (records) {
      records.forEach(function (record) {
        if (record.type === 'attributes') scanImages(record.target);
        else record.addedNodes.forEach(scanImages);
      });
    });
    imageObserver.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'srcset'] });
  }
  function setNetworkMode() {
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var lite = !!(c && (c.saveData || /^(slow-2g|2g|3g)$/.test(c.effectiveType || '')));
    if (lite) root.setAttribute('data-atrak-network', 'lite');
    else root.removeAttribute('data-atrak-network');
  }
  setNetworkMode();
  var net = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (net && net.addEventListener) net.addEventListener('change', setNetworkMode);
  function activateMap(frame) {
    if (!frame || frame.dataset.atrakLoaded === 'true') return;
    var source = frame.getAttribute('data-atrak-lazy-src');
    if (!source) return;
    frame.dataset.atrakLoaded = 'true';
    frame.src = source;
  }
  var maps = document.querySelectorAll('iframe[data-atrak-lazy-src]');
  if (maps.length) {
    if ('IntersectionObserver' in window) {
      var mapObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { activateMap(entry.target); mapObserver.unobserve(entry.target); }
        });
      }, { rootMargin: '320px 0px', threshold: 0.01 });
      maps.forEach(function (frame) { mapObserver.observe(frame); });
    } else {
      window.addEventListener('load', function () { maps.forEach(activateMap); }, { once: true });
    }
  }
  // Same-origin static files are cached for faster repeat visits and weak/offline connections.
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    var registerWhenIdle = function () {
      window.setTimeout(function () {
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function () {});
      }, 800);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', registerWhenIdle, { once: true });
    else registerWhenIdle();
  }
})();
