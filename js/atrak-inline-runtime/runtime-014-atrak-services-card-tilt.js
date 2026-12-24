/* ATRAK v1069.11 — smooth pointer and touch tilt for home service cards. */
(function () {
  'use strict';

  var CARD_SELECTOR = '#homeServicesGrid > .service-card';
  var activeCard = null;
  var touchCard = null;
  var touchPointerId = null;
  var releaseTimer = 0;
  var rafId = 0;
  var pending = null;
  var motionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  function reduced() { return !!(motionQuery && motionQuery.matches); }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }

  function getCard(target) {
    if (!target || typeof target.closest !== 'function') return null;
    return target.closest(CARD_SELECTOR);
  }

  function applyTilt(card, xClient, yClient, pointerType) {
    if (!card || reduced()) return;
    var rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    var x = clamp(((xClient - rect.left) / rect.width) * 2 - 1, -1, 1);
    var y = clamp(((yClient - rect.top) / rect.height) * 2 - 1, -1, 1);
    var strength = pointerType === 'touch' ? 6.2 : 10.8;
    var rotateX = clamp(-y * strength * .88, -9.2, 9.2);
    var rotateY = clamp(x * strength, -10.8, 10.8);

    card.style.setProperty('--atrak-card-tilt-x', rotateX.toFixed(2) + 'deg');
    card.style.setProperty('--atrak-card-tilt-y', rotateY.toFixed(2) + 'deg');
    card.style.setProperty('--atrak-card-shine-x', ((x + 1) * 50).toFixed(1) + '%');
    card.style.setProperty('--atrak-card-shine-y', ((y + 1) * 50).toFixed(1) + '%');
    card.classList.add('atrak-card-tilt-active');
    activeCard = card;
  }

  function queueTilt(card, x, y, pointerType) {
    pending = { card: card, x: x, y: y, type: pointerType };
    if (rafId) return;
    rafId = window.requestAnimationFrame(function () {
      rafId = 0;
      if (pending) applyTilt(pending.card, pending.x, pending.y, pending.type);
      pending = null;
    });
  }

  function resetCard(card) {
    if (!card) return;
    card.classList.remove('atrak-card-tilt-active');
    card.style.setProperty('--atrak-card-tilt-x', '0deg');
    card.style.setProperty('--atrak-card-tilt-y', '0deg');
    card.style.setProperty('--atrak-card-shine-x', '50%');
    card.style.setProperty('--atrak-card-shine-y', '50%');
    if (activeCard === card) activeCard = null;
  }

  function clearReleaseTimer() {
    if (releaseTimer) window.clearTimeout(releaseTimer);
    releaseTimer = 0;
  }

  document.addEventListener('pointermove', function (event) {
    if (reduced()) return;
    if (event.pointerType === 'touch') {
      if (touchCard && event.pointerId === touchPointerId) {
        queueTilt(touchCard, event.clientX, event.clientY, 'touch');
      }
      return;
    }
    var card = getCard(event.target);
    if (!card) {
      if (activeCard && !activeCard.contains(event.relatedTarget)) resetCard(activeCard);
      return;
    }
    if (activeCard && activeCard !== card) resetCard(activeCard);
    queueTilt(card, event.clientX, event.clientY, event.pointerType || 'mouse');
  }, { passive: true });

  document.addEventListener('pointerout', function (event) {
    if (event.pointerType === 'touch') return;
    var card = getCard(event.target);
    if (!card || (event.relatedTarget && card.contains(event.relatedTarget))) return;
    resetCard(card);
  }, { passive: true });

  document.addEventListener('pointerdown', function (event) {
    if (event.pointerType !== 'touch' || reduced()) return;
    var card = getCard(event.target);
    if (!card) return;
    clearReleaseTimer();
    touchCard = card;
    touchPointerId = event.pointerId;
    queueTilt(card, event.clientX, event.clientY, 'touch');
  }, { passive: true });

  function releaseTouch(event) {
    if (event && event.pointerType && event.pointerType !== 'touch') return;
    if (!touchCard) return;
    var card = touchCard;
    touchCard = null;
    touchPointerId = null;
    clearReleaseTimer();
    releaseTimer = window.setTimeout(function () {
      resetCard(card);
      releaseTimer = 0;
    }, 230);
  }
  document.addEventListener('pointerup', releaseTouch, { passive: true });
  document.addEventListener('pointercancel', releaseTouch, { passive: true });

  document.addEventListener('focusin', function (event) {
    var card = getCard(event.target);
    if (!card || reduced()) return;
    card.style.setProperty('--atrak-card-tilt-x', '0deg');
    card.style.setProperty('--atrak-card-tilt-y', '0deg');
    card.classList.add('atrak-card-tilt-active');
  });
  document.addEventListener('focusout', function (event) {
    var card = getCard(event.target);
    if (!card || (event.relatedTarget && card.contains(event.relatedTarget))) return;
    resetCard(card);
  });

  if (motionQuery && typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', function (event) {
      if (!event.matches) return;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
      pending = null;
      if (activeCard) resetCard(activeCard);
      document.querySelectorAll(CARD_SELECTOR + '.atrak-card-tilt-active').forEach(resetCard);
    });
  }
})();
