/* ATRAK v1069.34 — minimal, natural pickup and placement behind the announcement deck. */
(function () {
  'use strict';
  /* Mobile uses the one fixed-size horizontal controller below. Do not start the legacy flip/scale deck there. */
  if (window.matchMedia && window.matchMedia('(max-width: 760px)').matches) return;

  var FLIP_MS = 840;
  var VISIBLE_CARDS = 5;
  var flipBusy = false;
  var flipTimer = 0;
  var behindTimer = 0;
  var frontTimer = 0;
  var outgoingCard = null;
  var incomingCard = null;
  var resizeFrame = 0;
  /* Initial view previews the next notice. After a turn, the card just left
     becomes the immediate card beneath the new front card. */
  var lastDirection = -1;

  function carousel() { return document.getElementById('announcementsCarousel'); }
  function track() { return document.getElementById('carouselTrack'); }
  function slides() {
    var el = track();
    return el ? Array.prototype.slice.call(el.querySelectorAll(':scope > .carousel-slide')) : [];
  }
  function readIndex() {
    try { return Number(state.carouselIndex) || 0; }
    catch (_) { return 0; }
  }
  function writeIndex(value) {
    try { state.carouselIndex = value; }
    catch (_) { /* Visual navigation remains available if app state is unavailable. */ }
  }
  function activeIndex(total) {
    if (!total) return 0;
    var value = readIndex();
    return ((value % total) + total) % total;
  }

  function addFace(className, label) {
    var node = document.createElement('div');
    node.className = className;
    if (label) node.setAttribute('aria-label', label);
    return node;
  }

  /* Keep the original uploaded image/video nodes and overlay intact inside a real card face. */
  function preparePhysicalFaces() {
    slides().forEach(function (sheet, index) {
      if (sheet.dataset.atakPhysicalFaces === 'true') return;

      var front = addFace('deck-card-face deck-card-face--front', 'روی کارت اطلاعیه');
      while (sheet.firstChild) front.appendChild(sheet.firstChild);

      var shadow = addFace('deck-card-shadow');
      shadow.setAttribute('aria-hidden', 'true');

      var back = addFace('deck-card-face deck-card-face--back', 'پشت کارت اترک');
      back.setAttribute('aria-hidden', 'true');
      var backTop = document.createElement('span');
      backTop.className = 'deck-card-back-kicker';
      backTop.textContent = 'ATRAK  /  OFFICIAL';
      var backMark = document.createElement('span');
      backMark.className = 'deck-card-back-mark';
      backMark.textContent = 'A';
      var backBottom = document.createElement('span');
      backBottom.className = 'deck-card-back-title';
      backBottom.textContent = 'مدرسه آموزش از راه دور اترک';
      back.appendChild(backTop);
      back.appendChild(backMark);
      back.appendChild(backBottom);

      var edgeLeft = addFace('deck-card-edge deck-card-edge--left');
      var edgeRight = addFace('deck-card-edge deck-card-edge--right');
      var edgeTop = addFace('deck-card-edge deck-card-edge--top');
      var edgeBottom = addFace('deck-card-edge deck-card-edge--bottom');
      [edgeLeft, edgeRight, edgeTop, edgeBottom].forEach(function (edge) {
        edge.setAttribute('aria-hidden', 'true');
      });

      sheet.appendChild(shadow);
      sheet.appendChild(back);
      sheet.appendChild(front);
      sheet.appendChild(edgeLeft);
      sheet.appendChild(edgeRight);
      sheet.appendChild(edgeTop);
      sheet.appendChild(edgeBottom);
      sheet.dataset.atakPhysicalFaces = 'true';
      sheet.dataset.deckOrder = String(index + 1);
      if (!sheet.dataset.deckFace) sheet.dataset.deckFace = 'front';
    });
  }

  function updateStack() {
    var root = carousel();
    var layer = track();
    var items = slides();
    if (!root || !layer || !items.length) return;

    preparePhysicalFaces();
    var active = activeIndex(items.length);
    writeIndex(active);

    items.forEach(function (sheet, index) {
      /* Stack order follows the last navigation direction. At first load,
         show notice 2 behind notice 1. After moving forward, put the notice
         that was just in front immediately behind the new active notice.
         Moving backward mirrors that behavior. */
      var isMobileDeck = window.matchMedia && window.matchMedia('(max-width: 760px)').matches;
      var depth = index === active ? 0 : (isMobileDeck
        ? (lastDirection >= 0
          ? (active - index + items.length) % items.length
          : (index - active + items.length) % items.length)
        : (index - active + items.length) % items.length);
      var isActive = depth === 0;
      sheet.classList.remove(
        'paper-leaving-next', 'paper-leaving-prev',
        'paper-coming-next', 'paper-coming-prev', 'paper-coming-from-back'
      );
      sheet.classList.toggle('is-active', isActive);
      sheet.classList.toggle('paper-depth-1', depth === 1);
      sheet.classList.toggle('paper-depth-2', depth === 2);
      sheet.classList.toggle('paper-depth-3', depth === 3);
      sheet.classList.toggle('paper-depth-4', depth === 4);
      sheet.style.zIndex = String(isActive ? 240 : Math.max(40, 220 - depth * 32));
      sheet.style.setProperty('--paper-depth', String(depth));

      if (isMobileDeck) {
        /* V8 FIX: the legacy deck updater must never write a normal-priority
           transform on mobile. A normal inline write clears the !important
           transform lock and exposes old paper-depth scale() rules. Keep the
           one-size geometry locked at the source, on every observer/timer pass. */
        sheet.style.setProperty('transform', isActive
          ? 'translate3d(0,0,0)'
          : 'translate3d(' + (depth * 4) + 'px,0,0)', 'important');
        sheet.style.setProperty('scale', 'none', 'important');
        sheet.style.setProperty('rotate', 'none', 'important');
        sheet.style.setProperty('animation', 'none', 'important');
        sheet.style.setProperty('transition', 'none', 'important');
        sheet.style.opacity = depth < VISIBLE_CARDS ? '1' : '0';
      } else if (isActive) {
        sheet.style.transform = 'translate3d(0,0,24px) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)';
        sheet.style.opacity = '1';
      } else {
        /* Desktop's original dimensional deck remains unchanged. */
        var rise = depth * -7;
        var retreat = depth * -4;
        var scale = 1 - depth * 0.004;
        sheet.style.transform = 'translate3d(0,' + rise + 'px,' + retreat + 'px) rotateZ(0deg) scale(' + scale + ')';
        sheet.style.opacity = depth < VISIBLE_CARDS ? '1' : '0';
      }

      sheet.setAttribute('aria-hidden', isActive ? 'false' : 'true');
      sheet.setAttribute('role', 'group');
      sheet.setAttribute('aria-roledescription', 'کارت اطلاعیه');
      sheet.setAttribute('aria-label', 'اطلاعیه ' + (index + 1) + ' از ' + items.length);
      if (!isActive) sheet.setAttribute('inert', '');
      else sheet.removeAttribute('inert');
    });

    var dots = root.querySelectorAll('#carouselDots .dot');
    dots.forEach(function (dot, dotIndex) {
      dot.classList.toggle('active', dotIndex === active);
      dot.setAttribute('aria-current', dotIndex === active ? 'true' : 'false');
      dot.setAttribute('aria-label', 'نمایش اطلاعیه ' + (dotIndex + 1));
      dot.setAttribute('role', 'button');
      dot.setAttribute('tabindex', '0');
      dot.hidden = dotIndex >= items.length;
    });

    root.querySelectorAll('.carousel-btn').forEach(function (button) {
      button.setAttribute('type', 'button');
      button.setAttribute('aria-controls', 'carouselTrack');
      button.disabled = items.length < 2;
    });
  }

  function finishFlip() {
    if (flipTimer) window.clearTimeout(flipTimer);
    if (behindTimer) window.clearTimeout(behindTimer);
    if (frontTimer) window.clearTimeout(frontTimer);
    flipTimer = 0;
    behindTimer = 0;
    frontTimer = 0;
    if (incomingCard) {
      incomingCard.style.removeProperty('z-index');
      incomingCard = null;
    }
    if (outgoingCard) {
      outgoingCard.style.removeProperty('z-index');
      outgoingCard = null;
    }
    flipBusy = false;
    var root = carousel();
    var items = slides();
    var active = items[activeIndex(items.length)];
    if (active) active.dataset.deckFace = 'front';
    if (root) root.classList.remove('paper-flipping');
    updateStack();
  }

  function flipTo(target, direction) {
    var items = slides();
    var root = carousel();
    if (items.length < 2 || !root || flipBusy) return;

    var current = activeIndex(items.length);
    target = ((Number(target) % items.length) + items.length) % items.length;
    if (target === current) return;

    preparePhysicalFaces();
    var outgoing = items[current];
    var incoming = items[target];
    lastDirection = direction >= 0 ? 1 : -1;
    /* V8 FIX: mobile never enters the legacy pickup/scale keyframe sequence.
       It changes the active index and horizontal stack position only. */
    if (window.matchMedia && window.matchMedia('(max-width: 760px)').matches) {
      writeIndex(target);
      outgoing.dataset.deckFace = 'front';
      incoming.dataset.deckFace = 'front';
      root.classList.remove('paper-flipping');
      updateStack();
      return;
    }
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      writeIndex(target);
      outgoing.dataset.deckFace = 'front';
      incoming.dataset.deckFace = 'front';
      updateStack();
      return;
    }

    /* Keep the announcement face upward throughout the handoff; no theatrical face flip. */
    outgoing.dataset.deckFace = 'front';
    incoming.dataset.deckFace = 'front';
    flipBusy = true;
    root.classList.add('paper-flipping');
    if (window.matchMedia && window.matchMedia('(max-width: 760px)').matches) {
      root.setAttribute('data-mobile-deck-interactive', 'true');
    }
    writeIndex(target);
    updateStack();

    outgoing.classList.add(direction >= 0 ? 'paper-leaving-next' : 'paper-leaving-prev');
    outgoingCard = outgoing;
    outgoing.style.setProperty('z-index', '360', 'important');
    incoming.classList.add(direction >= 0 ? 'paper-coming-next' : 'paper-coming-prev');
    incomingCard = incoming;
    incoming.style.setProperty('z-index', '40', 'important');

    /* The incoming card rises from the rear and clears the stack near the end. */
    frontTimer = window.setTimeout(function () {
      if (incomingCard === incoming) incoming.style.setProperty('z-index', '350', 'important');
    }, Math.round(FLIP_MS * 0.68));

    /* Once the outgoing card has curved behind the stack, lower its stacking order. */
    behindTimer = window.setTimeout(function () {
      if (outgoingCard === outgoing) outgoing.style.setProperty('z-index', '10', 'important');
    }, Math.round(FLIP_MS * 0.73));
    flipTimer = window.setTimeout(finishFlip, FLIP_MS + 50);
  }

  function move(direction) {
    var items = slides();
    if (items.length < 2 || flipBusy) return;
    flipTo(activeIndex(items.length) + (direction < 0 ? -1 : 1), direction);
  }

  function set(index) {
    var items = slides();
    if (items.length < 2 || flipBusy) return;
    var current = activeIndex(items.length);
    var target = Number(index);
    if (!Number.isFinite(target)) return;
    target = Math.max(0, Math.min(Math.round(target), items.length - 1));
    if (target === current) return;
    var forward = (target - current + items.length) % items.length;
    var backward = (current - target + items.length) % items.length;
    flipTo(target, forward <= backward ? 1 : -1);
  }

  /* Keep the original global controls so buttons, autoplay and admin code stay compatible. */
  window.moveCarousel = move;
  window.setSlide = set;
  window.updateCarouselPosition = updateStack;

  function bind() {
    var root = carousel();
    if (!root || root.dataset.v106931PhysicalDeckBound === 'true') return;
    root.dataset.v106931PhysicalDeckBound = 'true';
    root.setAttribute('tabindex', '0');
    root.setAttribute('role', 'region');
    root.setAttribute('aria-roledescription', 'دسته کارت‌های اطلاعیه');
    root.setAttribute('aria-label', 'جدیدترین اطلاعیه‌های مدرسه');

    var startX = 0;
    var startY = 0;
    var tracking = false;
    var suppressClickUntil = 0;

    root.addEventListener('touchstart', function (event) {
      if (!event.touches || event.touches.length !== 1 || flipBusy) return;
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
      tracking = true;
    }, { passive: true });

    root.addEventListener('touchend', function (event) {
      if (!tracking || !event.changedTouches || !event.changedTouches.length) return;
      tracking = false;
      var dx = event.changedTouches[0].clientX - startX;
      var dy = event.changedTouches[0].clientY - startY;
      if (Math.abs(dx) < 38 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      move(dx < 0 ? 1 : -1);
      suppressClickUntil = Date.now() + FLIP_MS;
    }, { passive: true });

    root.addEventListener('click', function (event) {
      if (Date.now() < suppressClickUntil && !event.target.closest('.img-upload-overlay')) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);

    root.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') { event.preventDefault(); move(1); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); move(-1); }
    });

    root.querySelectorAll('#carouselDots .dot').forEach(function (dot, index) {
      if (dot.dataset.v106931KeyBound === 'true') return;
      dot.dataset.v106931KeyBound = 'true';
      dot.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          set(index);
        }
      });
    });
    updateStack();
  }

  function initialize() {
    bind();
    preparePhysicalFaces();
    updateStack();
  }

  window.addEventListener('resize', function () {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(function () {
      resizeFrame = 0;
      updateStack();
    });
  }, { passive: true });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }

  var mutationRoot = document.getElementById('mainAppContent') || document.body;
  if (window.MutationObserver && mutationRoot) {
    var observer = new MutationObserver(function () {
      if (carousel()) initialize();
    });
    observer.observe(mutationRoot, { childList: true, subtree: true });
  }
})();
