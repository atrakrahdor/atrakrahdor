/* Atrak v82 — site-wide motion orchestration.
   Uses IntersectionObserver + MutationObserver; no dependencies, no layout rewriting. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var host = document.getElementById('mainAppContent');
  var revealObserver = null;
  var scanFrame = 0;
  var viewTimer = 0;
  var lastViewSignature = '';

  if (!host || (reduceMotion && reduceMotion.matches) || !('IntersectionObserver' in window)) return;

  document.documentElement.classList.add('atrak-motion-enabled');

  var revealSelector = [
    '#mainAppContent > section:not(.seo-noscript-fallback):not(.atrak-hero)',
    '#mainAppContent > .four-feature-cards',
    '#mainAppContent > .services-grid',
    '#mainAppContent > .atrak-home-news-section',
    '#mainAppContent > .atrak-honors-grid',
    '#mainAppContent > .atrak-news-grid',
    '#mainAppContent > .atrak-news-archive-grid',
    '#mainAppContent .service-card',
    '#mainAppContent .four-feature-card',
    '#mainAppContent .atrak-home-news-card',
    '#mainAppContent .atrak-news-card',
    '#mainAppContent .atrak-news-archive-card',
    '#mainAppContent .atrak-honor-card',
    '#mainAppContent .maghta-card',
    '#mainAppContent .maghta-grade-card',
    '#mainAppContent .glass-card',
    '#mainAppContent .content-card',
    '#mainAppContent .info-card',
    '#mainAppContent .video-lesson-card',
    '#mainAppContent .lesson-question-card',
    '#mainAppContent .contact-us-card',
    '#mainAppContent .drilldown-card',
    '#mainAppContent .distance-history-card',
    '#mainAppContent .large-card'
  ].join(',');

  var mediaSelector = [
    '#mainAppContent .img-frame-container',
    '#mainAppContent .atrak-news-detail-image-wrap',
    '#mainAppContent .atrak-honor-photo-wrap',
    '#mainAppContent .maghta-card-image',
    '#mainAppContent .distance-history-image-card'
  ].join(',');

  var headingSelector = [
    '#mainAppContent .services-header',
    '#mainAppContent .atrak-home-news-header',
    '#mainAppContent .atrak-news-header',
    '#mainAppContent .atrak-news-detail-title',
    '#mainAppContent .maghta-page-header',
    '#mainAppContent .atrak-honors-page-header',
    '#mainAppContent .services-title-text'
  ].join(',');

  function isAdminOrFormControl(node) {
    return !!node.closest('.admin-panel, .admin-toolbar, .img-upload-overlay, form, .modal-overlay, [role="dialog"]');
  }

  function delayFor(node) {
    var cardKinds = [
      '.service-card', '.four-feature-card', '.atrak-news-card',
      '.atrak-home-news-card', '.atrak-news-archive-card', '.atrak-honor-card',
      '.maghta-card', '.maghta-grade-card', '.video-lesson-card',
      '.lesson-question-card', '.large-card'
    ];
    var kind = cardKinds.find(function (selector) { return node.matches(selector); });
    if (!kind || !node.parentElement) return 0;
    var peers = Array.prototype.filter.call(node.parentElement.children, function (item) {
      return item.matches && item.matches(kind);
    });
    var index = peers.indexOf(node);
    return index < 0 ? 0 : Math.min(index * 78, 390);
  }

  function observe(node, kind) {
    if (!node || node.dataset.atrakMotionBound === kind) return;
    if (isAdminOrFormControl(node)) return;
    node.dataset.atrakMotionBound = kind;
    if (kind === 'media') node.classList.add('atrak-motion-media');
    else if (kind === 'heading') node.classList.add('atrak-motion-heading');
    else node.classList.add('atrak-motion-reveal');
    node.style.setProperty('--atrak-motion-delay', delayFor(node) + 'ms');
    revealObserver.observe(node);
  }

  function scan() {
    scanFrame = 0;
    if (!host.isConnected) return;
    host.querySelectorAll(revealSelector).forEach(function (node) { observe(node, 'reveal'); });
    host.querySelectorAll(mediaSelector).forEach(function (node) { observe(node, 'media'); });
    host.querySelectorAll(headingSelector).forEach(function (node) { observe(node, 'heading'); });
  }

  function scheduleScan() {
    if (!scanFrame) scanFrame = window.requestAnimationFrame(scan);
  }

  function animateView() {
    var first = host.firstElementChild;
    var signature = (first && first.className || '') + '|' + host.childElementCount + '|' + (first ? first.textContent.slice(0, 100) : '');
    if (signature === lastViewSignature) return;
    lastViewSignature = signature;
    window.clearTimeout(viewTimer);
    viewTimer = window.setTimeout(function () {
      host.classList.remove('atrak-view-enter');
      void host.offsetWidth;
      host.classList.add('atrak-view-enter');
      host.addEventListener('animationend', function onEnd(event) {
        if (event.target === host) host.classList.remove('atrak-view-enter');
        host.removeEventListener('animationend', onEnd);
      });
    }, 35);
  }

  revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('atrak-motion-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.10, rootMargin: '0px 0px -7% 0px' });

  scan();
  animateView();

  var mutationObserver = new MutationObserver(function (mutations) {
    var directChange = false;
    mutations.forEach(function (mutation) {
      if (mutation.type === 'childList' && mutation.target === host) directChange = true;
    });
    scheduleScan();
    if (directChange) animateView();
  });
  mutationObserver.observe(host, { childList: true, subtree: true });

  window.addEventListener('pageshow', function () { scheduleScan(); }, { passive: true });
  window.addEventListener('resize', scheduleScan, { passive: true });
})();
