(function () {
  'use strict';

  /* Replace the generic "news-detail" crumb with the selected article title. */
  var oldUpdateBreadcrumbs = window.updateBreadcrumbs;
  if (typeof oldUpdateBreadcrumbs === 'function' && !oldUpdateBreadcrumbs.__atrakV36) {
    var updateWithNewsTitle = function () {
      oldUpdateBreadcrumbs.apply(this, arguments);
      try {
        if (typeof state === 'undefined' || state.currentView !== 'news-detail') return;
        var rail = document.getElementById('breadcrumbTrail');
        if (!rail) return;
        var selectedId = (typeof atrakSelectedNewsId !== 'undefined') ? atrakSelectedNewsId : '';
        var list = (typeof getAtrakNews === 'function') ? getAtrakNews() : [];
        var selected = Array.isArray(list) ? list.find(function (item) { return item && String(item.id) === String(selectedId); }) : null;
        var title = selected && selected.title ? String(selected.title) : 'خبر مدرسه اترک';
        rail.textContent = '';

        function addCrumb(label, view, active) {
          var item = document.createElement('span');
          item.className = 'breadcrumb-item' + (active ? ' active' : '');
          item.textContent = label;
          if (!active && view) {
            item.setAttribute('role', 'link');
            item.tabIndex = 0;
            item.addEventListener('click', function () { window.navigateTo(view); });
            item.addEventListener('keydown', function (event) {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                window.navigateTo(view);
              }
            });
          } else {
            item.setAttribute('aria-current', 'page');
            item.title = title;
          }
          rail.appendChild(item);
        }
        addCrumb('صفحه اصلی', 'home', false);
        var sep1 = document.createElement('span'); sep1.textContent = '/'; sep1.setAttribute('aria-hidden', 'true'); rail.appendChild(sep1);
        addCrumb('اخبار', 'news-archive', false);
        var sep2 = document.createElement('span'); sep2.textContent = '/'; sep2.setAttribute('aria-hidden', 'true'); rail.appendChild(sep2);
        addCrumb(title, null, true);
      } catch (error) {
        /* Keep the original breadcrumb if a saved news item is malformed. */
      }
    };
    updateWithNewsTitle.__atrakV36 = true;
    window.updateBreadcrumbs = updateWithNewsTitle;
  }

  function initHistoryControls() {
    var area = document.getElementById('atrakHistoryArea');
    var rail = document.getElementById('atrakHistoryRail');
    var trail = document.getElementById('breadcrumbTrail');
    var controls = document.getElementById('atrakHistoryScrollControls');
    if (!area || !rail || !trail || !controls) return;

    var left = controls.querySelector('[data-history-scroll="left"]');
    var right = controls.querySelector('[data-history-scroll="right"]');
    /* Detach previous-version click listeners so each arrow scrolls exactly once. */
    if (left && left.parentNode) { var cleanLeft = left.cloneNode(true); left.parentNode.replaceChild(cleanLeft, left); left = cleanLeft; }
    if (right && right.parentNode) { var cleanRight = right.cloneNode(true); right.parentNode.replaceChild(cleanRight, right); right = cleanRight; }
    if (left && !left.dataset.atrakV36Bound) {
      left.dataset.atrakV36Bound = '1';
      left.addEventListener('click', function (event) {
        event.preventDefault();
        trail.scrollBy({ left: -Math.max(120, Math.round(trail.clientWidth * .72)), behavior: 'smooth' });
      });
    }
    if (right && !right.dataset.atrakV36Bound) {
      right.dataset.atrakV36Bound = '1';
      right.addEventListener('click', function (event) {
        event.preventDefault();
        trail.scrollBy({ left: Math.max(120, Math.round(trail.clientWidth * .72)), behavior: 'smooth' });
      });
    }

    /* Mouse-drag support for desktop; touch devices use native horizontal swipe. */
    if (!trail.dataset.atrakV36DragBound) {
      trail.dataset.atrakV36DragBound = '1';
      var dragging = false, startX = 0, startScroll = 0, moved = false, suppressClick = false;
      trail.addEventListener('pointerdown', function (event) {
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        dragging = true; moved = false; suppressClick = false;
        startX = event.clientX; startScroll = trail.scrollLeft;
        trail.classList.add('atrak-history-dragging');
        try { trail.setPointerCapture(event.pointerId); } catch (e) {}
      });
      trail.addEventListener('pointermove', function (event) {
        if (!dragging) return;
        var dx = event.clientX - startX;
        if (Math.abs(dx) > 4) moved = true;
        if (moved) { trail.scrollLeft = startScroll - dx; event.preventDefault(); }
      });
      function stopDrag() {
        if (!dragging) return;
        dragging = false;
        trail.classList.remove('atrak-history-dragging');
        if (moved) {
          suppressClick = true;
          window.setTimeout(function () { suppressClick = false; }, 250);
        }
        updateControls();
      }
      trail.addEventListener('pointerup', stopDrag);
      trail.addEventListener('pointercancel', stopDrag);
      trail.addEventListener('click', function (event) {
        if (suppressClick) { event.preventDefault(); event.stopPropagation(); }
      }, true);
    }

    function updateControls() {
      var overflow = trail.scrollWidth > trail.clientWidth + 3;
      var viewport = trail.getBoundingClientRect();
      var nodes = Array.prototype.slice.call(trail.children);
      var rects = nodes.map(function (node) { return node.getBoundingClientRect(); });
      var leftmost = rects.length ? Math.min.apply(null, rects.map(function (r) { return r.left; })) : viewport.left;
      var rightmost = rects.length ? Math.max.apply(null, rects.map(function (r) { return r.right; })) : viewport.right;
      area.classList.toggle('has-overflow', overflow);
      controls.setAttribute('aria-hidden', overflow ? 'false' : 'true');
      if (left) left.disabled = !overflow || leftmost >= viewport.left - 2;
      if (right) right.disabled = !overflow || rightmost <= viewport.right + 2;
    }
    trail.addEventListener('scroll', updateControls, { passive: true });
    window.addEventListener('resize', updateControls, { passive: true });
    if ('MutationObserver' in window) {
      new MutationObserver(function () { window.requestAnimationFrame(updateControls); })
        .observe(trail, { childList: true, subtree: true, characterData: true });
    }
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(updateControls);
      ro.observe(trail); ro.observe(rail);
    }
    window.requestAnimationFrame(updateControls);
    window.setTimeout(updateControls, 350);
  }

  function bindPageHistoryButtons() {
    var back = document.getElementById('btnBack');
    var forward = document.getElementById('btnForward');
    if (back && !back.dataset.atrakV36Bound) {
      back.dataset.atrakV36Bound = '1';
      back.removeAttribute('onclick');
      back.addEventListener('click', function (event) {
        event.preventDefault();
        if (window.AtrakNav && typeof window.AtrakNav.back === 'function') window.AtrakNav.back();
      });
    }
    if (forward && !forward.dataset.atrakV36Bound) {
      forward.dataset.atrakV36Bound = '1';
      forward.removeAttribute('onclick');
      forward.addEventListener('click', function (event) {
        event.preventDefault();
        if (window.AtrakNav && typeof window.AtrakNav.forward === 'function') window.AtrakNav.forward();
      });
    }
  }

  function init() {
    /* Run after deferred scripts so the previous scroller can be cleanly replaced. */
    window.setTimeout(function () {
      bindPageHistoryButtons();
      initHistoryControls();
    }, 0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
