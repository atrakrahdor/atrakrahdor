/* Atrak 3D Laboratory launcher — independent from the calculator hub. */
(function (window, document) {
  'use strict';
  if (window.__AtrakVirtualLabLauncherV1) return;
  window.__AtrakVirtualLabLauncherV1 = true;
  var ICON = '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><linearGradient id="avlLiquidV18" x1="15" y1="28" x2="34" y2="42" gradientUnits="userSpaceOnUse"><stop stop-color="#B7FFF0"/><stop offset="1" stop-color="#65DCCB"/></linearGradient></defs>' +
    '<path d="M18 7.5h12M21 8v14L10.5 38a3.2 3.2 0 0 0 2.8 4.8h21.4a3.2 3.2 0 0 0 2.8-4.8L27 22V8" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M15.4 30.2h17.2l4.9 8a2.1 2.1 0 0 1-1.8 3.2H12.3a2.1 2.1 0 0 1-1.8-3.2l4.9-8Z" fill="url(#avlLiquidV18)"/>' +
    '<path d="M15.4 30.2h17.2" stroke="#E9FFFA" stroke-width="1.6" stroke-linecap="round"/>' +
    '<circle cx="21" cy="26.2" r="1.2" fill="#FFFFFF"/><circle cx="27" cy="23.7" r=".9" fill="#FFFFFF"/>' +
    '</svg>';
  function createLauncher() {
    if (document.getElementById('atrakVirtualLabLauncher')) return;
    var button = document.createElement('button');
    button.type = 'button'; button.id = 'atrakVirtualLabLauncher';
    button.className = 'atrak-virtual-lab-launcher';
    button.title = 'آزمایشگاه سه‌بعدی اترک';
    button.setAttribute('aria-label', 'باز کردن آزمایشگاه سه‌بعدی اترک');
    button.setAttribute('aria-haspopup', 'dialog'); button.setAttribute('aria-expanded', 'false');
    button.innerHTML = ICON + '<span class="avl-launcher-label">آزمایشگاه</span>';
    button.addEventListener('click', function () {
      var api = window.AtrakVirtualLab;
      if (!api || typeof api.open !== 'function') { button.setAttribute('aria-expanded', 'false'); return; }
      button.setAttribute('aria-expanded', 'true');
      try {
        var opening = api.open();
        if (opening && typeof opening.catch === 'function') opening.catch(function () { button.setAttribute('aria-expanded', 'false'); });
      } catch (error) { button.setAttribute('aria-expanded', 'false'); }
    });
    document.body.appendChild(button);
    var discoveryObserver = new MutationObserver(function () {
      var overlay = document.getElementById('atrakLabOverlay');
      if (!overlay) return;
      discoveryObserver.disconnect();
      var stateObserver = new MutationObserver(function () {
        button.setAttribute('aria-expanded', overlay.classList.contains('is-open') ? 'true' : 'false');
      });
      stateObserver.observe(overlay, { attributes: true, attributeFilter: ['class'] });
      button.setAttribute('aria-expanded', overlay.classList.contains('is-open') ? 'true' : 'false');
    });
    discoveryObserver.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', createLauncher, { once: true });
  else createLauncher();
})(window, document);
