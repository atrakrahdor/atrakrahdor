/*
 * Atrak Smooth Theme Reveal — performance revision.
 * Uses one CSS-animated circle clip on the View Transition snapshot.
 * No per-frame JavaScript, polygon generation, SVG filters, or layout reads.
 */
(function () {
  'use strict';

  var REVEAL_DURATION = 1480;
  var ICON_DURATION = 1480;
  var isChanging = false;
  var safetyTimer = null;
  var activeIcon = null;
  var activeButton = null;

  function prefersReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (error) {
      return false;
    }
  }

  function currentTheme() {
    var theme = document.body && document.body.getAttribute('data-theme');
    if (!theme) theme = document.documentElement.getAttribute('data-theme');
    return theme === 'dark' ? 'dark' : 'light';
  }

  function getTrigger(event) {
    var button = event && event.currentTarget;
    if (!button || !button.matches || !button.matches('.theme-toggle-btn, .compact-theme-toggle')) {
      button = document.activeElement;
    }
    if (!button || !button.matches || !button.matches('.theme-toggle-btn, .compact-theme-toggle')) {
      var buttons = document.querySelectorAll('.theme-toggle-btn, .compact-theme-toggle');
      for (var i = 0; i < buttons.length; i += 1) {
        var rect = buttons[i].getBoundingClientRect();
        var style = window.getComputedStyle(buttons[i]);
        if (rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden') {
          button = buttons[i];
          break;
        }
      }
    }
    return button || null;
  }

  function setRevealGeometry(button) {
    var width = Math.max(1, window.innerWidth);
    var height = Math.max(1, window.innerHeight);
    var x = width / 2;
    var y = height / 2;

    if (button) {
      var rect = button.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }
    }

    var farX = Math.max(x, width - x);
    var farY = Math.max(y, height - y);
    /* Extra radius keeps the edge safely outside every viewport corner. */
    var radius = Math.ceil(Math.hypot(farX, farY) + 24);
    var root = document.documentElement;

    root.style.setProperty('--atrak-theme-reveal-x', x.toFixed(1) + 'px');
    root.style.setProperty('--atrak-theme-reveal-y', y.toFixed(1) + 'px');
    root.style.setProperty('--atrak-theme-reveal-radius', radius + 'px');
    /* Tiny radial overshoot/settle gives the edge a soft wave-like finish. */
    root.style.setProperty('--atrak-theme-reveal-over', Math.ceil(radius * 1.012) + 'px');
    root.style.setProperty('--atrak-theme-reveal-settle', Math.ceil(radius * 0.998) + 'px');
  }

  function applyAndPersist(theme) {
    theme = theme === 'dark' ? 'dark' : 'light';
    try { localStorage.setItem('atrak_theme', theme); } catch (error) { /* storage may be blocked */ }

    if (typeof window.applyTheme === 'function') {
      window.applyTheme(theme);
    } else {
      document.documentElement.setAttribute('data-theme', theme);
      if (document.body) document.body.setAttribute('data-theme', theme);
      document.documentElement.style.colorScheme = theme;
    }

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#160b20' : '#f9e8f1');

    try {
      if (typeof state !== 'undefined' && state && state.isAdmin === true && typeof syncStateToCloud === 'function') {
        syncStateToCloud();
      }
    } catch (error) {
      console.warn('Atrak theme cloud sync was skipped.', error);
    }
  }

  function cleanup() {
    if (safetyTimer) {
      window.clearTimeout(safetyTimer);
      safetyTimer = null;
    }

    var root = document.documentElement;
    root.classList.remove('atrak-theme-reveal-active');
    root.style.removeProperty('--atrak-theme-reveal-x');
    root.style.removeProperty('--atrak-theme-reveal-y');
    root.style.removeProperty('--atrak-theme-reveal-radius');
    root.style.removeProperty('--atrak-theme-reveal-over');
    root.style.removeProperty('--atrak-theme-reveal-settle');

    if (activeIcon) {
      activeIcon.style.removeProperty('view-transition-name');
      activeIcon.classList.remove('atrak-theme-icon-live-morph');
      activeIcon = null;
    }
    if (activeButton) {
      activeButton.classList.remove('atrak-theme-toggle-running');
      activeButton = null;
    }
    isChanging = false;
  }

  function fallbackChange(theme, icon) {
    isChanging = true;
    activeIcon = icon || null;
    if (activeIcon) activeIcon.classList.add('atrak-theme-icon-live-morph');
    applyAndPersist(theme);
    safetyTimer = window.setTimeout(cleanup, ICON_DURATION + 80);
  }

  window.toggleTheme = function toggleAtrakThemeSmoothReveal(event) {
    if (isChanging) return;

    var nextTheme = currentTheme() === 'light' ? 'dark' : 'light';
    var button = getTrigger(event);
    var icon = button && button.querySelector ? button.querySelector('.theme-icon-svg') : null;
    var supportsViewTransition = typeof document.startViewTransition === 'function';

    if (!supportsViewTransition || prefersReducedMotion()) {
      fallbackChange(nextTheme, icon);
      return;
    }

    isChanging = true;
    activeButton = button;
    activeIcon = icon;
    if (activeButton) activeButton.classList.add('atrak-theme-toggle-running');

    var root = document.documentElement;
    setRevealGeometry(button);
    root.classList.add('atrak-theme-reveal-active');
    if (icon) icon.style.setProperty('view-transition-name', 'atrak-theme-toggle-icon');

    var transition;
    try {
      transition = document.startViewTransition(function () {
        applyAndPersist(nextTheme);
      });
    } catch (error) {
      applyAndPersist(nextTheme);
      cleanup();
      return;
    }

    safetyTimer = window.setTimeout(function () {
      if (currentTheme() !== nextTheme) applyAndPersist(nextTheme);
      cleanup();
    }, REVEAL_DURATION + 1800);

    if (transition.finished && typeof transition.finished.then === 'function') {
      transition.finished.then(cleanup).catch(function () {
        if (currentTheme() !== nextTheme) applyAndPersist(nextTheme);
        cleanup();
      });
    } else if (transition.ready && typeof transition.ready.catch === 'function') {
      transition.ready.catch(function () {
        if (currentTheme() !== nextTheme) applyAndPersist(nextTheme);
        cleanup();
      });
    }
  };

  /* Keep the browser chrome colour aligned with the saved theme on first load. */
  try {
    var initial = currentTheme();
    document.documentElement.style.colorScheme = initial;
    var initialMeta = document.querySelector('meta[name="theme-color"]');
    if (initialMeta) initialMeta.setAttribute('content', initial === 'dark' ? '#160b20' : '#f9e8f1');
  } catch (error) { /* no-op */ }
})();
