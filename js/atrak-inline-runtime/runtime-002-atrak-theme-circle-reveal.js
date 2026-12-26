/*
 * Atrak theme controller — direct and synchronous.
 * Keeps the main site and the external student dashboard on the same theme state.
 */
(function () {
  'use strict';

  function currentTheme() {
    var bodyTheme = document.body && document.body.getAttribute('data-theme');
    var rootTheme = document.documentElement && document.documentElement.getAttribute('data-theme');
    if (bodyTheme === 'dark' || rootTheme === 'dark') return 'dark';
    if (bodyTheme === 'light' || rootTheme === 'light') return 'light';
    try {
      return localStorage.getItem('atrak_theme') === 'dark' ? 'dark' : 'light';
    } catch (error) {
      return 'light';
    }
  }

  function applyAndSave(theme) {
    theme = theme === 'dark' ? 'dark' : 'light';
    try { localStorage.setItem('atrak_theme', theme); } catch (error) {}

    /* The original application function also updates both header icons. */
    try {
      if (typeof window.applyTheme === 'function') window.applyTheme(theme);
    } catch (error) {
      console.warn('Atrak applyTheme fallback was used.', error);
    }

    /* Always set both roots, even if an older UI helper throws. */
    var root = document.documentElement;
    if (root) {
      root.setAttribute('data-theme', theme);
      root.style.colorScheme = theme;
    }
    if (document.body) document.body.setAttribute('data-theme', theme);

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#160b20' : '#f9e8f1');

    /* Keep the dashboard's own toggle icon in sync with the global theme. */
    document.querySelectorAll('.atrak-ext-topbar-theme').forEach(function (button) {
      var svg = button.querySelector('svg');
      if (svg) {
        svg.innerHTML = theme === 'dark'
          ? '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.7 8.7 0 1 0 20.5 14.2Z"></path>'
          : '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path>';
      }
      button.setAttribute('aria-label', theme === 'dark' ? 'تغییر به پوسته روشن' : 'تغییر به پوسته تاریک');
      button.setAttribute('title', theme === 'dark' ? 'تغییر به پوسته روشن' : 'تغییر به پوسته تاریک');
    });

    try {
      if (typeof state !== 'undefined' && state && state.isAdmin === true &&
          typeof syncStateToCloud === 'function') {
        syncStateToCloud();
      }
    } catch (error) {}
  }

  window.toggleTheme = function toggleAtrakTheme(event) {
    var nextTheme = currentTheme() === 'dark' ? 'light' : 'dark';
    applyAndSave(nextTheme);

    var target = event && event.target;
    var button = target && target.closest
      ? target.closest('#themeToggleBtn, .theme-toggle-btn, #compactThemeToggleBtn, .compact-theme-toggle, .atrak-ext-topbar-theme, [data-theme-toggle], [data-ext-action="theme-toggle"]')
      : null;
    if (!button && event && event.currentTarget &&
        event.currentTarget.matches &&
        event.currentTarget.matches('#themeToggleBtn, .theme-toggle-btn, #compactThemeToggleBtn, .compact-theme-toggle, .atrak-ext-topbar-theme')) {
      button = event.currentTarget;
    }
    if (button) {
      button.classList.remove('atrak-theme-toggle-running');
      void button.offsetWidth;
      button.classList.add('atrak-theme-toggle-running');
      window.setTimeout(function () { button.classList.remove('atrak-theme-toggle-running'); }, 180);
    }
    return false;
  };

  /* Match the browser UI to the saved theme without waiting for a click. */
  try {
    var initial = currentTheme();
    document.documentElement.style.colorScheme = initial;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', initial === 'dark' ? '#160b20' : '#f9e8f1');
  } catch (error) {}
})();
