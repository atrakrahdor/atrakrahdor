(function () {
  'use strict';
  function initMap() {
    var root = document.getElementById('atrakOfflineMap');
    if (!root || root.dataset.controlsReady === 'true') return;
    var svg = root.querySelector('.atrak-offline-map-svg');
    if (!svg) return;
    root.dataset.controlsReady = 'true';
    var base = { x: 0, y: 0, w: 1000, h: 500 };
    var view = { x: 0, y: 0, w: 1000, h: 500 };
    function apply() {
      svg.setAttribute('viewBox', [view.x, view.y, view.w, view.h].map(function (n) { return Math.round(n * 100) / 100; }).join(' '));
    }
    function zoom(factor) {
      var nw = Math.max(430, Math.min(base.w, view.w * factor));
      var nh = nw * base.h / base.w;
      var cx = view.x + view.w / 2, cy = view.y + view.h / 2;
      view = { x: Math.max(0, Math.min(base.w - nw, cx - nw / 2)), y: Math.max(0, Math.min(base.h - nh, cy - nh / 2)), w: nw, h: nh };
      apply();
    }
    root.querySelectorAll('[data-atrak-map-zoom]').forEach(function (button) {
      button.addEventListener('click', function () {
        var action = button.getAttribute('data-atrak-map-zoom');
        if (action === 'in') zoom(.78);
        else if (action === 'out') zoom(1.28);
        else { view = { x: base.x, y: base.y, w: base.w, h: base.h }; apply(); }
      });
    });
    var drag = null;
    svg.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, vx: view.x, vy: view.y };
      try { svg.setPointerCapture(event.pointerId); } catch (_) {}
    });
    svg.addEventListener('pointermove', function (event) {
      if (!drag || drag.id !== event.pointerId) return;
      var rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      view.x = Math.max(0, Math.min(base.w - view.w, drag.vx - (event.clientX - drag.x) * view.w / rect.width));
      view.y = Math.max(0, Math.min(base.h - view.h, drag.vy - (event.clientY - drag.y) * view.h / rect.height));
      apply();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (name) {
      svg.addEventListener(name, function (event) { if (drag && drag.id === event.pointerId) drag = null; });
    });
    svg.addEventListener('wheel', function (event) {
      event.preventDefault(); zoom(event.deltaY < 0 ? .88 : 1.14);
    }, { passive: false });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMap, { once: true });
  else initMap();
  window.addEventListener('pageshow', initMap);
})();
