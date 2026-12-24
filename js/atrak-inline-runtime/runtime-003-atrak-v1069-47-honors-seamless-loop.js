/* ATRAK 1069.47 — seamless, gap-free honors ribbon loop. */
(function () {
  'use strict';

  const legacyRenderAtrakHonors = window.renderAtrakHonors;

  function renderHonorsHomeWithoutGaps(container) {
    const all = (typeof window.getAtrakHonors === 'function') ? window.getAtrakHonors() : [];
    const countEl = document.getElementById('atrakHonorsTotalCount');

    if (countEl) countEl.textContent = all.length.toLocaleString('fa-IR');
    container.classList.remove('atrak-honors-carousel-viewport');
    container.dataset.honorCount = String(all.length);

    if (!all.length) {
      container.innerHTML = `
        <div class="atrak-honors-ribbon-empty" role="status">
          <span aria-hidden="true">✦</span>
          هنوز افتخارآفرینی ثبت نشده است؛ به‌زودی نام‌های درخشان اترک اینجا نمایش داده می‌شوند.
        </div>`;
      return;
    }

    if (typeof window.atrakHonorCardMarkup !== 'function') {
      if (typeof legacyRenderAtrakHonors === 'function') legacyRenderAtrakHonors('atrakHonorsHomeGrid');
      return;
    }

    const originalItems = all.map((student, i) => window.atrakHonorCardMarkup(student, i, false)).join('');
    const cloneItems = all.map((student, i) => window.atrakHonorCardMarkup(student, i, true)).join('');

    // Keep the viewport and track left-to-right for correct physical group order.
    // Each group itself remains RTL, so Persian text and item order stay unchanged.
    container.innerHTML = `
      <div class="atrak-honors-marquee" role="region" aria-label="گردش پیوسته افتخارآفرینان">
        <div class="atrak-honors-marquee-track">
          <div class="atrak-honors-marquee-group" data-honors-cycle role="list" aria-label="افتخارآفرینان ثبت‌شده">${originalItems}</div>
          <div class="atrak-honors-marquee-group" data-honors-cycle role="presentation" aria-hidden="true">${cloneItems}</div>
        </div>
      </div>`;

    const marquee = container.querySelector('.atrak-honors-marquee');
    const track = container.querySelector('.atrak-honors-marquee-track');
    const groups = container.querySelectorAll('[data-honors-cycle]');
    if (!marquee || !track || groups.length !== 2) return;

    const firstGroup = groups[0];
    const secondGroup = groups[1];
    const viewportWidth = Math.max(280, marquee.clientWidth || container.clientWidth || window.innerWidth || 1200);
    const filler = cloneItems;
    const requiredCycleWidth = viewportWidth + 96;
    let cycleWidth = firstGroup.getBoundingClientRect().width;
    let guard = 0;

    // Short lists are repeated only in the visual track until one full cycle is
    // wider than the viewport. The source data and the counter remain untouched.
    while (cycleWidth < requiredCycleWidth && guard < 300) {
      firstGroup.insertAdjacentHTML('beforeend', filler);
      secondGroup.insertAdjacentHTML('beforeend', filler);
      cycleWidth = firstGroup.getBoundingClientRect().width;
      guard += 1;
    }

    // Match both cycle widths exactly, including their RTL group padding.
    const secondWidth = secondGroup.getBoundingClientRect().width;
    if (Math.abs(secondWidth - cycleWidth) > 1) {
      secondGroup.style.width = cycleWidth + 'px';
      secondGroup.style.flex = '0 0 ' + cycleWidth + 'px';
    }

    const speed = 44; // Smooth, readable movement in pixels per second.
    const duration = Math.max(22, Math.min(180, cycleWidth / speed));
    track.style.setProperty('--atrak-honors-shift', '-' + cycleWidth.toFixed(2) + 'px');
    track.style.setProperty('--atrak-honors-duration', duration.toFixed(2) + 's');

    // Start only after geometry and the exact loop distance have been measured.
    requestAnimationFrame(function () {
      marquee.classList.add('is-moving');
    });
  }

  window.renderAtrakHonors = function (containerId) {
    if (containerId === 'atrakHonorsHomeGrid') {
      const container = document.getElementById(containerId);
      if (container) renderHonorsHomeWithoutGaps(container);
      return;
    }
    if (typeof legacyRenderAtrakHonors === 'function') {
      return legacyRenderAtrakHonors.apply(this, arguments);
    }
  };
})();
