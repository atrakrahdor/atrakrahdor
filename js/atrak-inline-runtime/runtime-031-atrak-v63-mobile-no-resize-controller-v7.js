/* ATRAK / Irancell-style announcement deck.
   Mobile geometry deliberately mirrors the supplied Irancell cards:
   640:310.857 banner ratio; four distinct real-image rear cards exposed at +10px/+5px per layer. */
(function () {
  'use strict';
  var MQ = '(max-width: 760px)';
  var root = null, track = null, localIndex = 0, lastDirection = -1;
  var touchX = 0, touchY = 0, touchStarted = false, resizeQueued = false;
  var originalMove = null, originalSet = null, originalUpdate = null, controlsCaptured = false;
  var originalStartAutoplay = null, autoplayWrapped = false;
  var observer = null;

  function isMobile() { return !!(window.matchMedia && window.matchMedia(MQ).matches); }
  function getSlides() {
    var t = document.getElementById('carouselTrack');
    return t ? Array.prototype.slice.call(t.querySelectorAll(':scope > .carousel-slide')) : [];
  }
  function readIndex(total) {
    var n = localIndex;
    try { if (typeof state !== 'undefined' && state && Number.isFinite(Number(state.carouselIndex))) n = Number(state.carouselIndex); } catch (e) {}
    n = Math.round(Number(n) || 0);
    return total ? ((n % total) + total) % total : 0;
  }
  function writeIndex(n) {
    localIndex = n;
    try { if (typeof state !== 'undefined' && state) state.carouselIndex = n; } catch (e) {}
  }
  function captureControls() {
    if (controlsCaptured) return;
    originalMove = window.moveCarousel;
    originalSet = window.setSlide;
    originalUpdate = window.updateCarouselPosition;
    controlsCaptured = true;
  }
  function removeMobileStyles() {
    var r = document.getElementById('announcementsCarousel');
    var t = document.getElementById('carouselTrack');
    if (r) ['height','min-height','max-height','overflow','transform','scale','perspective','direction'].forEach(function (k) { r.style.removeProperty(k); });
    if (t) ['position','display','width','height','min-height','max-height','aspect-ratio','flex','transform','transition','animation','overflow','contain','direction'].forEach(function (k) { t.style.removeProperty(k); });
    getSlides().forEach(function (slide) {
      ['position','top','left','right','bottom','width','min-width','max-width','height','min-height','max-height','box-sizing','transform','transform-origin','transform-style','translate','rotate','scale','perspective','animation','transition','will-change','opacity','z-index','visibility','pointer-events'].forEach(function (k) { slide.style.removeProperty(k); });
      slide.querySelectorAll('img,video').forEach(function (media) {
        ['position','inset','top','right','bottom','left','width','min-width','max-width','height','min-height','max-height','object-fit','object-position','transform','scale','animation','transition'].forEach(function (k) { media.style.removeProperty(k); });
      });
    });
  }
  function lockStage(r, t) {
    r.style.setProperty('position', 'relative', 'important');
    r.style.setProperty('display', 'block', 'important');
    r.style.setProperty('width', '100%', 'important');
    r.style.setProperty('height', 'auto', 'important');
    r.style.setProperty('min-height', '0', 'important');
    r.style.setProperty('max-height', 'none', 'important');
    r.style.setProperty('margin', '0', 'important');
    r.style.setProperty('overflow', 'visible', 'important');
    r.style.setProperty('transform', 'none', 'important');
    r.style.setProperty('perspective', 'none', 'important');

    t.style.setProperty('position', 'relative', 'important');
    t.style.setProperty('display', 'block', 'important');
    t.style.setProperty('direction', 'ltr', 'important');
    t.style.setProperty('width', '100%', 'important');
    t.style.setProperty('min-width', '0', 'important');
    t.style.setProperty('max-width', '100%', 'important');
    /* The source Irancell card is 640 x 310.857. Keep that exact landscape ratio. */
    t.style.setProperty('height', 'auto', 'important');
    t.style.setProperty('min-height', '0', 'important');
    t.style.setProperty('max-height', 'none', 'important');
    t.style.setProperty('aspect-ratio', '640 / 310.857', 'important');
    t.style.setProperty('box-sizing', 'border-box', 'important');
    t.style.setProperty('flex', 'none', 'important');
    t.style.setProperty('transform', 'none', 'important');
    t.style.setProperty('transition', 'none', 'important');
    t.style.setProperty('animation', 'none', 'important');
    t.style.setProperty('overflow', 'visible', 'important');
    t.style.setProperty('contain', 'layout', 'important');
  }
  function lockSlide(slide, depth, active) {
    /* Five real notice cards. Keep the complete rightward stack inside the
       mobile content viewport so the fifth card's rounded edge is never clipped.
       The 8px width reduction exactly balances the 48px cumulative rear offset. */
    // Preserve the approved right-and-up stack direction and its card order.
    // Combining both axes in transform avoids RTL/top-cascade direction flips.
    var offsetX = depth * 12;
    var offsetY = depth * -7;
    var cardWidth = 'calc(100% - 48px)';
    var ratio = '640 / 310.857';

    slide.style.setProperty('position', 'absolute', 'important');
    slide.style.setProperty('top', '0', 'important');
    slide.style.setProperty('left', '-4px', 'important');
    slide.style.setProperty('right', 'auto', 'important');
    slide.style.setProperty('bottom', 'auto', 'important');
    slide.style.setProperty('width', cardWidth, 'important');
    slide.style.setProperty('min-width', '0', 'important');
    slide.style.setProperty('max-width', cardWidth, 'important');
    slide.style.setProperty('height', 'auto', 'important');
    slide.style.setProperty('aspect-ratio', ratio, 'important');
    slide.style.setProperty('min-height', '0', 'important');
    slide.style.setProperty('max-height', 'none', 'important');
    slide.style.setProperty('box-sizing', 'border-box', 'important');
    slide.style.setProperty('overflow', 'hidden', 'important');
    slide.style.setProperty('border-radius', '18px', 'important');
    slide.style.setProperty('background', '#fff', 'important');
    slide.style.setProperty('border', '0', 'important');
    slide.style.setProperty('box-shadow', active
      ? '0 7px 18px rgba(35,20,45,.17)'
      : '0 5px 13px rgba(35,20,45,' + (0.12 - depth * 0.012).toFixed(3) + ')', 'important');
    slide.style.setProperty('transform', 'translate3d(' + offsetX + 'px,' + offsetY + 'px,0)', 'important');
    slide.style.setProperty('transform-origin', 'left top', 'important');
    slide.style.setProperty('transform-style', 'flat', 'important');
    slide.style.setProperty('translate', 'none', 'important');
    slide.style.setProperty('rotate', 'none', 'important');
    slide.style.setProperty('scale', 'none', 'important');
    slide.style.setProperty('perspective', 'none', 'important');
    slide.style.setProperty('transition', 'transform 320ms cubic-bezier(.22,.7,.25,1), box-shadow 240ms ease', 'important');
    slide.style.setProperty('animation', 'none', 'important');
    slide.style.setProperty('will-change', 'transform', 'important');
    slide.style.setProperty('opacity', '1', 'important');
    slide.style.setProperty('visibility', 'visible', 'important');
    slide.style.setProperty('pointer-events', active ? 'auto' : 'none', 'important');
    slide.style.setProperty('z-index', String(100 - depth * 10), 'important');

    /* Hide only the decorative reverse side of this card. The visible face of
       every layer remains the real image belonging to that announcement. */
    var backFace = slide.querySelector('.deck-card-face--back');
    if (backFace) backFace.style.setProperty('display', 'none', 'important');
    var fakeShadow = slide.querySelector('.deck-card-shadow');
    if (fakeShadow) fakeShadow.style.setProperty('display', 'none', 'important');
    slide.querySelectorAll('.deck-card-edge').forEach(function (edge) {
      edge.style.setProperty('display', 'none', 'important');
    });

    var frontFace = slide.querySelector('.deck-card-face--front');
    if (frontFace) {
      frontFace.style.setProperty('display', 'block', 'important');
      frontFace.style.setProperty('position', 'absolute', 'important');
      frontFace.style.setProperty('inset', '0', 'important');
      frontFace.style.setProperty('width', '100%', 'important');
      frontFace.style.setProperty('height', '100%', 'important');
      frontFace.style.setProperty('overflow', 'hidden', 'important');
      frontFace.style.setProperty('border-radius', '18px', 'important');
      frontFace.style.setProperty('backface-visibility', 'visible', 'important');
      frontFace.style.setProperty('-webkit-backface-visibility', 'visible', 'important');
    }

    slide.querySelectorAll('img,video').forEach(function (media) {
      media.style.setProperty('position', 'absolute', 'important');
      media.style.setProperty('inset', '0', 'important');
      media.style.setProperty('display', 'block', 'important');
      media.style.setProperty('width', '100%', 'important');
      media.style.setProperty('min-width', '100%', 'important');
      media.style.setProperty('max-width', '100%', 'important');
      media.style.setProperty('height', '100%', 'important');
      media.style.setProperty('min-height', '100%', 'important');
      media.style.setProperty('max-height', '100%', 'important');
      media.style.setProperty('margin', '0', 'important');
      media.style.setProperty('border', '0', 'important');
      media.style.setProperty('border-radius', '18px', 'important');
      media.style.setProperty('object-fit', 'cover', 'important');
      media.style.setProperty('object-position', 'center', 'important');
      media.style.setProperty('transform', 'none', 'important');
      media.style.setProperty('animation', 'none', 'important');
      media.style.setProperty('transition', 'none', 'important');
    });

    /* Admin editing controls belong to the front card only; they must not
       obscure the artwork visible on the four exposed rear corners. */
    var upload = slide.querySelector('.img-upload-overlay');
    if (upload) upload.style.setProperty('display', active ? '' : 'none', 'important');

    slide.setAttribute('aria-hidden', active ? 'false' : 'true');
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'کارت اطلاعیه');
    slide.setAttribute('aria-label', 'اطلاعیه ' + (Number(slide.querySelector('img')?.id?.match(/(\d+)/)?.[1]) || 1) + ' از ' + getSlides().length);
    if (active) slide.removeAttribute('inert'); else slide.setAttribute('inert', '');
  }
  function render(index, direction) {
    if (!isMobile()) return;
    var r = document.getElementById('announcementsCarousel');
    var t = document.getElementById('carouselTrack');
    if (!r || !t) return;
    var items = getSlides();
    if (!items.length) return;
    var total = items.length;
    var current = ((Math.round(Number(index) || 0) % total) + total) % total;
    if (typeof direction === 'number' && direction !== 0) lastDirection = direction > 0 ? 1 : -1;
    writeIndex(current);
    root = r; track = t;
    lockStage(r, t);
    items.forEach(function (slide, i) {
      slide.classList.remove('paper-leaving-next','paper-leaving-prev','paper-coming-next','paper-coming-prev','paper-coming-from-back');
      /* Keep upcoming notices in their true chronological order behind the front card. */
      var depth = (i - current + total) % total;
      slide.classList.toggle('is-active', depth === 0);
      for (var d = 1; d <= 4; d++) slide.classList.toggle('paper-depth-' + d, depth === d);
      lockSlide(slide, depth, depth === 0);
    });
    r.querySelectorAll('#carouselDots .dot').forEach(function (dot, i) {
      dot.classList.toggle('active', i === current);
      dot.setAttribute('aria-current', i === current ? 'true' : 'false');
      dot.hidden = i >= total;
    });
  }
  function move(direction) {
    var items = getSlides(); if (!items.length) return;
    var d = Number(direction) < 0 ? -1 : 1;
    render(readIndex(items.length) + d, d);
  }
  function set(index) {
    var items = getSlides(); if (!items.length) return;
    var cur = readIndex(items.length);
    var target = ((Math.round(Number(index) || 0) % items.length) + items.length) % items.length;
    if (target === cur) { render(cur, lastDirection); return; }
    var forward = (target - cur + items.length) % items.length;
    var backward = (cur - target + items.length) % items.length;
    render(target, forward <= backward ? 1 : -1);
  }
  function unlockDesktop() {
    if (!controlsCaptured) return;
    if (originalMove) window.moveCarousel = originalMove;
    if (originalSet) window.setSlide = originalSet;
    if (originalUpdate) window.updateCarouselPosition = originalUpdate;
    removeMobileStyles();
    try { if (typeof originalUpdate === 'function') originalUpdate(); } catch (e) {}
  }
  function bindControls() {
    captureControls();
    window.moveCarousel = move;
    window.setSlide = set;
    window.updateCarouselPosition = function () { render(readIndex(getSlides().length), lastDirection); };
  }
  function bindTouch() {
    var r = document.getElementById('announcementsCarousel');
    if (!r || r.dataset.irancellStackTouchBound === 'true') return;
    r.dataset.irancellStackTouchBound = 'true';
    r.addEventListener('touchstart', function (e) {
      if (!isMobile() || !e.touches || e.touches.length !== 1) return;
      touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; touchStarted = true;
    }, {capture:true,passive:true});
    r.addEventListener('touchend', function (e) {
      if (!isMobile() || !touchStarted || !e.changedTouches || !e.changedTouches.length) return;
      touchStarted = false;
      var dx = e.changedTouches[0].clientX - touchX;
      var dy = e.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) < 34 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
      e.preventDefault(); e.stopImmediatePropagation();
      move(dx < 0 ? 1 : -1);
    }, {capture:true,passive:false});
    r.addEventListener('keydown', function (e) {
      if (!isMobile()) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopImmediatePropagation(); move(1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); move(-1); }
    }, {capture:true});
  }
  function restoreStoredAnnouncementMedia() {
    try {
      var stored = JSON.parse(localStorage.getItem('atrak_saved_images') || '{}');
      if (!stored || typeof stored !== 'object') return;
      getSlides().forEach(function (slide) {
        var media = slide.querySelector('img[id^="img-slide-"],video[id^="img-slide-"]');
        if (!media || !stored[media.id]) return;
        var savedSrc = String(stored[media.id]);
        var currentSrc = media.getAttribute('src') || '';
        if (currentSrc === savedSrc) return;
        if (typeof atrakApplyMedia === 'function') atrakApplyMedia(media.id, savedSrc);
        else media.setAttribute('src', savedSrc);
      });
    } catch (error) {
      console.warn('بازیابی تصویر کارت‌های اطلاعیه انجام نشد:', error);
    }
  }

  function initialize() {
    if (!isMobile()) { unlockDesktop(); return; }
    restoreStoredAnnouncementMedia();
    if (!autoplayWrapped && typeof window.startAtrakAnnouncementsAutoplay === 'function') {
      originalStartAutoplay = window.startAtrakAnnouncementsAutoplay;
      window.startAtrakAnnouncementsAutoplay = function () {
        if (isMobile()) {
          try { if (typeof window.stopAtrakAnnouncementsAutoplay === 'function') window.stopAtrakAnnouncementsAutoplay(); } catch (e) {}
          return;
        }
        return originalStartAutoplay.apply(this, arguments);
      };
      autoplayWrapped = true;
    }
    try { if (typeof window.stopAtrakAnnouncementsAutoplay === 'function') window.stopAtrakAnnouncementsAutoplay(); } catch (e) {}
    bindControls(); bindTouch();
    var items = getSlides();
    if (items.length) render(readIndex(items.length), lastDirection);
  }
  function scheduleInitialize() {
    if (resizeQueued) return;
    resizeQueued = true;
    window.requestAnimationFrame(function () { resizeQueued = false; initialize(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, {once:true});
  else initialize();
  window.addEventListener('resize', scheduleInitialize, {passive:true});
  if (window.MutationObserver) {
    var watchRoot = document.getElementById('mainAppContent') || document.body;
    if (watchRoot) {
      observer = new MutationObserver(function (records) {
        if (records.some(function (record) { return record.type === 'childList'; })) scheduleInitialize();
      });
      observer.observe(watchRoot, {childList:true,subtree:true});
    }
  }
})();
