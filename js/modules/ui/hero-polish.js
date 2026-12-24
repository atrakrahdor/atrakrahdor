/* js/hero-polish.js */
/* انیمیشن شمارنده‌های هیرو و وضعیت نوار تاریخچه؛ بدون زوم یا اسکرول خودکار */
(() => {
  'use strict';
  let hero = null;
  let counterRunId = 0;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const toPersianDigits = value => String(value).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

  function animateCounters(targetHero) {
    const runId = ++counterRunId;
    targetHero.querySelectorAll('[data-count]').forEach((el, index) => {
      if (el.dataset.counted === 'true') return;
      el.dataset.counted = 'true';
      const target = Number(el.dataset.count);
      if (!Number.isFinite(target)) return;
      if (reducedMotion && reducedMotion.matches) {
        el.textContent = toPersianDigits(target);
        return;
      }
      const duration = target > 100 ? 950 : 700;
      window.setTimeout(() => {
        let start = null;
        const tick = timestamp => {
          if (runId !== counterRunId || !el.isConnected) return;
          if (start === null) start = timestamp;
          const p = Math.min((timestamp - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = toPersianDigits(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(tick);
          else el.textContent = toPersianDigits(target);
        };
        requestAnimationFrame(tick);
      }, index * 75);
    });
  }

  function findHero() {
    const found = document.getElementById('atrakHero');
    if (!found) return;
    if (found !== hero) {
      hero = found;
      hero.classList.remove('is-exiting');
      hero.classList.add('is-ready');
      animateCounters(hero);
    }
  }

  function updateHeaderScrollState() {
    // Header rows stay in normal document flow and leave the viewport in order.
    document.body?.classList.remove('atrak-has-scrolled');
    const historyBar = document.getElementById('pageNavigationBar');
    if (historyBar) historyBar.classList.remove('atrak-history-pinned', 'header-hidden');
  }

  function boot() {
    findHero();
    updateHeaderScrollState();
    const host = document.getElementById('mainAppContent');
    if (host && 'MutationObserver' in window) {
      new MutationObserver(findHero).observe(host, { childList: true, subtree: true });
    }
    window.addEventListener('scroll', updateHeaderScrollState, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();

;
