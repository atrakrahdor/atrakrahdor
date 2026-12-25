/* Atrak 106.7 — scroll progress follows the exact center of the numbered nodes. */
(function () {
  'use strict';

  var contentRoot = document.getElementById('mainAppContent') || document.body;
  var scheduled = false;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function updateAdvantagesPath() {
    scheduled = false;
    var tree = document.getElementById('atrakAdvantagesTree');
    if (!tree) return;

    var track = tree.querySelector('.atrak-advantages-track');
    var fill = tree.querySelector('.atrak-advantages-track-fill');
    var steps = tree.querySelectorAll('.atrak-advantage-step');
    var nodes = tree.querySelectorAll('.atrak-advantage-node');
    var viewportHeight = window.innerHeight || document.documentElement.clientHeight || 800;

    /* Make the single rail start and end at the actual centers of first/last nodes.
       This keeps the circles physically embedded in the rail on desktop and mobile. */
    if (track && nodes.length > 1) {
      var firstRect = nodes[0].getBoundingClientRect();
      var lastRect = nodes[nodes.length - 1].getBoundingClientRect();
      var firstCenter = firstRect.top + firstRect.height / 2;
      var lastCenter = lastRect.top + lastRect.height / 2;

      track.style.setProperty('top', '0px', 'important');
      track.style.setProperty('bottom', 'auto', 'important');
      track.style.setProperty('height', '1px', 'important');
      var baseTop = track.getBoundingClientRect().top;
      track.style.setProperty('top', Math.max(0, firstCenter - baseTop) + 'px', 'important');
      track.style.setProperty('height', Math.max(1, lastCenter - firstCenter) + 'px', 'important');

      var startLine = viewportHeight * 0.76;
      var finishLine = viewportHeight * 0.24;
      var travelDistance = Math.max(1, (lastCenter - firstCenter) + startLine - finishLine);
      var progress = clamp((startLine - firstCenter) / travelDistance, 0, 1);
      tree.style.setProperty('--tree-progress', (progress * 100).toFixed(2) + '%');
    } else if (fill) {
      tree.style.setProperty('--tree-progress', '0%');
    }

    var activationLine = viewportHeight * 0.69;
    steps.forEach(function (step) {
      var stepRect = step.getBoundingClientRect();
      var active = stepRect.top <= activationLine;
      step.classList.toggle('is-active', active);
      step.setAttribute('aria-current', active ? 'step' : 'false');
    });
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(updateAdvantagesPath);
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });

  if (window.MutationObserver && contentRoot) {
    var observer = new MutationObserver(function () {
      if (document.getElementById('atrakAdvantagesTree')) scheduleUpdate();
    });
    observer.observe(contentRoot, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleUpdate, { once: true });
  } else {
    scheduleUpdate();
  }

  window.addEventListener('pageshow', scheduleUpdate);
  window.setTimeout(scheduleUpdate, 250);
})();
