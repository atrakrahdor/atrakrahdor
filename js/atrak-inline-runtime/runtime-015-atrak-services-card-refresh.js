window.__ATRAK_SINGLE_ASSETS = window.__ATRAK_SINGLE_ASSETS || {}; window.__ATRAK_SINGLE_ASSETS.serviceIcons = {"academic-path.png": "assets/images/services/academic-path.webp", "virtual-learning.png": "assets/images/services/virtual-learning.webp", "learning-supervision.png": "assets/images/services/learning-supervision.webp", "student-support.png": "assets/images/services/student-support.webp", "learning-resources.png": "assets/images/services/learning-resources.webp", "official-certificate.png": "assets/images/services/official-certificate.webp"};
/* ATRAK v1069.11 — force the real glossy 3D service artwork, independently of saved legacy SVG icons. */
(function () {
  'use strict';

  var GRID = '#homeServicesGrid';
  var services = {
    maghta: {
      accent: '#7058e8', soft: 'rgba(112,88,232,.14)', ink: '#5942cb',
      icon: 'academic-path.png',
      description: 'انتخاب مسیر تحصیلی متناسب با شرایط و هدف شما'
    },
    'virtual-edu': {
      accent: '#398fe8', soft: 'rgba(57,143,232,.14)', ink: '#236fc3',
      icon: 'virtual-learning.png',
      description: 'دسترسی آسان به کلاس و آموزش در هر زمان و مکان'
    },
    monitoring: {
      accent: '#28aaad', soft: 'rgba(40,170,173,.14)', ink: '#16898e',
      icon: 'learning-supervision.png',
      description: 'پیگیری منظم روند یادگیری و پیشرفت تحصیلی'
    },
    support: {
      accent: '#7960e8', soft: 'rgba(121,96,232,.14)', ink: '#5a42c8',
      icon: 'student-support.png',
      description: 'همراهی آموزشی و پاسخ‌گویی در مسیر تحصیل'
    },
    resources: {
      accent: '#c35bb3', soft: 'rgba(195,91,179,.14)', ink: '#a43f96',
      icon: 'learning-resources.png',
      description: 'دسترسی به کتاب‌ها و منابع کمک‌آموزشی کاربردی'
    },
    certificate: {
      accent: '#d59b37', soft: 'rgba(213,155,55,.15)', ink: '#a8781e',
      icon: 'official-certificate.png',
      description: 'پیگیری مسیر دریافت مدرک رسمی و معتبر تحصیلی'
    }
  };

  var fallbackRoutes = ['maghta', 'virtual-edu', 'monitoring', 'support', 'resources', 'certificate'];

  function routeFor(card, index) {
    var match = (card.getAttribute('onclick') || '').match(/navigateTo\(['"]([^'"]+)/);
    return match ? match[1] : fallbackRoutes[index] || 'maghta';
  }

  function createAction() {
    var action = document.createElement('span');
    action.className = 'atrak-service-action';
    action.innerHTML = 'مشاهده خدمت <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';
    return action;
  }

  function createArtFrame(data, route, titleText) {
    var frame = document.createElement('div');
    frame.className = 'atrak-service-art-frame';
    frame.setAttribute('aria-hidden', 'false');

    var image = document.createElement('img');
    image.className = 'atrak-service-art-image';
    image.id = 'atrak-service-art-' + route;
    image.src = (window.__ATRAK_SINGLE_ASSETS && window.__ATRAK_SINGLE_ASSETS.serviceIcons && window.__ATRAK_SINGLE_ASSETS.serviceIcons[data.icon]) || '';
    image.alt = '';
    image.setAttribute('aria-hidden', 'true');
    image.width = 512;
    image.height = 512;
    image.decoding = 'async';
    image.loading = 'lazy';
    image.fetchPriority = 'low';
    image.draggable = false;
    image.addEventListener('error', function () {
      if (!image.dataset.atrakOriginalFallbackTried) {
        image.dataset.atrakOriginalFallbackTried = '1';
        image.src = 'assets/images/services/' + data.icon.replace(/\.png$/i, '.webp');
        return;
      }
      frame.classList.add('atrak-service-art-missing');
      image.hidden = true;
    });
    frame.appendChild(image);

    /* Keep image replacement available to administrators, but never restore an old flat SVG over the 3D artwork. */
    var edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'atrak-service-art-edit';
    edit.textContent = 'ویرایش تصویر';
    edit.setAttribute('aria-label', 'ویرایش تصویر ' + titleText);
    edit.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      if (typeof window.triggerImageUpload === 'function') {
        window.triggerImageUpload(image.id);
      }
    });
    frame.appendChild(edit);

    return frame;
  }

  function enhanceCard(card, index) {
    if (!card || card.dataset.atrakServiceRefresh === '1') return;
    var route = routeFor(card, index);
    var data = services[route] || services.maghta;
    var oldIcon = card.querySelector(':scope > svg.topic-icon-svg');
    var title = card.querySelector(':scope > .service-card-title, :scope > h3');
    var imageFrame = card.querySelector(':scope > .img-frame-container');
    if (!title) return;

    var titleText = (title.textContent || '').trim();
    card.style.setProperty('--atrak-service-accent', data.accent);
    card.style.setProperty('--atrak-service-soft', data.soft);
    card.style.setProperty('--atrak-service-ink', data.ink);

    /* The actual PNG is a direct HTML <img>, not an SVG <image>. This bypasses legacy saved SVGs in localStorage/cloud. */
    var frame = createArtFrame(data, route, titleText);
    title.parentNode.insertBefore(frame, title);
    if (oldIcon) oldIcon.remove();

    if (imageFrame) {
      imageFrame.classList.add('atrak-service-image-hidden');
      imageFrame.hidden = true;
      imageFrame.setAttribute('aria-hidden', 'true');
    }

    var description = card.querySelector(':scope > .atrak-service-description');
    if (!description) {
      description = document.createElement('p');
      description.className = 'atrak-service-description';
      title.insertAdjacentElement('afterend', description);
    }
    description.textContent = data.description;

    if (!card.querySelector(':scope > .atrak-service-action')) {
      description.insertAdjacentElement('afterend', createAction());
    }

    card.dataset.atrakServiceRefresh = '1';
    card.setAttribute('role', 'link');
    card.setAttribute('tabindex', '0');
    if (!card.hasAttribute('aria-label')) card.setAttribute('aria-label', titleText);
  }

  function enhanceAll() {
    var grid = document.querySelector(GRID);
    if (!grid) return;
    grid.querySelectorAll(':scope > .service-card').forEach(enhanceCard);
  }

  document.addEventListener('keydown', function (event) {
    var card = event.target && event.target.closest ? event.target.closest(GRID + ' > .service-card') : null;
    if (!card || (event.key !== 'Enter' && event.key !== ' ')) return;
    if (event.target !== card) return;
    event.preventDefault();
    card.click();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhanceAll, { once: true });
  } else {
    enhanceAll();
  }

  var observer = new MutationObserver(function (mutations) {
    var needsEnhance = mutations.some(function (mutation) {
      return mutation.type === 'childList' && mutation.addedNodes.length > 0;
    });
    if (needsEnhance) enhanceAll();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
