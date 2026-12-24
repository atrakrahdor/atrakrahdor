/* Homepage news rail: build DOM nodes instead of interpolating user-controlled values into inline handlers. */
(function () {
    'use strict';

    function safeText(value) {
        return String(value == null ? '' : value);
    }

    function safeImageUrl(value) {
        var raw = safeText(value).trim();
        if (!raw) return defaultImages.slide1;
        if (/^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(raw)) return raw;
        try {
            var parsed = new URL(raw, document.baseURI);
            if (parsed.protocol === 'https:' || (parsed.protocol === 'http:' && parsed.origin === location.origin)) return parsed.href;
        } catch (_) {}
        return defaultImages.slide1;
    }

    function renderAtrakHomeNewsCards() {
        var grid = document.getElementById('atrakHomeNewsTrack');
        if (!grid || typeof getAtrakNews !== 'function') return;
        var news = [];
        try { news = typeof sortAtrakNews === 'function' ? sortAtrakNews(getAtrakNews()) : getAtrakNews(); }
        catch (_) { news = []; }
        if (!Array.isArray(news)) news = [];
        if (!news.length) {
            grid.innerHTML = '<div class="atrak-home-news-empty">هنوز خبری منتشر نشده است.</div>';
            return;
        }

        grid.replaceChildren();
        news.forEach(function (item) {
            var card = document.createElement('article');
            card.className = 'atrak-home-news-card';
            card.dataset.newsId = safeText(item.id || '');
            card.setAttribute('role', 'button');
            card.tabIndex = 0;

            var image = document.createElement('img');
            image.src = safeImageUrl(item.image || defaultImages.slide1);
            image.alt = safeText(item.title || 'خبر مدرسه');
            image.loading = 'lazy';
            image.decoding = 'async';
            image.addEventListener('error', function () {
                if (image.dataset.atrakFallbackUsed === 'true') return;
                image.dataset.atrakFallbackUsed = 'true';
                image.src = defaultImages.slide1;
            });

            var body = document.createElement('div');
            body.className = 'atrak-home-news-card-body';
            var title = document.createElement('h3');
            title.textContent = safeText(item.title || 'خبر مدرسه');
            var date = document.createElement('div');
            date.className = 'atrak-home-news-date';
            var rawDate = safeText(item.date || '');
            var dateParts = rawDate.split('-');
            date.textContent = dateParts.length === 3 ? dateParts[2] + '/' + dateParts[1] + '/' + dateParts[0] : rawDate;
            var more = document.createElement('div');
            more.className = 'atrak-home-news-more';
            more.textContent = 'مشاهده خبر ←';

            body.append(title, date, more);
            card.append(image, body);
            grid.appendChild(card);
        });

        if (grid.dataset.atrakHomeNewsEventsBound !== 'true') {
            grid.addEventListener('click', function (event) {
                var card = event.target.closest('[data-news-id]');
                if (card && grid.contains(card) && typeof openAtrakNews === 'function') openAtrakNews(card.dataset.newsId);
            });
            grid.addEventListener('keydown', function (event) {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                var card = event.target.closest('[data-news-id]');
                if (!card || !grid.contains(card)) return;
                event.preventDefault();
                if (typeof openAtrakNews === 'function') openAtrakNews(card.dataset.newsId);
            });
            grid.dataset.atrakHomeNewsEventsBound = 'true';
        }
    }

    window.renderAtrakHomeNewsCards = renderAtrakHomeNewsCards;
    if (typeof window.renderAtrakNews === 'function') {
        var originalRender = window.renderAtrakNews;
        window.renderAtrakNews = function () {
            try { originalRender.apply(this, arguments); }
            catch (error) { console.warn('اخبار اصلی:', error); }
            renderAtrakHomeNewsCards();
        };
    }
    function refresh() { renderAtrakHomeNewsCards(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh);
    else refresh();
    window.setTimeout(refresh, 300);
    window.setTimeout(refresh, 1200);
})();
