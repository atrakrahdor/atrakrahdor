/* Atrak v88 — accessible mobile drawer navigation. */
(function () {
  'use strict';
  var nav = document.getElementById('atrakSecondNavbar');
  if (!nav) return;
  var toggle = document.getElementById('atrakMobileMenuToggle');
  var drawer = document.getElementById('atrakMobileDrawer');
  var backdrop = nav.querySelector('.atrak-mobile-menu-backdrop');
  var links = drawer && drawer.querySelector('.atrak-second-navbar-links');
  var firstHeader = document.querySelector('.top-navbar');
  var thirdHeader = document.getElementById('pageNavigationBar');
  var secondInner = nav.querySelector('.atrak-second-navbar-inner');
  if (!toggle || !drawer || !backdrop || !links || !firstHeader || !thirdHeader || !secondInner) return;

  var isMobile = function () { return window.matchMedia ? window.matchMedia('(max-width: 760px)').matches : window.innerWidth <= 760; };

  // On mobile, place fixed overlays at body level to avoid header stacking contexts.
  // On desktop, retain the original second-navbar structure and visual flow.
  function placeOverlayNodesForViewport() {
    if (isMobile()) {
      document.body.appendChild(backdrop);
      document.body.appendChild(drawer);
    } else {
      nav.insertBefore(backdrop, secondInner);
      secondInner.appendChild(drawer);
    }
  }
  placeOverlayNodesForViewport();

  var legacyToggleDropdown = window.toggleAtrakDropdown;
  var previousFocus = null;
  var previousHtmlOverflow = '';
  var previousBodyOverflow = '';
  var placementFrame = 0;

  // Keep exactly one menu icon in the DOM. It starts in header 1, moves into
  // the sticky third header once that bar reaches the viewport top, and moves
  // back only when header 1 starts returning into view while scrolling upward.
  function updateMenuIconPlacement() {
    placementFrame = 0;
    if (!isMobile()) {
      if (toggle.parentNode !== firstHeader) firstHeader.appendChild(toggle);
      return;
    }
    var firstRect = firstHeader.getBoundingClientRect();
    var thirdRect = thirdHeader.getBoundingClientRect();
    var stickyTop = parseFloat(window.getComputedStyle(thirdHeader).top) || 0;
    var firstHeaderReturning = firstRect.bottom > 1;
    var thirdHeaderPinned = thirdRect.top <= stickyTop + 2;
    var destination = firstHeader;
    if (toggle.parentNode === thirdHeader && !firstHeaderReturning) destination = thirdHeader;
    else if (!firstHeaderReturning && thirdHeaderPinned) destination = thirdHeader;
    if (toggle.parentNode !== destination) destination.appendChild(toggle);
  }
  function scheduleMenuIconPlacement() {
    if (placementFrame) return;
    placementFrame = window.requestAnimationFrame(updateMenuIconPlacement);
  }
  window.addEventListener('scroll', scheduleMenuIconPlacement, { passive: true });
  window.addEventListener('resize', scheduleMenuIconPlacement, { passive: true });
  window.addEventListener('load', scheduleMenuIconPlacement, { once: true });
  scheduleMenuIconPlacement();

  function clearDropdownStyles(dropdown) {
    if (!dropdown) return;
    var menu = dropdown.querySelector(':scope > .atrak-maghta-menu, :scope > .atrak-services-menu, :scope > .atrak-remote-menu');
    if (menu) ['position','top','left','right','width','max-width','max-height','overflow-y','transform','z-index'].forEach(function (key) { menu.style.removeProperty(key); });
  }
  function resetAccordions() {
    drawer.querySelectorAll('.atrak-second-dropdown').forEach(function (item) {
      item.classList.remove('open');
      var btn = item.querySelector(':scope > .atrak-second-dropdown-button');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      item.querySelectorAll('.atrak-maghta-item.submenu-open').forEach(function (grade) {
        grade.classList.remove('submenu-open');
        var gradeBtn = grade.querySelector(':scope > .atrak-maghta-title');
        if (gradeBtn) gradeBtn.setAttribute('aria-expanded', 'false');
      });
      clearDropdownStyles(item);
    });
  }
  window.toggleAtrakMobileMenu = function () {
    if (!isMobile()) return;
    if (nav.classList.contains('mobile-menu-open')) { window.closeAtrakMobileMenu(); return; }
    previousFocus = document.activeElement;
    previousHtmlOverflow = document.documentElement.style.overflow;
    previousBodyOverflow = document.body.style.overflow;
    resetAccordions();
    nav.classList.add('mobile-menu-open');
    document.body.classList.add('atrak-mobile-menu-open');
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'بستن منوی سایت');
    backdrop.setAttribute('aria-hidden', 'false');
    window.requestAnimationFrame(function () {
      var close = drawer.querySelector('.atrak-mobile-menu-close');
      if (close) close.focus();
    });
  };
  window.closeAtrakMobileMenu = function () {
    if (!nav.classList.contains('mobile-menu-open')) return;
    nav.classList.remove('mobile-menu-open');
    document.body.classList.remove('atrak-mobile-menu-open');
    drawer.setAttribute('role', 'region');
    drawer.removeAttribute('aria-modal');
    if (isMobile()) drawer.setAttribute('aria-hidden', 'true');
    else drawer.removeAttribute('aria-hidden');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'باز کردن منوی سایت');
    backdrop.setAttribute('aria-hidden', 'true');
    resetAccordions();
    document.documentElement.style.overflow = previousHtmlOverflow;
    document.body.style.overflow = previousBodyOverflow;
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
  };

  // Existing desktop dropdown logic remains intact; mobile uses in-panel accordions.
  window.toggleAtrakDropdown = function (id) {
    if (!isMobile() || !nav.classList.contains('mobile-menu-open')) {
      if (typeof legacyToggleDropdown === 'function') return legacyToggleDropdown(id);
      return;
    }
    var target = document.getElementById(id);
    if (!target) return;
    var wasOpen = target.classList.contains('open');
    resetAccordions();
    if (wasOpen) return;
    target.classList.add('open');
    var button = target.querySelector(':scope > .atrak-second-dropdown-button');
    if (button) button.setAttribute('aria-expanded', 'true');
  };

  backdrop.addEventListener('click', window.closeAtrakMobileMenu);
  drawer.addEventListener('click', function (event) {
    var control = event.target.closest('button, a[href]');
    if (!control) return;
    if (control.matches('button.atrak-second-dropdown-button')) return;
    if (control.matches('button.atrak-maghta-title') && !/کاردانش/.test(control.textContent || '')) return;
    if (control.closest('.atrak-second-navbar-links') && control.matches('a[href], button')) {
      window.setTimeout(window.closeAtrakMobileMenu, 0);
    }
  });
  document.addEventListener('keydown', function (event) {
    if (!nav.classList.contains('mobile-menu-open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      window.closeAtrakMobileMenu();
      return;
    }
    if (event.key !== 'Tab') return;
    var focusable = Array.prototype.slice.call(drawer.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(function (node) { return node.getClientRects().length > 0; });
    if (!focusable.length) return;
    var first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  window.addEventListener('resize', function () {
    if (!isMobile() && nav.classList.contains('mobile-menu-open')) window.closeAtrakMobileMenu();
    placeOverlayNodesForViewport();
    scheduleMenuIconPlacement();
  }, { passive: true });
  window.addEventListener('pageshow', function () {
    if (!isMobile()) {
      nav.classList.remove('mobile-menu-open');
      document.body.classList.remove('atrak-mobile-menu-open');
    }
  });
  toggle.setAttribute('aria-expanded', 'false');
  backdrop.setAttribute('aria-hidden', 'true');
  if (isMobile()) drawer.setAttribute('aria-hidden', 'true');
  else drawer.removeAttribute('aria-hidden');
})();
