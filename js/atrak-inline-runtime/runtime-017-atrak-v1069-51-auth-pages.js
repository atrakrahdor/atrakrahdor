/* ATRAK 1069.51 — full-page auth screen helpers. Keeps existing Supabase auth flows. */
(function () {
  'use strict';

  window.toggleAdminPasswordVisibility = function () {
    var input = document.getElementById('adminPasswordInput');
    var button = document.querySelector('.admin-auth-password-toggle');
    if (!input) return;
    var visible = input.type === 'password';
    input.type = visible ? 'text' : 'password';
    if (button) {
      button.setAttribute('aria-pressed', visible ? 'true' : 'false');
      button.setAttribute('aria-label', visible ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور');
    }
    input.focus();
  };

  if (!window.atrakAdminAuthEscapeBound) {
    window.atrakAdminAuthEscapeBound = true;
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      var page = document.getElementById('adminLoginModal');
      if (page && getComputedStyle(page).display !== 'none') {
        if (typeof window.closeModal === 'function') window.closeModal('adminLoginModal');
      }
    });
  }
})();
