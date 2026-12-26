/*
 * Atrak lightweight media loading.
 * Images below the first viewport are lazy-loaded and decoded asynchronously.
 * Hero/preloaded/high-priority images remain eager.
 */
(function () {
  'use strict';
  function tuneImage(img) {
    if (!img || img.nodeType !== 1 || img.tagName !== 'IMG') return;
    if (img.dataset.noLazy === 'true' || img.loading === 'eager' ||
        img.getAttribute('fetchpriority') === 'high' || img.src.indexOf('data:') === 0) return;

    var rect = img.getBoundingClientRect();
    var viewport = window.innerHeight || document.documentElement.clientHeight || 800;
    var isNearViewport = rect.height > 0 && rect.top < viewport * 1.35 && rect.bottom > -viewport * 0.25;

    img.decoding = 'async';
    if (!isNearViewport) {
      img.loading = 'lazy';
      try { img.fetchPriority = 'low'; } catch (error) {}
    }
  }

  function scan(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.tagName === 'IMG') tuneImage(node);
    if (node.querySelectorAll) node.querySelectorAll('img').forEach(tuneImage);
  }

  function start() {
    scan(document.body || document.documentElement);
    if (!window.MutationObserver) return;
    var observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(scan);
      });
    });
    observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
})();
