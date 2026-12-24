/* js/responsive-header-final.js */
/* Atrak v6: final click state and zoom-aware dropdown positioning. */
(function () {
  'use strict';

  var nav = document.getElementById('atrakSecondNavbar');
  if (!nav) return;

  function closeGradeAccordions(dropdown) {
    (dropdown || nav).querySelectorAll('.atrak-maghta-item.submenu-open').forEach(function (item) {
      item.classList.remove('submenu-open');
      var b = item.querySelector('.atrak-maghta-title');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }

  function clearMenuPosition(menu) {
    if (!menu) return;
    ['position', 'top', 'left', 'right', 'width', 'max-width', 'max-height', 'overflow-y'].forEach(function (property) {
      menu.style.removeProperty(property);
    });
  }

  function menuFor(dropdown) {
    return dropdown && dropdown.querySelector(':scope > .atrak-maghta-menu, :scope > .atrak-services-menu, :scope > .atrak-remote-menu');
  }

  function placeOpenMenu(dropdown) {
    var menu = menuFor(dropdown);
    if (!menu || !dropdown.classList.contains('open')) return;

    /* Compact panel positioned directly under the clicked category. The
       panel is deliberately narrower than the old full-width sheet. */
    var trigger = dropdown.querySelector(':scope > .atrak-second-dropdown-button');
    if (!trigger) return;
    /* v60: on desktop the panel is anchored by CSS directly under its trigger
       (absolute, right-aligned, 320px). Inline fixed placement is mobile-only. */
    if ((window.innerWidth || 0) > 700) { clearMenuPosition(menu); return; }
    var triggerRect = trigger.getBoundingClientRect();
    var viewportWidth = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
    var viewportHeight = Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);
    var panelWidth = Math.min(390, Math.max(260, viewportWidth - 28));
    var left = triggerRect.left + (triggerRect.width / 2) - (panelWidth / 2);
    left = Math.max(14, Math.min(left, viewportWidth - panelWidth - 14));
    var navRect = nav.getBoundingClientRect();
    var top = Math.max(8, Math.round(Math.max(triggerRect.bottom, navRect.bottom) + 3));
    var maxHeight = Math.max(140, viewportHeight - top - 16);

    menu.style.setProperty('position', 'fixed', 'important');
    menu.style.setProperty('top', top + 'px', 'important');
    menu.style.setProperty('left', Math.round(left) + 'px', 'important');
    menu.style.setProperty('right', 'auto', 'important');
    menu.style.setProperty('width', Math.round(panelWidth) + 'px', 'important');
    menu.style.setProperty('max-width', 'calc(100vw - 28px)', 'important');
    menu.style.setProperty('max-height', Math.round(maxHeight) + 'px', 'important');
    menu.style.setProperty('overflow-y', 'auto', 'important');
    /* v60: a backdrop-filter ancestor turns position:fixed into a local
       coordinate space; measure the real position and correct the offset. */
    menu.style.setProperty('transform', 'none', 'important');
    var placed = menu.getBoundingClientRect();
    menu.style.removeProperty('transform');
    if (Math.abs(placed.top - top) > 1) menu.style.setProperty('top', Math.round(top - (placed.top - top)) + 'px', 'important');
    if (Math.abs(placed.left - left) > 1) menu.style.setProperty('left', Math.round(left - (placed.left - left)) + 'px', 'important');
  }

  window.addEventListener('resize', function () {
    nav.querySelectorAll('.atrak-second-dropdown.open').forEach(function (dropdown) {
      window.requestAnimationFrame(function () { placeOpenMenu(dropdown); });
    });
  }, { passive: true });

  window.addEventListener('scroll', function () {
    nav.querySelectorAll('.atrak-second-dropdown.open').forEach(function (dropdown) {
      dropdown.classList.remove('open');
      var btn = dropdown.querySelector(':scope > .atrak-second-dropdown-button');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      closeGradeAccordions(dropdown);
      clearMenuPosition(menuFor(dropdown));
    });
  }, { passive: true });

  window.toggleAtrakDropdown = function (id) {
    var target = document.getElementById(id);
    if (!target) return;
    var wasOpen = target.classList.contains('open');

    nav.querySelectorAll('.atrak-second-dropdown').forEach(function (dropdown) {
      dropdown.classList.remove('open');
      var btn = dropdown.querySelector(':scope > .atrak-second-dropdown-button');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      closeGradeAccordions(dropdown);
      clearMenuPosition(menuFor(dropdown));
    });

    if (wasOpen) return;
    target.classList.add('open');
    var trigger = target.querySelector(':scope > .atrak-second-dropdown-button');
    if (trigger) {
      trigger.setAttribute('aria-expanded', 'true');
      trigger.setAttribute('aria-haspopup', 'true');
    }
    requestAnimationFrame(function () { placeOpenMenu(target); });
  };

  /* Capture the grade click before legacy hover/focus listeners can reveal all submenus. */
  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('#atrakSecondNavbar .atrak-maghta-title');
    if (!button) return;
    if (/کاردانش/.test(button.textContent || '')) return; // This row is a direct navigation action.
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    var item = button.closest('.atrak-maghta-item');
    if (!item) return;
    var menu = item.closest('.atrak-maghta-menu');
    if (!menu) return;
    var wasOpen = item.classList.contains('submenu-open');
    menu.querySelectorAll('.atrak-maghta-item').forEach(function (other) {
      other.classList.remove('submenu-open');
      var otherButton = other.querySelector(':scope > .atrak-maghta-title');
      if (otherButton) otherButton.setAttribute('aria-expanded', 'false');
    });
    if (!wasOpen) {
      item.classList.add('submenu-open');
      button.setAttribute('aria-expanded', 'true');
    }
  }, true);

  document.addEventListener('click', function (event) {
    if (event.target.closest && event.target.closest('#atrakSecondNavbar .atrak-second-dropdown')) return;
    nav.querySelectorAll('.atrak-second-dropdown.open').forEach(function (dropdown) {
      dropdown.classList.remove('open');
      var btn = dropdown.querySelector(':scope > .atrak-second-dropdown-button');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      closeGradeAccordions(dropdown);
      clearMenuPosition(menuFor(dropdown));
    });
  });

  /* After a grade/resource choice, close the floating card so it cannot cover the next view. */
  document.addEventListener('click', function (event) {
    var choice = event.target.closest && event.target.closest('#atrakSecondNavbar .atrak-maghta-submenu > button, #atrakSecondNavbar .atrak-services-menu > button, #atrakSecondNavbar .atrak-remote-menu > button');
    if (!choice) return;
    window.setTimeout(function () {
      nav.querySelectorAll('.atrak-second-dropdown.open').forEach(function (dropdown) {
        dropdown.classList.remove('open');
        var btn = dropdown.querySelector(':scope > .atrak-second-dropdown-button');
        if (btn) btn.setAttribute('aria-expanded', 'false');
        closeGradeAccordions(dropdown);
        clearMenuPosition(menuFor(dropdown));
      });
    }, 0);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    nav.querySelectorAll('.atrak-second-dropdown.open').forEach(function (dropdown) {
      dropdown.classList.remove('open');
      var btn = dropdown.querySelector(':scope > .atrak-second-dropdown-button');
      if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
      closeGradeAccordions(dropdown);
      clearMenuPosition(menuFor(dropdown));
    });
  });

  window.addEventListener('resize', function () {
    nav.querySelectorAll('.atrak-second-dropdown.open').forEach(placeOpenMenu);
  }, { passive: true });
  window.addEventListener('scroll', function () {
    nav.querySelectorAll('.atrak-second-dropdown.open').forEach(placeOpenMenu);
  }, { passive: true });
})();

;
