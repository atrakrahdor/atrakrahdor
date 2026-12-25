/* Add a brief post-touch state to the four feature cards, matching the desktop
   hover response without changing their content, click handlers, or order. */
(function () {
  'use strict';
  if (!window.matchMedia || !window.matchMedia('(max-width:760px)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var activeCard = null;
  var releaseTimer = 0;
  var selector = '#mainAppContent .four-feature-cards > .four-feature-card';

  function press(event) {
    if (event.pointerType && event.pointerType !== 'touch') return;
    var card = event.target && event.target.closest ? event.target.closest(selector) : null;
    if (!card) return;
    if (releaseTimer) window.clearTimeout(releaseTimer);
    if (activeCard && activeCard !== card) activeCard.classList.remove('atrak-mobile-touch-active');
    activeCard = card;
    card.classList.add('atrak-mobile-touch-active');
  }

  function release() {
    if (!activeCard) return;
    var card = activeCard;
    activeCard = null;
    if (releaseTimer) window.clearTimeout(releaseTimer);
    releaseTimer = window.setTimeout(function () {
      if (card && card.isConnected) card.classList.remove('atrak-mobile-touch-active');
      releaseTimer = 0;
    }, 250);
  }

  if ('PointerEvent' in window) {
    document.addEventListener('pointerdown', press, { passive:true });
    document.addEventListener('pointerup', release, { passive:true });
    document.addEventListener('pointercancel', release, { passive:true });
  } else {
    document.addEventListener('touchstart', function (event) {
      var touch = event.changedTouches && event.changedTouches[0];
      if (touch) press({ target:document.elementFromPoint(touch.clientX,touch.clientY), pointerType:'touch' });
    }, { passive:true });
    document.addEventListener('touchend', release, { passive:true });
    document.addEventListener('touchcancel', release, { passive:true });
  }
})();
