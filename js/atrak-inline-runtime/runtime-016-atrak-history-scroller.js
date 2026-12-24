/* ATRAK 1069.40 — horizontal breadcrumb/history controls for header row 3. */
(function () {
  'use strict';

  function initAtrakHistoryScroller() {
    var area = document.getElementById('atrakHistoryArea');
    var rail = document.getElementById('atrakHistoryRail');
    var trail = document.getElementById('breadcrumbTrail');
    var controls = document.getElementById('atrakHistoryScrollControls');
    if (!area || !rail || !trail || !controls) return;

    var leftButton = controls.querySelector('[data-history-scroll="left"]');
    var rightButton = controls.querySelector('[data-history-scroll="right"]');
    if (!leftButton || !rightButton) return;

    var frameQueued = false;

    function updateControls() {
      frameQueued = false;
      var viewport = trail.getBoundingClientRect();
      var nodes = Array.prototype.slice.call(trail.children);
      var overflow = trail.scrollWidth > trail.clientWidth + 3;
      var leftmost = viewport.left;
      var rightmost = viewport.right;

      if (nodes.length) {
        var rects = nodes.map(function (node) { return node.getBoundingClientRect(); });
        leftmost = Math.min.apply(null, rects.map(function (rect) { return rect.left; }));
        rightmost = Math.max.apply(null, rects.map(function (rect) { return rect.right; }));
      }

      area.classList.toggle('has-overflow', overflow);
      controls.setAttribute('aria-hidden', overflow ? 'false' : 'true');
      leftButton.disabled = !overflow || leftmost >= viewport.left - 2;
      rightButton.disabled = !overflow || rightmost <= viewport.right + 2;
    }

    function scheduleUpdate() {
      if (frameQueued) return;
      frameQueued = true;
      window.requestAnimationFrame(updateControls);
    }

    function scrollBySide(side) {
      var step = Math.max(100, Math.round(trail.clientWidth * 0.72));
      trail.scrollBy({
        left: side === 'left' ? -step : step,
        behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
      window.setTimeout(scheduleUpdate, 180);
    }

    leftButton.addEventListener('click', function () { scrollBySide('left'); });
    rightButton.addEventListener('click', function () { scrollBySide('right'); });
    trail.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    if ('MutationObserver' in window) {
      var mutationObserver = new MutationObserver(scheduleUpdate);
      mutationObserver.observe(trail, { childList: true, subtree: true, characterData: true });
    }
    if ('ResizeObserver' in window) {
      var resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(rail);
      resizeObserver.observe(trail);
    }

    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(scheduleUpdate).catch(function () {});
    }
    scheduleUpdate();
    window.setTimeout(scheduleUpdate, 250);
    window.setTimeout(scheduleUpdate, 900);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAtrakHistoryScroller, { once: true });
  } else {
    initAtrakHistoryScroller();
  }
})();
