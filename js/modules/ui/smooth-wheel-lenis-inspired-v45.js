/* js/smooth-wheel-lenis-inspired-v45.js */
/* ATRAK v45 — Lenis-inspired wheel glide with a soft edge finish.
   Local implementation; keeps native nested scrollers, keyboard navigation and reduced-motion support. */
(function () {
  'use strict';

  if (window.__atrakSmoothWheelV45Installed) return;
  window.__atrakSmoothWheelV45Installed = true;

  var root = document.documentElement;
  var reduceMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  var rafId = 0;
  var targetY = window.scrollY || 0;
  // Logical position retains fractions between frames even where Chromium paints whole pixels.
  var animatedY = targetY;
  var lastFrameTime = 0;
  var active = false;

  var WHEEL_GAIN = 1.08;
  var MAX_INPUT_STEP = 180;
  // A longer time constant gives the final part of the movement a gentler brake.
  var EASE_TIME_MS = 168;
  // Stop with less than half a pixel of residual distance; never snap to the target at the end.
  var STOP_DISTANCE_PX = 0.38;

  function canAnimate() {
    return !(reduceMotion && reduceMotion.matches);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function currentScrollY() {
    return window.scrollY || root.scrollTop || 0;
  }

  function maxScrollY() {
    var scroller = document.scrollingElement || root;
    return Math.max(0, scroller.scrollHeight - window.innerHeight);
  }

  function cancelGlide() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
    active = false;
    lastFrameTime = 0;
    // Resync internal fractional position only when an actual interaction interrupts the glide.
    animatedY = currentScrollY();
    targetY = animatedY;
    root.classList.remove('atrak-smooth-wheel-active');
  }

  function asElement(target) {
    if (!target) return null;
    if (target.nodeType === 1) return target;
    return target.parentElement || null;
  }

  function hasNativeScrollArea(target, deltaY) {
    var node = asElement(target);
    while (node && node !== document.body && node !== root) {
      if (node.matches && node.matches(
        'textarea, select, input, [contenteditable="true"], #studentLoginModal, ' +
        '#consultationModal, .form-chat-wrapper, .chat-modal-window, [role="dialog"]'
      )) {
        return true;
      }

      var style = window.getComputedStyle(node);
      var overflowY = style.overflowY;
      var scrollable = (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
        node.scrollHeight > node.clientHeight + 3;

      if (scrollable) {
        var canScrollDown = node.scrollTop + node.clientHeight < node.scrollHeight - 2;
        var canScrollUp = node.scrollTop > 2;
        if ((deltaY > 0 && canScrollDown) || (deltaY < 0 && canScrollUp) ||
            style.overscrollBehaviorY === 'contain' || style.overscrollBehaviorY === 'none') {
          return true;
        }
      }
      node = node.parentElement;
    }
    return false;
  }

  function normalizeDelta(event) {
    if (event.deltaMode === 1) return event.deltaY * 18;
    if (event.deltaMode === 2) return event.deltaY * Math.max(1, window.innerHeight * 0.9);
    return event.deltaY;
  }

  function animate(now) {
    rafId = 0;
    if (!active || !canAnimate()) {
      cancelGlide();
      return;
    }

    var maxY = maxScrollY();
    targetY = clamp(targetY, 0, maxY);
    animatedY = clamp(animatedY, 0, maxY);

    var elapsed = lastFrameTime ? Math.min(40, Math.max(1, now - lastFrameTime)) : 16.67;
    lastFrameTime = now;
    var distance = targetY - animatedY;

    // Finish without an exact-target scrollTo: that was the small, perceptible snap at the end.
    if (Math.abs(distance) <= STOP_DISTANCE_PX) {
      cancelGlide();
      return;
    }

    var blend = 1 - Math.exp(-elapsed / EASE_TIME_MS);
    var nextY = clamp(animatedY + distance * blend, 0, maxY);
    animatedY = nextY;
    window.scrollTo(0, nextY);

    // Do not terminate just because the browser paints the same whole pixel this frame.
    // animatedY keeps the fractional progress so the next frame can continue smoothly.
    rafId = window.requestAnimationFrame(animate);
  }

  function onWheel(event) {
    if (!canAnimate() || !event.cancelable) {
      if (active) cancelGlide();
      return;
    }

    if (event.ctrlKey || event.metaKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
      if (active) cancelGlide();
      return;
    }

    var deltaY = normalizeDelta(event);
    if (!isFinite(deltaY) || Math.abs(deltaY) < 0.1) return;

    if (hasNativeScrollArea(event.target, deltaY)) {
      if (active) cancelGlide();
      return;
    }

    var currentY = currentScrollY();
    var maxY = maxScrollY();
    if (maxY < 2) return;

    if (!active) {
      animatedY = currentY;
      targetY = currentY;
    }

    var inputStep = clamp(deltaY, -MAX_INPUT_STEP, MAX_INPUT_STEP);
    var newTarget = clamp(targetY + inputStep * WHEEL_GAIN, 0, maxY);

    // At a page edge, never cancel a glide that is already approaching the edge.
    // Ignore excess input but let the existing animation brake naturally to its target.
    if (Math.abs(newTarget - targetY) < 0.1) {
      if (active) event.preventDefault();
      return;
    }

    event.preventDefault();
    targetY = newTarget;
    active = true;
    root.classList.add('atrak-smooth-wheel-active');
    if (!rafId) rafId = window.requestAnimationFrame(animate);
  }

  window.addEventListener('wheel', onWheel, { passive: false, capture: true });

  document.addEventListener('pointerdown', function () {
    if (active) cancelGlide();
  }, true);
  document.addEventListener('keydown', function (event) {
    if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(event.key) && active) {
      cancelGlide();
    }
  }, true);
  window.addEventListener('resize', function () {
    if (active) {
      targetY = clamp(targetY, 0, maxScrollY());
      animatedY = clamp(animatedY, 0, maxScrollY());
    }
  }, { passive: true });
})();

;
