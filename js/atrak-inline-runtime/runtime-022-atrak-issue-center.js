/* Atrak technical issue reporting, ticket lookup and verified-admin queue. */
(function () {
  'use strict';

  var PAGE_KEY = 'report-problem';
  var FORM_ID = 'atrakIssueCenterForm';
  var lastInjectedPage = '';

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function cfg() {
    var url = '', key = '';
    try { if (typeof SUPABASE_URL !== 'undefined') url = SUPABASE_URL; } catch (e) {}
    try { if (typeof SUPABASE_ANON_KEY !== 'undefined') key = SUPABASE_ANON_KEY; } catch (e) {}
    return { url: url, key: key };
  }
  function client() {
    try { return typeof window.getStudentAuthClient === 'function' ? window.getStudentAuthClient() : null; }
    catch (e) { return null; }
  }
  function isAdmin() {
    try { return typeof window.atrakIsAdminNow === 'function' && window.atrakIsAdminNow() === true; }
    catch (e) { return false; }
  }
  function adminToken() {
    try { return typeof atrakAdminAccessToken !== 'undefined' ? String(atrakAdminAccessToken || '') : (sessionStorage.getItem('atrak_admin_access_token') || ''); }
    catch (e) { return ''; }
  }
  function icon(name) {
    var paths = {
      bug: '<path d="M8 8h8v10a4 4 0 0 1-8 0V8Z"/><path d="M9 8a3 3 0 0 1 6 0M3 13h5m8 0h5M4 6l4 3m12-3-4 3M5 20l3-3m11 3-3-3"/>',
      send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
      search: '<circle cx="10.8" cy="10.8" r="7.2"/><path d="m16.2 16.2 5 5"/>',
      check: '<path d="m5 12 4 4L19 6"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      alert: '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3l-8-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/>',
      shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
      bot: '<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M8 12h.01M16 12h.01M9 16h6"/><path d="M2 12h2m16 0h2"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || paths.alert) + '</svg>';
  }

  function formMarkup() {
    return '<section class="atrak-issue-center" id="atrakIssueCenter" dir="rtl">' +
      '<div class="atrak-issue-center-heading"><span class="atrak-issue-center-icon">' + icon('bug') + '</span><div><span class="atrak-issue-eyebrow">سامانه ثبت و پیگیری</span><h2>ثبت گزارش خطای فنی</h2><p>گزارش شما به‌صورت امن ثبت می‌شود و با یک کد اختصاصی می‌توانید وضعیت آن را پیگیری کنید.</p></div></div>' +
      '<div class="atrak-issue-center-grid">' +
        '<form id="' + FORM_ID + '" class="atrak-issue-form">' +
          '<div class="atrak-issue-form-title"><strong>شرح مشکل</strong><span>فیلدهای ستاره‌دار الزامی‌اند</span></div>' +
          '<label>نوع مشکل <b>*</b><select name="category" required><option value="display">نمایش صفحه یا ظاهر سایت</option><option value="login">ورود یا ثبت‌نام</option><option value="ai">هوش مصنوعی اترک</option><option value="content">محتوا، درس یا فایل آموزشی</option><option value="performance">سرعت و عملکرد سایت</option><option value="other">سایر موارد</option></select></label>' +
          '<label>شرح دقیق خطا <b>*</b><textarea name="description" rows="5" minlength="20" maxlength="2500" required placeholder="چه اتفاقی افتاد؟ در کدام بخش بودید و چه مراحلی باعث بروز مشکل شد؟ (حداقل ۲۰ نویسه)"></textarea></label>' +
          '<label class="atrak-issue-priority"><input type="checkbox" name="priority" value="high"><span><strong>این مشکل مانع استفاده از بخش مهمی از سایت شده است.</strong><small>در صورت انتخاب، گزارش با اولویت بالاتر در صف بررسی قرار می‌گیرد.</small></span></label>' +
          '<label class="atrak-issue-honeypot" aria-hidden="true">وب‌سایت<input name="company_website" tabindex="-1" autocomplete="off"></label>' +
          '<div class="atrak-issue-form-note">' + icon('shield') + '<span>رمز عبور، کد ملی، شماره بانکی یا اطلاعات خصوصی را در توضیحات ننویسید. آدرس صفحه و اطلاعات فنی مرورگر به‌صورت محدود همراه گزارش ارسال می‌شود.</span></div>' +
          '<button class="atrak-issue-submit" type="submit">ثبت امن گزارش ' + icon('send') + '</button>' +
          '<p class="atrak-issue-form-status" id="atrakIssueSubmitStatus" aria-live="polite"></p>' +
        '</form>' +
        '<aside class="atrak-issue-track-card"><div class="atrak-issue-track-icon">' + icon('search') + '</div><h3>پیگیری گزارش ثبت‌شده</h3><p>کدی را که پس از ثبت گزارش دریافت کرده‌اید وارد کنید تا آخرین وضعیت بررسی نمایش داده شود.</p>' +
          '<form id="atrakIssueLookupForm"><label>کد پیگیری<input name="ticket_code" placeholder="ATR-XXXXXXXXXXXXXXXXXXXX" maxlength="24" required autocomplete="off"></label><button type="submit">بررسی وضعیت</button></form><div id="atrakIssueLookupResult" class="atrak-issue-lookup-result" aria-live="polite"></div>' +
          '<div class="atrak-issue-status-legend"><span><i class="is-new"></i> دریافت‌شده</span><span><i class="is-progress"></i> در حال بررسی</span><span><i class="is-done"></i> رسیدگی‌شده</span></div>' +
        '</aside>' +
      '</div>' +
      '<div class="atrak-issue-admin-slot" id="atrakIssueAdminSlot"></div>' +
    '</section>';
  }

  async function invoke(body) {
    var c = client();
    if (!c || !c.functions || typeof c.functions.invoke !== 'function') throw new Error('اتصال امن به سامانه گزارش خطا در دسترس نیست.');
    var result = await c.functions.invoke('atrak-issue-center', { body: body });
    if (result.error) {
      console.warn('Atrak issue center request failed:', result.error);
      throw new Error('ارتباط با سامانه گزارش‌ها برقرار نشد. لطفاً دوباره تلاش کنید.');
    }
    if (!result.data || result.data.ok !== true) {
      console.warn('Atrak issue center returned an unsuccessful response:', result.data);
      throw new Error('انجام درخواست ممکن نشد. لطفاً دوباره تلاش کنید.');
    }
    return result.data;
  }

  async function submitReport(event) {
    event.preventDefault();
    var form = event.currentTarget;
    var status = document.getElementById('atrakIssueSubmitStatus');
    var button = form.querySelector('button[type="submit"]');
    var data = new FormData(form);
    var description = String(data.get('description') || '').trim();
    if (description.length < 20) { if (status) status.textContent = 'شرح مشکل باید حداقل ۲۰ نویسه باشد.'; return; }
    if (button) { button.disabled = true; button.innerHTML = 'در حال ثبت امن گزارش…'; }
    if (status) { status.className = 'atrak-issue-form-status'; status.textContent = ''; }
    try {
      var pageTitle = document.querySelector('#mainAppContent h1, #mainAppContent h2')?.textContent?.trim() || document.title;
      var payload = await invoke({
        action: 'submit', category: String(data.get('category') || 'other'),
        priority: data.get('priority') === 'high' ? 'high' : 'normal',
        description: description,
        page_url: window.location.pathname + window.location.search,
        page_title: pageTitle.slice(0, 120),
        browser_info: (navigator.userAgent || '').slice(0, 220),
        company_website: String(data.get('company_website') || '')
      });
      try { localStorage.setItem('atrak_latest_issue_ticket', payload.ticket_code); } catch (e) {}
      if (status) {
        status.className = 'atrak-issue-form-status is-success';
        status.innerHTML = 'گزارش با موفقیت ثبت شد. کد پیگیری شما: <strong>' + esc(payload.ticket_code) + '</strong> — این کد را نگه دارید.';
      }
      form.reset();
      var lookupInput = document.querySelector('#atrakIssueLookupForm [name="ticket_code"]');
      if (lookupInput) lookupInput.value = payload.ticket_code;
    } catch (error) {
      if (status) { status.className = 'atrak-issue-form-status is-error'; status.textContent = 'ثبت گزارش انجام نشد. لطفاً اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.'; }
    } finally {
      if (button) { button.disabled = false; button.innerHTML = 'ثبت امن گزارش ' + icon('send'); }
    }
  }

  async function lookupReport(event) {
    event.preventDefault();
    var form = event.currentTarget;
    var output = document.getElementById('atrakIssueLookupResult');
    var button = form.querySelector('button');
    var code = String(new FormData(form).get('ticket_code') || '').trim().toUpperCase();
    if (!/^ATR-[A-F0-9]{20}$/.test(code)) {
      if (output) output.innerHTML = '<p class="is-error">کد پیگیری باید با ATR- شروع شود و ۲۰ رقم یا حرف لاتین داشته باشد.</p>';
      return;
    }
    if (button) { button.disabled = true; button.textContent = 'در حال بررسی…'; }
    try {
      var payload = await invoke({ action: 'status', ticket_code: code });
      var statusClass = ({ new: 'is-new', reviewing: 'is-progress', in_progress: 'is-progress', resolved: 'is-done', closed: 'is-done' })[payload.status] || 'is-progress';
      if (output) output.innerHTML = '<div class="atrak-issue-status-card ' + statusClass + '"><span>آخرین وضعیت گزارش</span><strong>' + esc(payload.status_label) + '</strong><small>کد: ' + esc(payload.ticket_code) + '</small><small>آخرین به‌روزرسانی: ' + esc(formatDate(payload.updated_at)) + '</small></div>';
    } catch (error) {
      if (output) output.innerHTML = '<p class="is-error">بررسی وضعیت گزارش انجام نشد. کد پیگیری و اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.</p>';
      console.warn('Atrak issue lookup failed:', error);
    } finally {
      if (button) { button.disabled = false; button.textContent = 'بررسی وضعیت'; }
    }
  }

  function formatDate(value) {
    try { return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
    catch (e) { return ''; }
  }

  function statusLabel(value) {
    return ({ new: 'دریافت‌شده', reviewing: 'در حال بررسی', in_progress: 'در حال پیگیری', resolved: 'رسیدگی‌شده', closed: 'بسته‌شده' })[value] || 'نامشخص';
  }

  async function loadAdminReports() {
    if (!isAdmin()) return;
    var slot = document.getElementById('atrakIssueAdminSlot');
    if (!slot) return;
    if (!slot.querySelector('.atrak-issue-admin-panel')) {
      slot.innerHTML = '<section class="atrak-issue-admin-panel"><header><span>' + icon('shield') + '</span><div><h2>مدیریت گزارش‌های فنی</h2><p>این فهرست فقط برای مدیر تأییدشده نمایش داده می‌شود.</p></div><button type="button" id="atrakIssueAdminRefresh">به‌روزرسانی</button></header><div id="atrakIssueAdminList"><p>در حال دریافت گزارش‌ها…</p></div></section>';
      document.getElementById('atrakIssueAdminRefresh').addEventListener('click', loadAdminReports);
    }
    var list = document.getElementById('atrakIssueAdminList');
    if (!list) return;
    var project = cfg(), token = adminToken();
    if (!project.url || !project.key || !token) { list.innerHTML = '<p class="is-error">نشست امن مدیریت در دسترس نیست.</p>'; return; }
    list.innerHTML = '<p>در حال دریافت گزارش‌ها…</p>';
    try {
      var response = await fetch(project.url + '/rest/v1/atrak_issue_reports?select=id,ticket_code,category,priority,description,page_path,page_title,status,admin_note,created_at,updated_at&order=created_at.desc&limit=50', {
        headers: { apikey: project.key, Authorization: 'Bearer ' + token }
      });
      if (!response.ok) throw new Error('بارگذاری گزارش‌ها انجام نشد. لطفاً دوباره وارد بخش مدیریت شوید.');
      var rows = await response.json();
      if (!rows.length) { list.innerHTML = '<div class="atrak-issue-admin-empty">هنوز گزارشی ثبت نشده است.</div>'; return; }
      list.innerHTML = rows.map(function (row) {
        return '<article class="atrak-issue-admin-row" data-issue-id="' + esc(row.id) + '"><div class="atrak-issue-admin-row-top"><strong>' + esc(row.ticket_code) + '</strong><span>' + esc(statusLabel(row.status)) + '</span><time>' + esc(formatDate(row.created_at)) + '</time></div><p>' + esc(row.description) + '</p><small>' + esc(row.page_title || row.page_path || '') + ' · ' + esc(row.category) + '</small><div class="atrak-issue-admin-controls"><select name="status"><option value="new" ' + (row.status === 'new' ? 'selected' : '') + '>دریافت‌شده</option><option value="reviewing" ' + (row.status === 'reviewing' ? 'selected' : '') + '>در حال بررسی</option><option value="in_progress" ' + (row.status === 'in_progress' ? 'selected' : '') + '>در حال پیگیری</option><option value="resolved" ' + (row.status === 'resolved' ? 'selected' : '') + '>رسیدگی‌شده</option><option value="closed" ' + (row.status === 'closed' ? 'selected' : '') + '>بسته‌شده</option></select><input name="admin_note" maxlength="500" value="' + esc(row.admin_note || '') + '" placeholder="یادداشت داخلی مدیر (اختیاری)"><button type="button" data-save-issue>ذخیره وضعیت</button></div></article>';
      }).join('');
    } catch (error) {
      list.innerHTML = '<p class="is-error">' + esc(error.message || 'خطا در دریافت گزارش‌ها.') + '</p>';
    }
  }

  async function saveAdminIssue(event) {
    var button = event.target.closest('[data-save-issue]');
    if (!button) return;
    var row = button.closest('[data-issue-id]');
    if (!row) return;
    var project = cfg(), token = adminToken();
    if (!isAdmin() || !project.url || !project.key || !token) return;
    var status = row.querySelector('[name="status"]').value;
    var note = row.querySelector('[name="admin_note"]').value.slice(0, 500);
    button.disabled = true; button.textContent = 'در حال ذخیره…';
    try {
      var response = await fetch(project.url + '/rest/v1/atrak_issue_reports?id=eq.' + encodeURIComponent(row.dataset.issueId), {
        method: 'PATCH', headers: { apikey: project.key, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ status: status, admin_note: note })
      });
      if (!response.ok) throw new Error('ذخیره تغییرات انجام نشد. لطفاً دوباره تلاش کنید.');
      button.textContent = 'ذخیره شد';
      var label = row.querySelector('.atrak-issue-admin-row-top span');
      if (label) label.textContent = statusLabel(status);
    } catch (error) {
      button.textContent = 'خطا در ذخیره';
      window.setTimeout(function () { if (button.isConnected) button.textContent = 'ذخیره وضعیت'; }, 1800);
    } finally {
      button.disabled = false;
      if (button.textContent === 'ذخیره شد') window.setTimeout(function () { if (button.isConnected) button.textContent = 'ذخیره وضعیت'; }, 1400);
    }
  }

  function inject() {
    var key = '';
    try { key = typeof window.getAtrakCurrentViewKey === 'function' ? String(window.getAtrakCurrentViewKey() || '') : ''; } catch (e) {}
    if (key !== PAGE_KEY) { lastInjectedPage = ''; return; }
    var page = document.querySelector('#mainAppContent .atrak-footer-report-page');
    if (!page || page.querySelector('#' + FORM_ID)) return;
    var contact = page.querySelector('.atrak-footer-report-contact');
    var html = formMarkup();
    if (contact) contact.insertAdjacentHTML('beforebegin', html);
    else page.insertAdjacentHTML('beforeend', html);
    document.getElementById(FORM_ID).addEventListener('submit', submitReport);
    document.getElementById('atrakIssueLookupForm').addEventListener('submit', lookupReport);
    document.getElementById('atrakIssueAdminSlot').addEventListener('click', saveAdminIssue);
    try {
      var previous = localStorage.getItem('atrak_latest_issue_ticket') || '';
      if (previous) document.querySelector('#atrakIssueLookupForm [name="ticket_code"]').value = previous;
    } catch (e) {}
    if (isAdmin()) loadAdminReports();
    lastInjectedPage = PAGE_KEY;
  }

  function bindNavigation() {
    if (typeof window.navigateTo === 'function' && !window.__atrakIssueNavigateWrapped) {
      window.__atrakIssueNavigateWrapped = true;
      var original = window.navigateTo;
      window.navigateTo = function () {
        var result = original.apply(this, arguments);
        window.setTimeout(inject, 120);
        return result;
      };
    }
    if (typeof window.toggleAdmin === 'function' && !window.__atrakIssueAdminWrapped) {
      window.__atrakIssueAdminWrapped = true;
      var oldToggle = window.toggleAdmin;
      window.toggleAdmin = function () {
        var result = oldToggle.apply(this, arguments);
        window.setTimeout(function () { if (isAdmin()) loadAdminReports(); }, 180);
        return result;
      };
    }
  }

  function init() {
    bindNavigation();
    var main = document.getElementById('mainAppContent');
    if (main && window.MutationObserver) {
      var observer = new MutationObserver(function () { window.setTimeout(inject, 80); });
      observer.observe(main, { childList: true, subtree: true });
    }
    window.setTimeout(inject, 250);
    document.addEventListener('click', function (event) {
      var open = event.target.closest('[data-open-atrak-ai]');
      if (open && typeof window.atrakAiOpen === 'function') window.atrakAiOpen();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
