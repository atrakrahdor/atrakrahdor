/* ATRAK Responsive Announcements
 * Separate mobile/desktop artwork for each of the five home announcement cards.
 * Public reads + authenticated-admin writes are protected by Supabase RLS.
 */
(function () {
  'use strict';

  var TABLE = 'announcement_media';
  var BUCKET_LIMIT = 5 * 1024 * 1024;
  var mediaBySlot = Object.create(null);
  var modal = null;
  var selectedSlot = 1;
  var drafts = {
    mobile: { file: null, objectUrl: '', clear: false },
    desktop: { file: null, objectUrl: '', clear: false }
  };
  var realtimeClient = null;
  var realtimeChannel = null;
  var loadPromise = null;
  var loadSequence = 0;
  var observedCarousel = null;
  var carouselObserver = null;
  var documentObserver = null;

  function getAdminToken() {
    try {
      if (typeof atrakAdminAccessToken !== 'undefined' && atrakAdminAccessToken) {
        return String(atrakAdminAccessToken).trim();
      }
    } catch (e) {}
    try { return String(sessionStorage.getItem('atrak_admin_access_token') || '').trim(); }
    catch (e) { return ''; }
  }

  function isAdmin() {
    try {
      var confirmed = typeof atrakIsAdminNow === 'function'
        ? atrakIsAdminNow()
        : (typeof state !== 'undefined' && state && state.isAdmin === true);
      return confirmed === true && !!getAdminToken();
    } catch (e) { return false; }
  }

  function getSavedLegacyImages() {
    try {
      var parsed = JSON.parse(localStorage.getItem('atrak_saved_images') || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) { return {}; }
  }

  function fallbackUrl(slot) {
    var saved = getSavedLegacyImages();
    var key = 'img-slide-' + slot;
    if (saved[key] && !/^data:video\//i.test(String(saved[key]))) return String(saved[key]);
    var image = document.getElementById(key);
    if (image && image.tagName === 'IMG') {
      var src = image.getAttribute('src') || image.src || '';
      if (src && !/^data:video\//i.test(src)) return src;
    }
    return 'assets/images/learning-gallery-0' + slot + '.webp';
  }

  function safeRevoke(url) {
    if (url && /^blob:/i.test(url)) {
      try { URL.revokeObjectURL(url); } catch (e) {}
    }
  }

  function resetDrafts() {
    ['mobile', 'desktop'].forEach(function (kind) {
      safeRevoke(drafts[kind].objectUrl);
      drafts[kind] = { file: null, objectUrl: '', clear: false };
    });
  }

  function applyResponsiveImages() {
    var track = document.getElementById('carouselTrack');
    if (!track) return;

    for (var slot = 1; slot <= 5; slot++) {
      var slide = track.querySelector(':scope > .carousel-slide:nth-child(' + slot + ')');
      if (!slide) continue;
      var picture = slide.querySelector('picture.atrak-announcement-picture');
      if (!picture) continue;

      var record = mediaBySlot[slot] || {};
      var mobileSource = picture.querySelector('source[data-announcement-platform="mobile"]');
      var desktopSource = picture.querySelector('source[data-announcement-platform="desktop"]');
      /* Keep the native IMG as the fallback so legacy poster settings continue
         to work when no device-specific image has been configured. */
      if (mobileSource) {
        if (record.mobile_url) mobileSource.setAttribute('srcset', record.mobile_url);
        else mobileSource.removeAttribute('srcset');
      }
      if (desktopSource) {
        if (record.desktop_url) desktopSource.setAttribute('srcset', record.desktop_url);
        else desktopSource.removeAttribute('srcset');
      }
    }
  }

  function getPublicReadHeaders() {
    /* عمداً توکن مدیر ارسال نمی‌شود؛ این درخواست دقیقاً مسیر anon/public را آزمایش می‌کند. */
    return { apikey: SUPABASE_ANON_KEY, Accept: 'application/json' };
  }

  function wait(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  async function fetchPublicMediaSlot(slot) {
    var url = SUPABASE_URL + '/rest/v1/' + TABLE +
      '?select=slot,mobile_url,desktop_url,updated_at&slot=eq.' + encodeURIComponent(String(slot)) + '&limit=1';
    var response = await fetch(url, {
      method: 'GET',
      headers: getPublicReadHeaders(),
      cache: 'no-store'
    });
    if (!response.ok) {
      var detail = await response.text().catch(function () { return ''; });
      throw new Error('خواندن عمومی تنظیمات از Supabase ناموفق بود (' + response.status + '). ' + detail);
    }
    var rows = await response.json();
    if (!Array.isArray(rows) || !rows[0]) {
      throw new Error('تنظیمات این اطلاعیه پس از ذخیره از مسیر عمومی قابل بازیابی نبود.');
    }
    return rows[0];
  }

  function sameNullableUrl(actual, expected) {
    return (actual == null ? null : String(actual)) === (expected == null ? null : String(expected));
  }

  async function loadResponsiveImages(force) {
    if (loadPromise && !force) return loadPromise;
    if (typeof SUPABASE_URL === 'undefined' || typeof SUPABASE_ANON_KEY === 'undefined') return false;

    var requestId = ++loadSequence;
    loadPromise = (async function () {
      var response = await fetch(
        SUPABASE_URL + '/rest/v1/' + TABLE + '?select=slot,mobile_url,desktop_url,updated_at&order=slot.asc',
        {
          method: 'GET',
          headers: getPublicReadHeaders(),
          cache: 'no-store'
        }
      );
      if (!response.ok) {
        var detail = await response.text().catch(function () { return ''; });
        throw new Error('دریافت عمومی تنظیمات تصاویر اطلاعیه‌ها ناموفق بود (' + response.status + '). ' + detail);
      }
      var rows = await response.json();
      var next = Object.create(null);
      (Array.isArray(rows) ? rows : []).forEach(function (row) {
        var slot = Number(row && row.slot);
        if (slot >= 1 && slot <= 5) next[slot] = row;
      });
      if (requestId === loadSequence) {
        mediaBySlot = next;
        applyResponsiveImages();
      }
      return true;
    })();

    try { return await loadPromise; }
    catch (error) {
      console.warn('تنظیمات تصاویر جداگانه اطلاعیه‌ها بارگذاری نشد:', error);
      if (requestId === loadSequence) loadPromise = null;
      return false;
    }
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function ensureModal() {
    if (modal && document.body.contains(modal)) return modal;
    modal = document.createElement('div');
    modal.id = 'atrakResponsiveAnnouncementAdmin';
    modal.className = 'atrak-responsive-announcement-overlay';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('aria-labelledby', 'atrakResponsiveAnnouncementTitle');
    modal.innerHTML = `
      <section class="atrak-responsive-announcement-modal" dir="rtl">
        <header class="atrak-responsive-announcement-head">
          <div class="atrak-responsive-announcement-heading">
            <span class="atrak-responsive-announcement-kicker">ATRAK · MEDIA CONTROL</span>
            <h2 id="atrakResponsiveAnnouncementTitle">مدیریت تصاویر اختصاصی اطلاعیه‌ها</h2>
            <p>برای هر کارت، تصویر موبایل و دسکتاپ را جداگانه تنظیم کنید. هر تصویر فقط در اندازهٔ صفحهٔ مربوط به خودش نمایش داده می‌شود.</p>
          </div>
          <button type="button" class="atrak-responsive-announcement-close" aria-label="بستن پنجره" onclick="window.closeAtrakAnnouncementMediaAdmin()">×</button>
        </header>

        <div class="atrak-responsive-announcement-toolbar">
          <label for="atrakAnnouncementSlotSelect">انتخاب کارت اطلاعیه</label>
          <select id="atrakAnnouncementSlotSelect" onchange="window.selectAtrakAnnouncementMediaSlot(this.value)">
            <option value="1">اطلاعیه ۱</option><option value="2">اطلاعیه ۲</option>
            <option value="3">اطلاعیه ۳</option><option value="4">اطلاعیه ۴</option>
            <option value="5">اطلاعیه ۵</option>
          </select>
          <span class="atrak-responsive-announcement-sync" id="atrakAnnouncementSyncState">در حال دریافت تنظیمات…</span>
        </div>

        <div class="atrak-responsive-announcement-grid">
          <section class="atrak-responsive-announcement-panel is-mobile">
            <div class="atrak-responsive-announcement-panel-head">
              <span class="atrak-responsive-announcement-device-icon" aria-hidden="true">▯</span>
              <div><h3>نسخهٔ مخصوص گوشی</h3><p>فقط در صفحه‌های ۷۶۰ پیکسل و کوچک‌تر</p></div>
            </div>
            <div class="atrak-responsive-announcement-preview is-mobile">
              <img id="atrakAnnouncementMobilePreview" alt="پیش‌نمایش تصویر موبایل" src="assets/images/learning-gallery-01.webp">
              <span>پیش‌نمایش موبایل</span>
            </div>
            <div class="atrak-responsive-announcement-actions">
              <button type="button" class="atrak-responsive-announcement-pick" onclick="document.getElementById('atrakAnnouncementMobileFile').click()">انتخاب تصویر گوشی</button>
              <button type="button" class="atrak-responsive-announcement-clear" onclick="window.clearAtrakAnnouncementDraft('mobile')">بازگشت به تصویر پیش‌فرض</button>
              <input id="atrakAnnouncementMobileFile" type="file" accept="image/jpeg,image/png,image/webp" hidden onchange="window.chooseAtrakAnnouncementImage('mobile',this)">
            </div>
            <small>پیشنهاد: تصویر عمودی یا مربعی با نوشته‌های خوانا در ابعاد کوچک.</small>
          </section>

          <section class="atrak-responsive-announcement-panel is-desktop">
            <div class="atrak-responsive-announcement-panel-head">
              <span class="atrak-responsive-announcement-device-icon" aria-hidden="true">▱</span>
              <div><h3>نسخهٔ مخصوص دسکتاپ</h3><p>فقط در صفحه‌های بزرگ‌تر از ۷۶۰ پیکسل</p></div>
            </div>
            <div class="atrak-responsive-announcement-preview is-desktop">
              <img id="atrakAnnouncementDesktopPreview" alt="پیش‌نمایش تصویر دسکتاپ" src="assets/images/learning-gallery-01.webp">
              <span>پیش‌نمایش دسکتاپ</span>
            </div>
            <div class="atrak-responsive-announcement-actions">
              <button type="button" class="atrak-responsive-announcement-pick" onclick="document.getElementById('atrakAnnouncementDesktopFile').click()">انتخاب تصویر دسکتاپ</button>
              <button type="button" class="atrak-responsive-announcement-clear" onclick="window.clearAtrakAnnouncementDraft('desktop')">بازگشت به تصویر پیش‌فرض</button>
              <input id="atrakAnnouncementDesktopFile" type="file" accept="image/jpeg,image/png,image/webp" hidden onchange="window.chooseAtrakAnnouncementImage('desktop',this)">
            </div>
            <small>پیشنهاد: تصویر افقی و عریض، مناسب فضای کارت در نمایشگر بزرگ.</small>
          </section>
        </div>

        <div class="atrak-responsive-announcement-note"><span aria-hidden="true">ⓘ</span><span>اگر برای یکی از دستگاه‌ها تصویر اختصاصی تعیین نشود، تصویر عمومی فعلی همان اطلاعیه نمایش داده می‌شود. تنظیمات در Supabase ذخیره می‌شود و برای همهٔ بازدیدکنندگان اعمال خواهد شد.</span></div>
        <footer class="atrak-responsive-announcement-footer">
          <button type="button" class="atrak-responsive-announcement-cancel" onclick="window.closeAtrakAnnouncementMediaAdmin()">انصراف</button>
          <button type="button" class="atrak-responsive-announcement-save" id="atrakAnnouncementSaveButton" onclick="window.saveAtrakAnnouncementMedia()">ذخیره و انتشار تصاویر</button>
        </footer>
      </section>`;
    modal.addEventListener('click', function (event) {
      if (event.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modal && modal.classList.contains('is-open')) closeModal();
    });
    document.body.appendChild(modal);
    return modal;
  }

  function setSyncState(text, type) {
    var node = document.getElementById('atrakAnnouncementSyncState');
    if (!node) return;
    node.textContent = text;
    node.dataset.state = type || 'neutral';
  }

  function renderSelectedSlot() {
    var select = document.getElementById('atrakAnnouncementSlotSelect');
    if (select) select.value = String(selectedSlot);
    var record = mediaBySlot[selectedSlot] || {};
    var fallback = fallbackUrl(selectedSlot);
    var mobile = drafts.mobile.objectUrl || (drafts.mobile.clear ? fallback : (record.mobile_url || fallback));
    var desktop = drafts.desktop.objectUrl || (drafts.desktop.clear ? fallback : (record.desktop_url || fallback));
    var mobilePreview = document.getElementById('atrakAnnouncementMobilePreview');
    var desktopPreview = document.getElementById('atrakAnnouncementDesktopPreview');
    if (mobilePreview) mobilePreview.src = mobile;
    if (desktopPreview) desktopPreview.src = desktop;
    setSyncState((record.mobile_url ? 'تصویر موبایل ذخیره شده' : 'موبایل: تصویر عمومی') + ' · ' +
      (record.desktop_url ? 'تصویر دسکتاپ ذخیره شده' : 'دسکتاپ: تصویر عمومی'), 'ready');
  }

  function hasPendingDrafts() {
    return !!(drafts.mobile.file || drafts.mobile.clear || drafts.desktop.file || drafts.desktop.clear);
  }

  function confirmDiscardDrafts() {
    return !hasPendingDrafts() || window.confirm('برای این اطلاعیه تغییرات ذخیره‌نشده وجود دارد. از آن‌ها صرف‌نظر شود؟');
  }

  function selectSlot(slot) {
    var value = Number(slot);
    if (value < 1 || value > 5 || !Number.isInteger(value)) return;
    if (value !== selectedSlot && !confirmDiscardDrafts()) {
      var select = document.getElementById('atrakAnnouncementSlotSelect');
      if (select) select.value = String(selectedSlot);
      return;
    }
    resetDrafts();
    selectedSlot = value;
    renderSelectedSlot();
  }

  function openModal() {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('atrak-responsive-announcement-open');
    var select = document.getElementById('atrakAnnouncementSlotSelect');
    if (select) select.focus();
  }

  function closeModal() {
    if (!modal || !confirmDiscardDrafts()) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('atrak-responsive-announcement-open');
    resetDrafts();
  }

  async function openAdmin(slot) {
    if (!isAdmin()) {
      alert('برای تنظیم تصاویر اطلاعیه‌ها ابتدا وارد حساب مدیریت شوید.');
      return;
    }
    ensureModal();
    await loadResponsiveImages();
    selectSlot(slot || 1);
    renderSelectedSlot();
    openModal();
  }

  function chooseImage(kind, input) {
    if (!isAdmin() || (kind !== 'mobile' && kind !== 'desktop') || !input || !input.files || !input.files[0]) return;
    var file = input.files[0];
    input.value = '';
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type || '')) {
      alert('فرمت مجاز تصویر فقط JPG، PNG یا WebP است.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      alert('حجم تصویر اولیه بیش از ۲۵ مگابایت است. لطفاً تصویر سبک‌تری انتخاب کنید.');
      return;
    }
    safeRevoke(drafts[kind].objectUrl);
    drafts[kind] = { file: file, objectUrl: URL.createObjectURL(file), clear: false };
    var preview = document.getElementById(kind === 'mobile' ? 'atrakAnnouncementMobilePreview' : 'atrakAnnouncementDesktopPreview');
    if (preview) preview.src = drafts[kind].objectUrl;
    setSyncState('تصویر جدید انتخاب شده؛ برای انتشار، ذخیره را بزنید.', 'pending');
  }

  function clearDraft(kind) {
    if (kind !== 'mobile' && kind !== 'desktop') return;
    safeRevoke(drafts[kind].objectUrl);
    drafts[kind] = { file: null, objectUrl: '', clear: true };
    var preview = document.getElementById(kind === 'mobile' ? 'atrakAnnouncementMobilePreview' : 'atrakAnnouncementDesktopPreview');
    if (preview) preview.src = fallbackUrl(selectedSlot);
    setSyncState('حذف تصویر اختصاصی پس از ذخیره اعمال می‌شود.', 'pending');
  }

  function blobToFile(blob, name) {
    return new File([blob], name, { type: blob.type || 'image/webp', lastModified: Date.now() });
  }

  function canvasBlob(canvas, type, quality) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) { if (blob) resolve(blob); else reject(new Error('تبدیل تصویر انجام نشد.')); }, type, quality);
    });
  }

  async function compressForStorage(file, kind) {
    if (!file || !/^image\//i.test(file.type)) throw new Error('فایل تصویر معتبر نیست.');
    if (typeof createImageBitmap !== 'function') {
      if (typeof atrakCompressImage === 'function') {
        var fallbackFile = await atrakCompressImage(file, kind === 'mobile' ? 1200 : 1920, 0.78);
        if (fallbackFile.size <= BUCKET_LIMIT) return fallbackFile;
      }
      throw new Error('مرورگر نتوانست تصویر را به اندازهٔ مجاز تبدیل کند. تصویر کوچک‌تری انتخاب کنید.');
    }

    var bitmap = await createImageBitmap(file);
    try {
      var maxDimension = kind === 'mobile' ? 1400 : 1920;
      var scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
      var width = Math.max(1, Math.round(bitmap.width * scale));
      var height = Math.max(1, Math.round(bitmap.height * scale));
      var canvas = document.createElement('canvas');
      var context = canvas.getContext('2d', { alpha: false });
      if (!context) throw new Error('امکان پردازش تصویر در این مرورگر وجود ندارد.');
      for (var attempt = 0; attempt < 5; attempt++) {
        canvas.width = width;
        canvas.height = height;
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, width, height);
        context.drawImage(bitmap, 0, 0, width, height);
        var quality = [0.84, 0.78, 0.72, 0.66, 0.60][attempt];
        var blob = await canvasBlob(canvas, 'image/webp', quality);
        if (blob.size <= BUCKET_LIMIT) {
          var safeName = (file.name || 'announcement').replace(/\.[^.]+$/, '').replace(/[^a-z0-9_-]/gi, '-') || 'announcement';
          return blobToFile(blob, safeName + '-' + kind + '.webp');
        }
        width = Math.max(640, Math.round(width * 0.82));
        height = Math.max(360, Math.round(height * 0.82));
      }
      throw new Error('حجم تصویر پس از فشرده‌سازی هنوز از سقف ۵ مگابایت بیشتر است. تصویر ساده‌تر یا کوچک‌تری انتخاب کنید.');
    } finally {
      bitmap.close();
    }
  }

  async function uploadImage(file, slot, kind) {
    var compressed = await compressForStorage(file, kind);
    if (typeof atrakUploadMedia !== 'function') throw new Error('سرویس بارگذاری تصاویر آماده نیست.');
    return await atrakUploadMedia(compressed, 'announcement-' + slot + '-' + kind);
  }

  async function saveMedia() {
    if (!isAdmin()) {
      alert('نشست مدیریت معتبر نیست. دوباره وارد پنل مدیریت شوید.');
      return;
    }
    var button = document.getElementById('atrakAnnouncementSaveButton');
    if (button) { button.disabled = true; button.textContent = 'در حال بارگذاری و ذخیره…'; }
    setSyncState('در حال ارسال تصویرها به فضای ذخیره‌سازی امن…', 'pending');

    try {
      var existing = mediaBySlot[selectedSlot] || {};
      var mobileUrl = drafts.mobile.clear ? null : (existing.mobile_url || null);
      var desktopUrl = drafts.desktop.clear ? null : (existing.desktop_url || null);

      if (drafts.mobile.file) mobileUrl = await uploadImage(drafts.mobile.file, selectedSlot, 'mobile');
      if (drafts.desktop.file) desktopUrl = await uploadImage(drafts.desktop.file, selectedSlot, 'desktop');

      var headers = typeof getSupabaseWriteHeaders === 'function'
        ? getSupabaseWriteHeaders()
        : { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' };
      headers.apikey = SUPABASE_ANON_KEY;
      headers.Authorization = 'Bearer ' + getAdminToken();
      headers['Content-Type'] = 'application/json';
      headers.Prefer = 'resolution=merge-duplicates,return=representation';

      var response = await fetch(SUPABASE_URL + '/rest/v1/' + TABLE + '?on_conflict=slot', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          slot: selectedSlot,
          mobile_url: mobileUrl,
          desktop_url: desktopUrl,
          updated_at: new Date().toISOString()
        }),
        cache: 'no-store'
      });
      if (!response.ok) {
        var details = await response.text().catch(function () { return ''; });
        throw new Error('ثبت تنظیمات در Supabase ناموفق بود (' + response.status + '). ' + details);
      }
      /* پاسخ نوشتن را به‌تنهایی کافی نمی‌دانیم؛ از مسیر anon دوباره می‌خوانیم.
         اگر بازدیدکنندهٔ عادی نتواند مقادیر را بخواند، انتشار موفق اعلام نمی‌شود. */
      await response.json().catch(function () { return []; });
      var verifiedRow = null;
      var verifyError = null;
      for (var verifyAttempt = 0; verifyAttempt < 3; verifyAttempt++) {
        try {
          verifiedRow = await fetchPublicMediaSlot(selectedSlot);
          if (sameNullableUrl(verifiedRow.mobile_url, mobileUrl) &&
              sameNullableUrl(verifiedRow.desktop_url, desktopUrl)) break;
          verifiedRow = null;
          verifyError = new Error('مقادیر ذخیره‌شده با تصویرهای انتخاب‌شده یکسان نیستند.');
        } catch (error) {
          verifyError = error;
          verifiedRow = null;
        }
        if (verifyAttempt < 2) await wait(300 * (verifyAttempt + 1));
      }
      if (!verifiedRow ||
          !sameNullableUrl(verifiedRow.mobile_url, mobileUrl) ||
          !sameNullableUrl(verifiedRow.desktop_url, desktopUrl)) {
        throw new Error('ذخیره‌سازی پاسخ موفق داد، اما تأیید خواندن عمومی انجام نشد. تغییرات را دوباره بررسی کنید. ' +
          (verifyError && verifyError.message ? verifyError.message : ''));
      }

      mediaBySlot[selectedSlot] = verifiedRow;
      loadPromise = null;
      applyResponsiveImages();
      resetDrafts();
      renderSelectedSlot();
      setSyncState('ذخیره و خواندن عمومی از Supabase تأیید شد؛ برای همهٔ بازدیدکنندگان منتشر است.', 'success');
      alert('تصاویر اطلاعیه ' + selectedSlot + ' ذخیره شدند و خواندن آن‌ها از مسیر عمومی Supabase هم با موفقیت تأیید شد.');
    } catch (error) {
      console.error('ذخیره تصاویر واکنش‌گرای اطلاعیه ناموفق بود:', error);
      setSyncState('ذخیره انجام نشد؛ جزئیات خطا را بررسی کنید.', 'error');
      alert('ذخیره تصاویر انجام نشد:\n' + (error && error.message ? error.message : 'خطای نامشخص'));
    } finally {
      if (button) { button.disabled = false; button.textContent = 'ذخیره و انتشار تصاویر'; }
    }
  }

  function addAdminToolbarButton() {
    var banner = document.getElementById('adminBanner');
    if (!banner || banner.querySelector('#atrakResponsiveAnnouncementAdminButton')) return;
    var actions = banner.querySelector('div');
    if (!actions) return;
    var button = document.createElement('button');
    button.id = 'atrakResponsiveAnnouncementAdminButton';
    button.type = 'button';
    button.className = 'btn-primary atrak-responsive-announcement-toolbar-button';
    button.textContent = '▣ تصاویر موبایل / دسکتاپ';
    button.title = 'تنظیم تصویر جداگانه برای گوشی و دسکتاپ در هر اطلاعیه';
    button.addEventListener('click', function () { openAdmin(1); });
    var saveButton = actions.querySelector('button[onclick*="saveAllEdits"]');
    if (saveButton) actions.insertBefore(button, saveButton.nextSibling);
    else actions.insertBefore(button, actions.firstChild);
  }

  function startRealtime() {
    if (realtimeChannel || !window.supabase || typeof window.supabase.createClient !== 'function') return;
    try {
      realtimeClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      realtimeChannel = realtimeClient.channel('atrak-announcement-media-live')
        .on('postgres_changes', { event: '*', schema: 'public', table: TABLE }, function () {
          loadPromise = null;
          loadResponsiveImages(true);
        })
        .subscribe();
    } catch (error) {
      console.warn('اشتراک زندهٔ تصاویر اطلاعیه‌ها فعال نشد:', error);
    }
  }

  function attachCarouselObserver() {
    var carousel = document.getElementById('announcementsCarousel');
    if (carousel === observedCarousel) return;
    if (carouselObserver) {
      try { carouselObserver.disconnect(); } catch (e) {}
      carouselObserver = null;
    }
    observedCarousel = carousel || null;
    if (!carousel) return;
    if (window.MutationObserver) {
      carouselObserver = new MutationObserver(function (records) {
        if (records.some(function (record) { return record.type === 'childList'; })) applyResponsiveImages();
      });
      carouselObserver.observe(carousel, { childList: true, subtree: true });
    }
    applyResponsiveImages();
  }

  function watchCarouselLifecycle() {
    attachCarouselObserver();
    if (documentObserver || !document.body || !window.MutationObserver) return;
    documentObserver = new MutationObserver(function () {
      var current = document.getElementById('announcementsCarousel');
      if (current !== observedCarousel) attachCarouselObserver();
    });
    documentObserver.observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    addAdminToolbarButton();
    loadResponsiveImages();
    watchCarouselLifecycle();
    startRealtime();
    window.addEventListener('atrak:supabase-ready', startRealtime);
    [1200, 3000, 6500].forEach(function (delay) { window.setTimeout(startRealtime, delay); });
    window.addEventListener('resize', applyResponsiveImages, { passive: true });
    window.addEventListener('pageshow', function () {
      loadPromise = null;
      loadResponsiveImages(true);
      watchCarouselLifecycle();
    });
  }

  // Existing announcement-card upload affordances now open the responsive manager;
  // all other site image uploads retain their original behavior.
  var legacyUpload = window.triggerImageUpload;
  if (typeof legacyUpload === 'function' && !legacyUpload.__atrakResponsiveWrapped) {
    var wrappedUpload = function (imageId) {
      var match = /^img-slide-([1-5])$/.exec(String(imageId || ''));
      if (match) return openAdmin(Number(match[1]));
      return legacyUpload.apply(this, arguments);
    };
    wrappedUpload.__atrakResponsiveWrapped = true;
    window.triggerImageUpload = wrappedUpload;
  }

  window.openAtrakAnnouncementMediaAdmin = openAdmin;
  window.closeAtrakAnnouncementMediaAdmin = closeModal;
  window.selectAtrakAnnouncementMediaSlot = selectSlot;
  window.chooseAtrakAnnouncementImage = chooseImage;
  window.clearAtrakAnnouncementDraft = clearDraft;
  window.saveAtrakAnnouncementMedia = saveMedia;
  window.loadAtrakResponsiveAnnouncementMedia = loadResponsiveImages;
  window.applyAtrakResponsiveAnnouncementMedia = applyResponsiveImages;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
