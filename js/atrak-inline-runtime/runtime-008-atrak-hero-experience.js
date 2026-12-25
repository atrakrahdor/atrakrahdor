/* Atrak v91 — dynamic enhancement for the home hero emblem.
   Keeps the original school mark and adds lightweight, decorative orbiting learning icons. */
(function () {
  'use strict';

  var icons = {
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16M8 7h8M8 11h8M8 15h5"/></svg>',
    cap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3.8 3 8.2 3 12 0v-5M22 9v6"/></svg>',
    screen: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 8h10M7 11h6"/></svg>'
  };

  function addSatellite(wrap, name, label, svg) {
    var node = document.createElement('span');
    node.className = 'atrak-emblem-satellite satellite-' + name;
    node.setAttribute('aria-hidden', 'true');
    node.setAttribute('title', label);
    node.innerHTML = svg;
    wrap.insertBefore(node, wrap.querySelector('.atrak-hero-emblem'));
  }

  function enhance(hero) {
    if (!hero || hero.dataset.atrakHeroEnhanced === 'true') return;
    var wrap = hero.querySelector('.atrak-hero-emblem-wrap');
    if (!wrap || !wrap.querySelector('.atrak-hero-emblem img')) return;

    hero.dataset.atrakHeroEnhanced = 'true';
    hero.classList.add('atrak-hero-enhanced');

    var orbitC = document.createElement('span');
    orbitC.className = 'atrak-emblem-orbit orbit-c';
    orbitC.setAttribute('aria-hidden', 'true');
    var orbitD = document.createElement('span');
    orbitD.className = 'atrak-emblem-orbit orbit-d';
    orbitD.setAttribute('aria-hidden', 'true');
    var emblem = wrap.querySelector('.atrak-hero-emblem');
    wrap.insertBefore(orbitC, emblem);
    wrap.insertBefore(orbitD, emblem);

    addSatellite(wrap, 'book', 'منابع درسی', icons.book);
    addSatellite(wrap, 'cap', 'مسیر تحصیلی', icons.cap);
    addSatellite(wrap, 'screen', 'آموزش مجازی', icons.screen);

    window.requestAnimationFrame(function () {
      if (hero.isConnected) hero.classList.add('atrak-hero-ready');
    });
  }

  function scan(root) {
    var scope = root && root.querySelectorAll ? root : document;
    if (scope.matches && scope.matches('#atrakHero')) enhance(scope);
    scope.querySelectorAll('#atrakHero').forEach(enhance);
  }

  function boot() {
    scan(document);
    var host = document.getElementById('mainAppContent') || document.body;
    if (!host || !window.MutationObserver) return;
    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var mutation = mutations[i];
        if (mutation.type !== 'childList') continue;
        mutation.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) scan(node);
        });
      }
      scan(host);
    });
    observer.observe(host, { childList: true, subtree: true });
    window.addEventListener('pageshow', function () { scan(host); }, { passive: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
