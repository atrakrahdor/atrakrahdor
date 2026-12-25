/* js/fixes.js */
(function () {
    function refreshStudentNameEverywhere() {
        try {
            if (typeof updateStudentLoginButton === 'function') {
                updateStudentLoginButton();
            }
            // ورودی ورود دانش‌آموز عمداً از snapshot محلی پر نمی‌شود؛
            // نام نمایشی فقط برای رابط کاربری است و شناسه ورود باید دستی وارد شود.
        } catch (e) {}
    }

    function setupSequentialScroll() {
        var container = document.getElementById('mainAppContent');
        if (!container || typeof IntersectionObserver === 'undefined') return;
        var elements = container.querySelectorAll('.service-card, .glass-card, .info-card, .content-card');
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('scroll-visible');
                    entry.target.classList.add('scroll-visible-v2');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
        Array.prototype.forEach.call(elements, function (el, index) {
            if (el.dataset.atrakSequentialScroll === '1') return;
            el.dataset.atrakSequentialScroll = '1';
            el.classList.add('scroll-reveal');
            el.classList.add('scroll-reveal-v2');
            el.style.setProperty('--scroll-delay', Math.min(index * 90, 630) + 'ms');
            observer.observe(el);
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        refreshStudentNameEverywhere();
        setTimeout(refreshStudentNameEverywhere, 150);
        setTimeout(refreshStudentNameEverywhere, 600);
        setTimeout(setupSequentialScroll, 120);
    });
    window.addEventListener('pageshow', refreshStudentNameEverywhere);
    window.addEventListener('popstate', refreshStudentNameEverywhere);
    window.addEventListener('storage', refreshStudentNameEverywhere);

    // بعد از جابه‌جایی بین صفحات داخلی سایت، فقط یک بار وضعیت لازم را تازه می‌کنیم.
    ['navigateTo', 'goBack', 'goForward'].forEach(function (fnName) {
        var original = window[fnName];
        if (typeof original === 'function' && !original.__atrakV19Wrapped) {
            var wrapped = function () {
                var result = original.apply(this, arguments);
                setTimeout(refreshStudentNameEverywhere, 0);
                setTimeout(setupSequentialScroll, 40);
                return result;
            };
            wrapped.__atrakV19Wrapped = true;
            window[fnName] = wrapped;
        }
    });

})();
;
/* js/icons.js */
 document.getElementById('deleteIconButton').addEventListener('click', function() {

    if (typeof targetIconSvgElement !== 'undefined' &&
        targetIconSvgElement !== null) {

        // فقط مخفی کردن آیکون
        targetIconSvgElement.style.display = 'none';

        // ثبت اینکه این آیکون مخفی شده است
        targetIconSvgElement.setAttribute(
            'data-icon-hidden',
            'true'
        );

        // ذخیره وضعیت
        saveIconState(targetIconSvgElement);
        saveAllEdits(false);

        // بستن پنجره
        if (typeof closeModal === 'function') {
            closeModal('iconPickerModal');
        }

        targetIconSvgElement = null;

        console.log("آیکون مخفی شد و ذخیره شد.");

    } else {

        alert("لطفاً ابتدا روی یک آیکون کلیک کنید.");

    }
});
 window.addEventListener('load', function() {
       loadSavedEdits();
   });
;
/* js/navbar.js */
/* =========================================================
   کنترل منوهای هدر دوم
   باز شدن با کلیک
   بسته شدن فقط با کلیک بیرون
========================================================= */

(function () {

    function initSecondNavbarMenus() {

        const dropdowns =
            document.querySelectorAll('.second-nav-dropdown');

        if (!dropdowns.length) return;


        dropdowns.forEach(function (dropdown) {

            const button =
                dropdown.querySelector(
                    '.second-nav-dropdown-btn'
                );

            if (!button) return;


            button.addEventListener('click', function (event) {

                event.preventDefault();
                event.stopPropagation();


                const isOpen =
                    dropdown.classList.contains('menu-open');


                dropdowns.forEach(function (item) {

                    item.classList.remove('menu-open');

                });


                if (!isOpen) {

                    dropdown.classList.add('menu-open');

                }

            });

        });


        document.addEventListener('click', function (event) {

            if (
                event.target.closest(
                    '.second-nav-dropdown'
                )
            ) {
                return;
            }


            dropdowns.forEach(function (dropdown) {

                dropdown.classList.remove('menu-open');

            });

        });

    }


    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            initSecondNavbarMenus
        );

    } else {

        initSecondNavbarMenus();

    }

})();
/* =========================================================
   منوی هدر دوم اترک
========================================================= */

function toggleAtrakDropdown(id) {
    const target = document.getElementById(id);
    if (!target) return;

    const nav = document.getElementById('atrakSecondNavbar');
    const isOpen = target.classList.contains('open');
    const dropdowns = nav ? nav.querySelectorAll('.atrak-second-dropdown') : document.querySelectorAll('.atrak-second-dropdown');

    // Start from a clean state so an old expanded grade cannot leak into
    // another opening of the menu.
    dropdowns.forEach(function (item) {
        item.classList.remove('open');
        const toggle = item.querySelector('.atrak-second-dropdown-button');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
        item.querySelectorAll('.atrak-maghta-item.submenu-open').forEach(function (grade) {
            grade.classList.remove('submenu-open');
            const gradeButton = grade.querySelector('.atrak-maghta-title');
            if (gradeButton) gradeButton.setAttribute('aria-expanded', 'false');
        });
        item.querySelectorAll('.atrak-services-menu, .atrak-remote-menu, .atrak-maghta-menu').forEach(function (menu) {
            ['position', 'top', 'left', 'right', 'max-height', 'overflow-y'].forEach(function (property) {
                menu.style.removeProperty(property);
            });
        });
    });

    if (isOpen) return;

    target.classList.add('open');
    const button = target.querySelector('.atrak-second-dropdown-button');
    if (button) {
        button.setAttribute('aria-expanded', 'true');
        button.setAttribute('aria-haspopup', 'true');
    }

    const menu = target.querySelector('.atrak-services-menu, .atrak-remote-menu, .atrak-maghta-menu');
    if (!button || !menu || !window.matchMedia('(max-width: 700px)').matches) return;

    // On narrow screens / high browser zoom the menu is fixed to the viewport,
    // scrollable, and never wider than the available CSS viewport.
    requestAnimationFrame(function () {
        if (!target.classList.contains('open')) return;
        const rect = button.getBoundingClientRect();
        const viewportHeight = Math.max(document.documentElement.clientHeight, window.innerHeight || 0);
        const safeTop = Math.max(8, Math.min(rect.bottom + 6, viewportHeight - 180));
        const maxHeight = Math.max(100, viewportHeight - safeTop - 12);
        menu.style.setProperty('position', 'fixed', 'important');
        menu.style.setProperty('top', Math.round(safeTop) + 'px', 'important');
        menu.style.setProperty('left', '8px', 'important');
        menu.style.setProperty('right', 'auto', 'important');
        menu.style.setProperty('max-height', Math.round(maxHeight) + 'px', 'important');
        menu.style.setProperty('overflow-y', 'auto', 'important');
        menu.style.setProperty('z-index', '10020', 'important');
    });
}

/* =========================================================
   کلیک بیرون از منو
   فقط اینجا منو بسته می‌شود
========================================================= */

document.addEventListener('click', function (event) {
    if (event.target.closest('.atrak-second-dropdown')) return;
    document.querySelectorAll('.atrak-second-dropdown.open').forEach(function (item) {
        item.classList.remove('open');
        const toggle = item.querySelector('.atrak-second-dropdown-button');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
        item.querySelectorAll('.atrak-maghta-item.submenu-open').forEach(function (grade) {
            grade.classList.remove('submenu-open');
            const gradeButton = grade.querySelector('.atrak-maghta-title');
            if (gradeButton) gradeButton.setAttribute('aria-expanded', 'false');
        });
        item.querySelectorAll('.atrak-services-menu, .atrak-remote-menu, .atrak-maghta-menu').forEach(function (menu) {
            ['position', 'top', 'left', 'right', 'max-height', 'overflow-y'].forEach(function (property) {
                menu.style.removeProperty(property);
            });
        });
    });
});

document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('.atrak-second-dropdown.open').forEach(function (item) {
        item.classList.remove('open');
        const toggle = item.querySelector('.atrak-second-dropdown-button');
        if (toggle) {
            toggle.setAttribute('aria-expanded', 'false');
            toggle.focus();
        }
        item.querySelectorAll('.atrak-maghta-item.submenu-open').forEach(function (grade) {
            grade.classList.remove('submenu-open');
            const gradeButton = grade.querySelector('.atrak-maghta-title');
            if (gradeButton) gradeButton.setAttribute('aria-expanded', 'false');
        });
    });
});

/* =========================================================
   اسکرول نرم و مدرن سایت
   هر حرکت اسکرول ≈ نصف حالت عادی
   ========================================================= */


/* =========================================================
   بازگشت نرم به ابتدای صفحه
   ========================================================= */

function scrollToPageTop() {

    window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
    });

}


/* =========================================================
   نمایش / مخفی کردن فلش
   ========================================================= */

window.addEventListener('scroll', function () {

    const button = document.getElementById('floatingTopButton');

    if (!button) return;

    if (window.scrollY > 350) {

        button.classList.add('show');

    } else {

        button.classList.remove('show');

    }

}, {
    passive: true
});
;
/* js/main-functions-01-news-and-materials.js */
/*
 * Automatically split from js/main.js.
 * Top-level function declarations are preloaded to preserve classic-script hoisting.
 * Keep these files in the order defined by index.html.
 */

function getSavedStudentUsername() {
    try {
        return localStorage.getItem('atrak_student_last_username_v1') || '';
    } catch (e) {
        console.error("خطا در بازیابی نام کاربری از حافظه:", e);
        return '';
    }
}

function searchLmsMaterials() {

    const input =
        document.getElementById('lmsMaterialSearch');

    const results =
        document.getElementById('lmsSearchResults');

    if (!input || !results) {
        return;
    }

    const query =
        input.value.trim().toLowerCase();

    results.innerHTML = '';

    if (!query) {
        results.style.display = 'none';
        return;
    }

    /*
       فقط درس‌هایی که در همین فایل صفحه محتوایی دارند
       بررسی می‌شوند.
    */
    const lessonKeys = Object.keys(views).filter(function (key) {

        return (
            /^m1-p[789]-lesson\d+$/.test(key) ||
            /^m2-p(10|11|12)-/.test(key)
        );

    });

    const found = [];

    lessonKeys.forEach(function (lessonKey) {

        const html =
            String(views[lessonKey] || '');

        /*
           پیدا کردن عنوان درس از خود صفحه همان درس
        */
        const titleMatch =
            html.match(
                /data-editable="[^"]*-title"[^>]*>([^<]+)</
            );

        let lessonTitle =
            titleMatch
                ? titleMatch[1].trim()
                : lessonKey;

        /*
           متن قابل جستجو
        */
        const searchableText =
            (
                lessonTitle +
                ' ' +
                lessonKey +
                ' فیلم آموزشی ' +
                'مطالب آموزشی ' +
                'جزوه '
            ).toLowerCase();

        if (
            searchableText.includes(query)
        ) {

            found.push({
                key: lessonKey,
                title: lessonTitle
            });

        }

    });

    if (!found.length) {

        results.style.display = 'block';

        results.innerHTML = `
            <div style="
                padding:20px;
                text-align:center;
                color:var(--text-muted);
                background:var(--card-bg);
                border:1px solid var(--card-border);
                border-radius:14px;
            ">
                مطلبی با این عبارت پیدا نشد.
            </div>
        `;

        return;
    }

    results.style.display = 'grid';

    found.forEach(function (item) {

        const card =
            document.createElement('div');

        card.style.cssText = `
            padding:14px;
            border:1px solid var(--card-border);
            background:var(--card-bg);
            border-radius:14px;
            cursor:pointer;
            transition:all .2s ease;
            text-align:right;
        `;

        card.innerHTML = `
            <div style="
                display:flex;
                align-items:center;
                gap:10px;
            ">

                <div style="
                    width:42px;
                    height:42px;
                    min-width:42px;
                    border-radius:12px;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    background:rgba(236,72,153,.10);
                    color:var(--accent-pink);
                    font-size:22px;
                ">
                    🎬
                </div>

                <div>
                    <div style="
                        font-weight:800;
                        color:var(--text-color);
                        font-size:14px;
                        line-height:1.8;
                    ">
                        ${escapeQuestionHTML(item.title)}
                    </div>

                    <div style="
                        color:var(--text-muted);
                        font-size:12px;
                        margin-top:3px;
                    ">
                        مشاهده فیلم‌ها و مطالب آموزشی
                    </div>
                </div>

            </div>
        `;

        card.onmouseenter = function () {
            card.style.background =
                'var(--card-hover-bg)';
            card.style.transform =
                'translateY(-2px)';
        };

        card.onmouseleave = function () {
            card.style.background =
                'var(--card-bg)';
            card.style.transform =
                'translateY(0)';
        };

        card.onclick = function () {

            openLessonVideos(
                item.key,
                item.title
            );

        };

        results.appendChild(card);

    });
}

function getAtrakNews() {

    try {

        const saved =
            localStorage.getItem(
                ATRAK_NEWS_STORAGE_KEY
            );

        if (saved) {

            const parsed =
                JSON.parse(saved);

            if (Array.isArray(parsed)) {
                return parsed;
            }
        }

    } catch (error) {

        console.error(
            'خطا در خواندن اخبار:',
            error
        );

    }

    return [
        {
            id: 'news-1',
            title: 'اطلاعیه مهم مدرسه آموزش از راه دور اترک',
            date: '2026-09-14',
            image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80',
            content:
                'برای اطلاع از تازه‌ترین برنامه‌ها و اطلاعیه‌های مدرسه، خبرهای منتشرشده را در همین بخش دنبال کنید.'
        },

        {
            id: 'news-2',
            title: 'شروع برنامه‌های آموزشی جدید مدرسه',
            date: '2026-09-12',
            image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80',
            content:
                'جزئیات برنامه‌های آموزشی و فعالیت‌های مدرسه در این بخش منتشر می‌شود.'
        },

        {
            id: 'news-3',
            title: 'اطلاعیه آموزشی برای دانش‌آموزان',
            date: '2026-09-10',
            image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
            content:
                'اطلاعیه‌های مربوط به کلاس‌ها و برنامه‌های آموزشی در این بخش قرار می‌گیرند.'
        },

        {
            id: 'news-4',
            title: 'خبر جدید مدرسه اترک',
            date: '2026-09-08',
            image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80',
            content:
                'برای آگاهی از خبرها و اطلاعیه‌های تازه مدرسه اترک، این بخش را دنبال کنید.'
        }
    ];
}

async function saveAtrakNews(news) {
    try {
        if (!Array.isArray(news)) {
            console.error('داده اخبار معتبر نیست.');
            return false;
        }

        localStorage.setItem(
            ATRAK_NEWS_STORAGE_KEY,
            JSON.stringify(news)
        );

        if (typeof syncStateToCloud === 'function') {
            await syncStateToCloud();
        }

        return true;
    } catch (error) {
        console.error('خطا در ذخیره اخبار:', error);
        return false;
    }
}

function escapeAtrakNewsHTML(value) {

    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function formatAtrakNewsDate(dateValue) {

    if (!dateValue) {
        return '';
    }

    try {

        const parts =
            String(dateValue).split('-');

        if (parts.length === 3) {

            return (
                parts[2] +
                '/' +
                parts[1] +
                '/' +
                parts[0]
            );
        }

    } catch (e) {}

    return dateValue;
}

function getAtrakNewsExcerpt(item, maxLength = 156) {
    const source = String(
        item && (item.excerpt || item.summary || item.content) || ''
    ).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

    if (!source) return 'برای مشاهده جزئیات این خبر، ادامه مطلب را بخوانید.';
    if (source.length <= maxLength) return source;

    const clipped = source.slice(0, maxLength);
    const safeEnd = clipped.lastIndexOf(' ');
    return (safeEnd > maxLength * 0.65 ? clipped.slice(0, safeEnd) : clipped) + '…';
}

function bindAtrakNewsCardEvents(container) {
    if (!container || container.dataset.atrakNewsEventsBound === 'true') return;

    container.addEventListener('click', function(event) {
        const card = event.target.closest('[data-news-id]');
        if (!card || !container.contains(card)) return;
        openAtrakNews(card.dataset.newsId);
    });

    container.addEventListener('keydown', function(event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const card = event.target.closest('[data-news-id]');
        if (!card || !container.contains(card)) return;
        event.preventDefault();
        openAtrakNews(card.dataset.newsId);
    });

    container.dataset.atrakNewsEventsBound = 'true';
}

function sortAtrakNews(news) {

    return [...news].sort(
        (a, b) =>
            new Date(b.date || 0) -
            new Date(a.date || 0)
    );
}

function getAtrakNewsVisibleCount() {

    if (window.innerWidth <= 600) {
        return 1;
    }

    if (window.innerWidth <= 900) {
        return 2;
    }

    return 4;
}

function renderAtrakNews() {
    const track = document.getElementById('atrakNewsTrack');
    if (!track) return;

    // The editorial newsroom is intentionally static: no auto-advancing carousel.
    stopAtrakNewsAutoSlide();

    const news = sortAtrakNews(getAtrakNews());
    if (!news.length) {
        track.innerHTML = `
            <div class="atrak-news-empty" role="status">
                هنوز خبری منتشر نشده است.
            </div>
        `;
        return;
    }

    const featured = news[0];
    const supporting = news.slice(1, 4);
    const featuredId = escapeAtrakNewsHTML(featured.id);

    track.innerHTML = `
        <div class="atrak-news-editorial-layout">
            <article
                class="atrak-news-featured"
                data-news-id="${featuredId}"
                role="button"
                tabindex="0"
                aria-label="مشاهده خبر: ${escapeAtrakNewsHTML(featured.title)}">
                <div class="atrak-news-featured-media">
                    <img
                        class="atrak-news-featured-image"
                        src="${escapeAtrakNewsHTML(featured.image || defaultImages.slide1)}"
                        alt="${escapeAtrakNewsHTML(featured.title)}"
                        decoding="async"
                        fetchpriority="high"
                        onerror="this.onerror=null;this.src='${escapeAtrakNewsHTML(defaultImages.slide1)}'">
                    <div class="atrak-news-featured-image-shade"></div>
                    <div class="atrak-news-featured-topline">
                        <span class="atrak-news-live-mark"><i></i> تازه‌ترین خبر</span>
                        <span class="atrak-news-featured-index">01 <b>/</b> ${String(news.length).padStart(2, '0')}</span>
                    </div>
                    <span class="atrak-news-featured-image-caption">ATRAK JOURNAL</span>
                </div>
                <div class="atrak-news-featured-content">
                    <div class="atrak-news-featured-meta">
                        <time>${formatAtrakNewsDate(featured.date)}</time>
                        <span class="atrak-news-meta-separator"></span>
                        <span>اخبار مدرسه اترک</span>
                    </div>
                    <h3 class="atrak-news-featured-title">${escapeAtrakNewsHTML(featured.title)}</h3>
                    <p class="atrak-news-featured-excerpt">${escapeAtrakNewsHTML(getAtrakNewsExcerpt(featured, 190))}</p>
                    <div class="atrak-news-featured-action">
                        <span>مطالعه گزارش</span>
                        <span class="atrak-news-action-arrow" aria-hidden="true">↙</span>
                    </div>
                </div>
            </article>

            <div class="atrak-news-side-column">
                <div class="atrak-news-side-heading">
                    <span>خبرهای تازه</span>
                    <span class="atrak-news-side-rule"></span>
                    <span class="atrak-news-side-count">${String(Math.max(news.length - 1, 0)).padStart(2, '0')}</span>
                </div>
                <div class="atrak-news-side-list">
                    ${supporting.length ? supporting.map(function(item, index) {
                        return `
                            <article
                                class="atrak-news-side-item"
                                data-news-id="${escapeAtrakNewsHTML(item.id)}"
                                role="button"
                                tabindex="0"
                                aria-label="مشاهده خبر: ${escapeAtrakNewsHTML(item.title)}">
                                <span class="atrak-news-side-number">${String(index + 2).padStart(2, '0')}</span>
                                <div class="atrak-news-side-thumb-wrap">
                                    <img
                                        class="atrak-news-side-thumb"
                                        src="${escapeAtrakNewsHTML(item.image || defaultImages.slide1)}"
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                        onerror="this.onerror=null;this.src='${escapeAtrakNewsHTML(defaultImages.slide1)}'">
                                </div>
                                <div class="atrak-news-side-copy">
                                    <time>${formatAtrakNewsDate(item.date)}</time>
                                    <h3>${escapeAtrakNewsHTML(item.title)}</h3>
                                    <span class="atrak-news-side-read">مشاهده خبر <b aria-hidden="true">←</b></span>
                                </div>
                            </article>
                        `;
                    }).join('') : `
                        <div class="atrak-news-side-empty">
                            خبرهای بعدی پس از انتشار در این قسمت نمایش داده می‌شوند.
                        </div>
                    `}
                </div>
                ${news.length > 4 ? `
                    <div class="atrak-news-side-more-note">
                        ${news.length - 4} خبر دیگر در آرشیو اخبار
                    </div>
                ` : ''}
            </div>
        </div>
    `;

    bindAtrakNewsCardEvents(track);
}

function updateAtrakNewsSlider() {

    const track =
        document.getElementById(
            'atrakNewsTrack'
        );

    if (!track) {
        return;
    }

    const visible =
        getAtrakNewsVisibleCount();

    const news =
        sortAtrakNews(
            getAtrakNews()
        );

    const maxIndex =
        Math.max(
            0,
            news.length - visible
        );

    if (
        atrakNewsCurrentIndex >
        maxIndex
    ) {

        atrakNewsCurrentIndex =
            maxIndex;
    }

    /*
     * جهت حرکت RTL است.
     * با هر مرحله، کارت‌ها یکی‌یکی جابه‌جا می‌شوند.
     */

    const cards =
        track.querySelectorAll(
            '.atrak-news-card'
        );

    if (!cards.length) {
        return;
    }

    const firstCard =
        cards[0];

    const cardWidth =
        firstCard.getBoundingClientRect().width;

    const gap = 18;

    const move =
        (cardWidth + gap) *
        atrakNewsCurrentIndex;

    track.style.transform =
        `translateX(${move}px)`;
}

function atrakNewsNext() {

    const news =
        sortAtrakNews(
            getAtrakNews()
        );

    const visible =
        getAtrakNewsVisibleCount();

    const maxIndex =
        Math.max(
            0,
            news.length - visible
        );

    if (!news.length) {
        return;
    }

    if (
        atrakNewsCurrentIndex <
        maxIndex
    ) {

        atrakNewsCurrentIndex++;

    } else {

        atrakNewsCurrentIndex = 0;
    }

    updateAtrakNewsSlider();
}

function atrakNewsPrev() {

    const news =
        sortAtrakNews(
            getAtrakNews()
        );

    const visible =
        getAtrakNewsVisibleCount();

    const maxIndex =
        Math.max(
            0,
            news.length - visible
        );

    if (!news.length) {
        return;
    }

    if (
        atrakNewsCurrentIndex > 0
    ) {

        atrakNewsCurrentIndex--;

    } else {

        atrakNewsCurrentIndex =
            maxIndex;
    }

    updateAtrakNewsSlider();
}

function startAtrakNewsAutoSlide() {

    stopAtrakNewsAutoSlide();

    atrakNewsTimer =
        setInterval(
            () => {

                const section =
                    document.getElementById(
                        'atrakNewsSection'
                    );

                if (!section) {
                    return;
                }

                if (
                    section.matches(':hover')
                ) {
                    return;
                }

                atrakNewsNext();

            },
            4000
        );
}

function stopAtrakNewsAutoSlide() {

    if (atrakNewsTimer) {

        clearInterval(
            atrakNewsTimer
        );

        atrakNewsTimer = null;
    }
}

function initAtrakNewsTouch() {

    const slider =
        document.getElementById(
            'atrakNewsSlider'
        );

    if (!slider) {
        return;
    }

    slider.addEventListener(
        'touchstart',
        function(event) {

            atrakNewsTouchStartX =
                event.changedTouches[0].screenX;

        },
        { passive: true }
    );


    slider.addEventListener(
        'touchend',
        function(event) {

            const endX =
                event.changedTouches[0].screenX;

            const difference =
                endX -
                atrakNewsTouchStartX;

            if (
                Math.abs(difference) <
                40
            ) {
                return;
            }

            if (difference > 0) {

                atrakNewsPrev();

            } else {

                atrakNewsNext();
            }

        },
        { passive: true }
    );
}

function openAtrakNews(newsId) {

    const news =
        getAtrakNews().find(
            item =>
                item.id === newsId
        );

    if (!news) {
        return;
    }

    atrakSelectedNewsId = newsId;

    state.currentView = 'news-detail';

    renderCurrentView();

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function closeAtrakNewsModal() {

    const modal =
        document.getElementById(
            'atrakNewsModalOverlay'
        );

    if (modal) {
        modal.style.display =
            'none';
    }
}

function renderAtrakNewsArchive() {
    const container = document.getElementById('atrakNewsArchiveContainer');
    if (!container) return;

    const news = sortAtrakNews(getAtrakNews());
    if (!news.length) {
        container.innerHTML = '<div class="atrak-news-empty" role="status">هنوز هیچ خبری در آرشیو قرار نگرفته است.</div>';
        return;
    }

    container.innerHTML = news.map((item, index) => {
        const isLead = index === 0;
        return `
            <article
                class="atrak-news-archive-card ${isLead ? 'is-lead' : ''}"
                data-news-id="${escapeAtrakNewsHTML(item.id)}"
                role="button"
                tabindex="0"
                aria-label="مشاهده خبر: ${escapeAtrakNewsHTML(item.title)}">
                <div class="atrak-news-archive-media">
                    <img
                        src="${escapeAtrakNewsHTML(item.image || defaultImages.slide1)}"
                        alt="${escapeAtrakNewsHTML(item.title)}"
                        loading="lazy"
                        decoding="async"
                        onerror="this.onerror=null;this.src='${escapeAtrakNewsHTML(defaultImages.slide1)}'">
                    ${isLead ? '<span class="atrak-news-archive-lead-mark">تازه‌ترین خبر</span>' : ''}
                </div>
                <div class="atrak-news-archive-content">
                    <time class="atrak-news-date">${formatAtrakNewsDate(item.date)}</time>
                    <h3>${escapeAtrakNewsHTML(item.title)}</h3>
                    <p>${escapeAtrakNewsHTML(getAtrakNewsExcerpt(item, isLead ? 190 : 118))}</p>
                    <span class="atrak-news-archive-read">مطالعه خبر <b aria-hidden="true">↙</b></span>
                </div>
            </article>
        `;
    }).join('');

    bindAtrakNewsCardEvents(container);
}

function renderAtrakNewsDetail() {
    const container = document.getElementById('atrakNewsDetailContainer');
    if (!container) return;

    const news = getAtrakNews().find(item => item.id === atrakSelectedNewsId);
    if (!news) {
        container.innerHTML = '<div class="atrak-news-empty">خبر موردنظر پیدا نشد.</div>';
        return;
    }

    container.innerHTML = `
        <article class="atrak-news-article">
            <div class="atrak-news-detail-image-wrap">
                <img
                    class="atrak-news-detail-image"
                    src="${escapeAtrakNewsHTML(news.image || defaultImages.slide1)}"
                    alt="${escapeAtrakNewsHTML(news.title)}"
                    decoding="async"
                    fetchpriority="high"
                    onerror="this.onerror=null;this.src='${escapeAtrakNewsHTML(defaultImages.slide1)}'">
                <span class="atrak-news-detail-image-label">ATRAK JOURNAL</span>
            </div>
            <div class="atrak-news-detail-body">
                <div class="atrak-news-detail-kicker">
                    <span>اخبار مدرسه اترک</span>
                    <i></i>
                    <time>${formatAtrakNewsDate(news.date)}</time>
                </div>
                <h1 class="atrak-news-detail-title">${escapeAtrakNewsHTML(news.title)}</h1>
                <div class="atrak-news-detail-divider"><span></span></div>
                <div class="atrak-news-detail-text">${escapeAtrakNewsHTML(news.content)}</div>
                ${state.isAdmin ? `
                    <div class="atrak-news-detail-admin">
                        <button type="button" class="btn-primary" onclick="openAtrakNewsAdmin('${escapeAtrakNewsHTML(news.id)}')">✏️ ویرایش این خبر</button>
                    </div>
                ` : ''}
            </div>
        </article>
    `;
}

function openAtrakNewsAdmin(editId = '') {

    if (
        typeof state !== 'undefined' &&
        (!state || state.isAdmin !== true)
    ) {

        alert(
            'ابتدا وارد حالت مدیریت شوید.'
        );

        return;
    }


    let modal =
        document.getElementById(
            'atrakNewsAdminModal'
        );


    if (!modal) {

        modal =
            document.createElement('div');

        modal.id =
            'atrakNewsAdminModal';

        modal.className =
            'atrak-news-modal-overlay';

        document.body.appendChild(
            modal
        );
    }


    const news =
        sortAtrakNews(
            getAtrakNews()
        );

    const editing =
        news.find(
            item =>
                item.id === editId
        );


    modal.innerHTML = `

        <div
            class="atrak-news-modal"
            style="width:min(850px,96vw);">

            <button
                type="button"
                class="atrak-news-modal-close"
                onclick="closeAtrakNewsAdmin()">
                ×
            </button>

            <h2>
                مدیریت اخبار مدرسه
            </h2>

            <p style="
                color:var(--text-muted);
                font-size:13px;
                margin-bottom:12px;
            ">
                از این بخش می‌توانید خبر جدید اضافه کنید
                یا خبرهای قبلی را ویرایش و حذف کنید.
            </p>


            <div class="atrak-news-form">

                <input
                    type="hidden"
                    id="atrakNewsEditId"
                    value="${editing ? escapeAtrakNewsHTML(editing.id) : ''}">


                <label>
                    تیتر خبر

                    <input
                        type="text"
                        id="atrakNewsTitleInput"
                        value="${editing ? escapeAtrakNewsHTML(editing.title) : ''}"
                        placeholder="مثلاً: اطلاعیه شروع ثبت‌نام">
                </label>


                <label>
                    تاریخ انتشار

                    <input
                        type="text"
                        id="atrakNewsDateInput"
                        value="${editing ? escapeAtrakNewsHTML(editing.date) : new Date().toISOString().slice(0,10)}">
                </label>


                <label>
    تصویر کادر خبر

    <input
        type="text"
        id="atrakNewsImageInput"
        value="${editing ? escapeAtrakNewsHTML(editing.image) : ''}"
        placeholder="آدرس تصویر یا تصویر انتخاب‌شده">

    <div
        style="
            display:flex;
            gap:8px;
            align-items:center;
            flex-wrap:wrap;
            margin-top:8px;
        ">

        <button
            type="button"
            class="btn-primary"
            style="
                background:var(--primary-purple);
                padding:8px 14px;
            "
            onclick="document.getElementById('atrakNewsLocalImageInput').click()">

            🖼️ انتخاب تصویر از دستگاه

        </button>

        <input
            type="file"
            id="atrakNewsLocalImageInput"
            accept="image/*"
            style="display:none"
            onchange="handleAtrakNewsLocalImage(this)">

    </div>

    <div
        id="atrakNewsImagePreview"
        style="
            margin-top:10px;
            display:${editing && editing.image ? 'block' : 'none'};
        ">

        ${
            editing && editing.image
            ?
            `
            <img
                alt="تصویر خبر"
                src="${escapeAtrakNewsHTML(editing.image)}"
                style="
                    width:180px;
                    height:110px;
                    object-fit:cover;
                    border-radius:12px;
                    border:1px solid var(--card-border);
                    display:block;
                "
                onerror="this.parentElement.style.display='none'" decoding="async" loading="lazy">
            `
            :
            ''
        }

    </div>

</label>

                <label>
                    متن کامل خبر

                    <textarea
                        id="atrakNewsContentInput"
                        placeholder="متن کامل خبر را بنویسید...">${editing ? escapeAtrakNewsHTML(editing.content) : ''}</textarea>
                </label>


                <div class="atrak-news-form-actions">

                    <button
                        type="button"
                        class="btn-primary"
                        onclick="saveAtrakNewsFromAdmin()">
                        💾 ذخیره خبر
                    </button>

                   <button
    type="button"
    class="btn-primary"
    style="
        background:#ec4899;
        box-shadow:0 6px 18px rgba(236,72,153,.20);
    "
    onclick="clearAtrakNewsForm()">

    ＋ افزودن کادر

</button>

                </div>

            </div>


            <hr style="
                margin:22px 0;
                border:none;
                border-top:1px solid var(--card-border);
            ">


            <h3
                style="
                    color:var(--primary-purple);
                    margin-bottom:10px;
                ">
                خبرهای ثبت‌شده
            </h3>


            <div
                class="atrak-news-admin-list"
                id="atrakNewsAdminList">

            </div>

        </div>
    `;


    renderAtrakNewsAdminList();

    modal.style.display =
        'flex';
}

function renderAtrakNewsAdminList() {

    const container =
        document.getElementById(
            'atrakNewsAdminList'
        );

    if (!container) {
        return;
    }

    const news =
        sortAtrakNews(
            getAtrakNews()
        );


    if (!news.length) {

        container.innerHTML = `
            <div class="atrak-news-empty">
                هنوز خبری ثبت نشده است.
            </div>
        `;

        return;
    }


    container.innerHTML =
        news.map(item => {

            return `

                <div class="atrak-news-admin-item">

                    <img
                        src="${escapeAtrakNewsHTML(item.image)}"
                        alt="" decoding="async" loading="lazy">

                    <div class="atrak-news-admin-item-info">

                        <div
                            class="atrak-news-admin-item-title">
                            ${escapeAtrakNewsHTML(item.title)}
                        </div>

                        <div
                            class="atrak-news-admin-item-date">
                            ${formatAtrakNewsDate(item.date)}
                        </div>

                    </div>


                    <button
                        type="button"
                        class="atrak-news-admin-edit"
                        onclick="openAtrakNewsAdmin('${item.id}')">
                        ویرایش
                    </button>


                    <button
                        type="button"
                        class="atrak-news-admin-delete"
                        onclick="deleteAtrakNews('${item.id}')">
                        حذف
                    </button>

                </div>

            `;

        }).join('');
}

async function saveAtrakNewsFromAdmin() {

    const title =
        document.getElementById(
            'atrakNewsTitleInput'
        )?.value.trim();

    const date =
        document.getElementById(
            'atrakNewsDateInput'
        )?.value;

    const image =
        document.getElementById(
            'atrakNewsImageInput'
        )?.value.trim();

    const content =
        document.getElementById(
            'atrakNewsContentInput'
        )?.value.trim();

    const editId =
        document.getElementById(
            'atrakNewsEditId'
        )?.value.trim();


    if (!title) {

        alert(
            'لطفاً تیتر خبر را وارد کنید.'
        );

        return;
    }


    if (!date) {

        alert(
            'لطفاً تاریخ خبر را انتخاب کنید.'
        );

        return;
    }


    if (!content) {

        alert(
            'لطفاً متن کامل خبر را وارد کنید.'
        );

        return;
    }


    const news =
        getAtrakNews();


    if (editId) {

        const index =
            news.findIndex(
                item =>
                    item.id === editId
            );

        if (index === -1) {
            alert('خبر موردنظر برای ویرایش پیدا نشد. فهرست خبرها را تازه‌سازی کنید.');
            return;
        }

        news[index] = {
            ...news[index],
            title,
            date,
            image: image || defaultImages.slide1,
            content
        };

    } else {

        news.push({

            id:
                'news-' +
                Date.now() +
                '-' +
                Math.random()
                    .toString(36)
                    .slice(2),

            title,

            date,

            image:
                image ||
                defaultImages.slide1,

            content

        });
    }


let saved = false;
    try {
        saved = await saveAtrakNews(news);
    } catch (error) {
        console.error('ذخیره خبر ناموفق بود:', error);
        alert('خبر در سرور ذخیره نشد. لطفاً اتصال و دسترسی مدیریت را بررسی کنید.\n' +
            (error && error.message ? error.message : 'خطای نامشخص'));
        return;
    }

    if (!saved) {
        alert('خبر در سرور ذخیره نشد؛ هیچ پیام موفقیتی نمایش داده نمی‌شود.');
        return;
    }

    renderAtrakNews();

    renderAtrakNewsArchive();

    renderAtrakNewsAdminList();

    clearAtrakNewsForm();

    alert(
        'خبر با موفقیت ذخیره شد.'
    );
}

function clearAtrakNewsForm() {

    const id =
        document.getElementById(
            'atrakNewsEditId'
        );

    const title =
        document.getElementById(
            'atrakNewsTitleInput'
        );

    const date =
        document.getElementById(
            'atrakNewsDateInput'
        );

    const image =
        document.getElementById(
            'atrakNewsImageInput'
        );

    const content =
        document.getElementById(
            'atrakNewsContentInput'
        );


    if (id) {
        id.value = '';
    }

    if (title) {
        title.value = '';
    }

    if (date) {
        date.value =
            new Date()
                .toISOString()
                .slice(0,10);
    }

    if (image) {
        image.value = '';
    }

    if (content) {
        content.value = '';
    }
}

function handleAtrakNewsLocalImage(input) {

    if (!input || !input.files || !input.files[0]) {
        return;
    }

    const file = input.files[0];

    if (!file.type.startsWith('image/')) {

        alert(
            'لطفاً یک فایل تصویری انتخاب کنید.'
        );

        input.value = '';

        return;
    }

    const reader =
        new FileReader();

    reader.onload = function(event) {

        const imageInput =
            document.getElementById(
                'atrakNewsImageInput'
            );

        const preview =
            document.getElementById(
                'atrakNewsImagePreview'
            );

        const imageData =
            event.target.result;

        if (imageInput) {
            imageInput.value =
                imageData;
        }

        if (preview) {

            preview.style.display =
                'block';

            preview.innerHTML = `

                <img
                    alt="تصویر"
                    src="${escapeAtrakNewsHTML(imageData)}"
                    style="
                        width:180px;
                        height:110px;
                        object-fit:cover;
                        border-radius:12px;
                        border:1px solid var(--card-border);
                        display:block;
                    "
                 decoding="async" loading="lazy">

            `;
        }
    };

    reader.readAsDataURL(file);
}

async function deleteAtrakNews(newsId) {

    const news =
        getAtrakNews();


    const target =
        news.find(
            item =>
                item.id === newsId
        );


    if (!target) {
        return;
    }


    const confirmed =
        confirm(
            'آیا از حذف این خبر مطمئن هستید؟'
        );


    if (!confirmed) {
        return;
    }


    const filtered =
        news.filter(
            item =>
                item.id !== newsId
        );


    try {
        const saved = await saveAtrakNews(filtered);
        if (!saved) throw new Error('ذخیرهٔ فهرست حذف‌شده‌ها تأیید نشد.');
    } catch (error) {
        console.error('حذف خبر ذخیره نشد:', error);
        alert('حذف خبر در سرور ثبت نشد.\n' + (error && error.message ? error.message : 'خطای نامشخص'));
        return;
    }

    renderAtrakNews();

    renderAtrakNewsArchive();

    renderAtrakNewsAdminList();
}

function closeAtrakNewsAdmin() {

    const modal =
        document.getElementById(
            'atrakNewsAdminModal'
        );

    if (modal) {

        modal.style.display =
            'none';
    }
}

function updateAtrakNewsAdminButton() {
    const button = document.getElementById('atrakNewsAdminButton');
    if (!button) return;

    // وضعیت نمایش فقط از فلگ احراز‌شده مدیریت خوانده می‌شود.
    const isAdmin = (
        typeof state !== 'undefined' &&
        state &&
        state.isAdmin === true
    );

    button.dataset.adminVisible = isAdmin ? 'true' : 'false';
    button.setAttribute('aria-hidden', isAdmin ? 'false' : 'true');
    button.tabIndex = isAdmin ? 0 : -1;
}

function initAtrakNews() {

    renderAtrakNews();

    initAtrakNewsTouch();

    updateAtrakNewsAdminButton();
}

;
/* js/main-functions-02-site-search.js */
/*
 * Automatically split from js/main.js.
 * Top-level function declarations are preloaded to preserve classic-script hoisting.
 * Keep these files in the order defined by index.html.
 */

function normalizeSearchText(text) {

    return String(text || '')
        .toLowerCase()
        .replace(/ي/g, 'ی')
        .replace(/ى/g, 'ی')
        .replace(/ك/g, 'ک')
        .replace(/ۀ/g, 'ه')
        .replace(/ة/g, 'ه')
        .replace(/\u200c/g, ' ')
        .replace(/[ًٌٍَُِّْـ]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

}

function buildSiteSearchIndex() {

    siteSearchIndex = [];

    /* فقط صفحات عمومی مشخص‌شده */
    Object.keys(publicSearchPages).forEach(function(viewKey) {

        /* اطمینان دوباره از عدم ورود سامانه */
        if (blockedSearchPages.includes(viewKey)) {
            return;
        }

        siteSearchIndex.push({

            key: viewKey,

            title: publicSearchPages[viewKey]

        });

    });

}

function toggleSiteSearch() {

    const box =
        document.getElementById('siteSearchBox');

    const input =
        document.getElementById('siteSearchInput');

    if (!box || !input) return;


    const isOpen =
        box.classList.contains('search-open');


    if (!isOpen) {

        box.classList.add('search-open');

        setTimeout(function() {

            input.focus();

        }, 80);

        return;

    }


    if (input.value.trim()) {

        performSiteSearch(input.value);

    } else {

        closeSiteSearch();

    }

}

function closeSiteSearch() {

    const box =
        document.getElementById('siteSearchBox');

    const input =
        document.getElementById('siteSearchInput');

    const results =
        document.getElementById('siteSearchResults');


    if (box) {

        box.classList.remove('search-open');

    }


    if (input) {

        input.value = '';

    }


    if (results) {

        results.innerHTML = '';

        results.style.display = 'none';

    }

}

function performSiteSearch(query) {

    const results =
        document.getElementById('siteSearchResults');

    if (!results) return;


    query = String(query || '').trim();


    if (!query) {

        results.innerHTML = '';

        results.style.display = 'none';

        return;

    }


    /* اگر ایندکس خالی است دوباره بساز */

    if (!siteSearchIndex.length) {

        buildSiteSearchIndex();

    }


    const search =
        normalizeSearchText(query);


    const words =
        search
            .split(' ')
            .filter(function(word) {

                return word.length > 0;

            });


    const matches = siteSearchIndex
        .filter(function(page) {

            /* اطمینان نهایی:
               هیچ صفحه سامانه‌ای اجازه ورود ندارد */

            if (
                blockedSearchPages.includes(page.key)
            ) {

                return false;

            }


            const title =
                normalizeSearchText(page.title);


            /*
               فقط عنوان بررسی می‌شود.
               متن صفحه اصلاً بررسی نمی‌شود.
            */

            if (title.includes(search)) {

                return true;

            }


            /* جستجوی کلمات داخل عنوان */

            return words.some(function(word) {

                return title.includes(word);

            });

        })
        .slice(0, 10);


    results.innerHTML = '';


    /* ---------- بدون نتیجه ---------- */

    if (!matches.length) {

        results.innerHTML = `
            <div class="site-search-empty">
                نتیجه‌ای یافت نشد
            </div>
        `;

        results.style.display = 'block';

        return;

    }


    /* ---------- نمایش عمودی و مینیمال ---------- */

    matches.forEach(function(page) {

        const item =
            document.createElement('button');


        item.type = 'button';

        item.className =
            'site-search-result-item';


        item.innerHTML = `
            <span class="site-search-result-title">
                ${escapeSearchHtml(page.title)}
            </span>
        `;


        item.onclick = function() {

            closeSiteSearch();

            navigateTo(page.key);

        };


        results.appendChild(item);

    });


    results.style.display = 'block';

}

function escapeSearchHtml(text) {

    return String(text || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

}

function getAtrakDynamicElements(){
    try {
        const data = JSON.parse(localStorage.getItem(ATRAK_DYNAMIC_STORAGE_KEY) || '[]');
        return Array.isArray(data) ? data : [];
    } catch(e) { return []; }
}

;
/* js/main-functions-03-dynamic-elements.js */
/*
 * Automatically split from js/main.js.
 * Top-level function declarations are preloaded to preserve classic-script hoisting.
 * Keep these files in the order defined by index.html.
 */

function saveAtrakDynamicElements(items, sync=true){
    const safe = Array.isArray(items) ? items : [];
    localStorage.setItem(ATRAK_DYNAMIC_STORAGE_KEY, JSON.stringify(safe));
    if(sync && typeof syncStateToCloud === 'function') syncStateToCloud();
}

function getAtrakDynamicView(){
    return (typeof state !== 'undefined' && state.currentView) ? state.currentView : 'home';
}

function createAtrakDynamicId(){
    return 'dyn-' + Date.now() + '-' + Math.random().toString(36).slice(2,9);
}

function escDyn(v){
    return String(v ?? '')
        .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
        .replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}

function dynIsAutoColor(v, legacyDefault){
    const x = String(v || '').trim().toLowerCase();
    return !x || x === legacyDefault;
}

function safeDynColor(v, fallback=''){
    const x=String(v||'').trim();
    return /^#[0-9a-fA-F]{6}$/.test(x) || /^#[0-9a-fA-F]{3}$/.test(x) ? x : fallback;
}

function clampDyn(v,min,max){
    const n=Number(v);
    return Number.isFinite(n) ? Math.max(min,Math.min(max,n)) : min;
}

function normalizeDynamicItem(item){
    const x={...item};
    x.x=Math.max(0,Number(x.x)||0); x.y=Math.max(0,Number(x.y)||0);
    x.w=Math.max(70,Number(x.w)||240); x.h=Math.max(45,Number(x.h)||120);
    x.opacity=clampDyn(x.opacity==null?1:x.opacity,0.05,1);
    return x;
}

function openDynamicElementMenu(){
    if(!state.isAdmin) return;
    let menu=document.getElementById('atrakDynamicElementMenu');
    if(!menu){
        menu=document.createElement('div'); menu.id='atrakDynamicElementMenu';
        menu.className='atrak-dynamic-menu'; document.body.appendChild(menu);
    }
    menu.innerHTML=`
      <div class="atrak-dynamic-menu-card">
        <button type="button" onclick="closeDynamicElementMenu()" style="float:left;border:0;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:20px;">×</button>
        <h2 style="margin:0;color:var(--primary-purple);">افزودن عنصر به صفحه</h2>
        <p style="color:var(--text-muted);font-size:13px;margin:7px 0 0;">هر عنصر بعد از افزودن قابل جابه‌جایی، تغییر اندازه و ویرایش است.</p>
        <div class="atrak-dynamic-menu-grid">
          <button class="atrak-dynamic-menu-btn" onclick="startDynamicCreate('box')" type="button">▣<br>کادر</button>
          <button class="atrak-dynamic-menu-btn" onclick="startDynamicCreate('image')" type="button">▧<br>تصویر</button>
          <button class="atrak-dynamic-menu-btn" onclick="startDynamicCreate('table')" type="button">▤<br>جدول</button>
          <button class="atrak-dynamic-menu-btn" onclick="startDynamicCreate('icon')" type="button">✦<br>آیکون</button>
          <button class="atrak-dynamic-menu-btn" onclick="startDynamicCreate('text')" type="button">T<br>متن</button>
        </div>
      </div>`;
    menu.style.display='flex';
}

function closeDynamicElementMenu(){const m=document.getElementById('atrakDynamicElementMenu');if(m)m.style.display='none';}

function startDynamicCreate(type){
    closeDynamicElementMenu();
    if(type==='box'||type==='text') return openDynamicForm(type);
    if(type==='image') return openDynamicImageForm();
    if(type==='table') return openDynamicTableForm();
    if(type==='icon') return openDynamicIconPicker();
}

function ensureDynamicLayer(){
    const host=document.getElementById('mainAppContent'); if(!host)return null;
    host.classList.add('atrak-dynamic-host');
    let layer=host.querySelector(':scope > .atrak-dynamic-layer');
    if(!layer){layer=document.createElement('div');layer.className='atrak-dynamic-layer';host.appendChild(layer);}
    return layer;
}

function dynamicDefaultPosition(){
    const host=document.getElementById('mainAppContent');
    const n=getAtrakDynamicElements().filter(x=>x.view===getAtrakDynamicView()).length;
    const hostW=host?.clientWidth||900;
    const w=Math.min(360,Math.max(240,hostW-40));
    const col=Math.min(2,Math.floor(hostW/390));
    return {x:20+(n%Math.max(1,col))*Math.min(380,w+20),y:35+Math.floor(n/Math.max(1,col))*185,w,h:150};
}

function addDynamicElement(item){
    const all=getAtrakDynamicElements(); all.push(normalizeDynamicItem(item));
    saveAtrakDynamicElements(all); renderAtrakDynamicElements();
}

function updateDynamicElement(id,patch,sync=true){
    const all=getAtrakDynamicElements(); const i=all.findIndex(x=>x.id===id); if(i<0)return;
    all[i]=normalizeDynamicItem({...all[i],...patch}); saveAtrakDynamicElements(all,sync); renderAtrakDynamicElements();
}

function removeDynamicElement(id){
    if(!confirm('این عنصر حذف شود؟'))return;
    saveAtrakDynamicElements(getAtrakDynamicElements().filter(x=>x.id!==id));
    atrakDynamicSelectedId=null; renderAtrakDynamicElements();
}

function editDynamicElement(id){
    const item=getAtrakDynamicElements().find(x=>x.id===id); if(!item)return;
    if(item.type==='box'||item.type==='text')return openDynamicForm(item.type,item);
    if(item.type==='image')return openDynamicImageForm(item);
    if(item.type==='table')return openDynamicTableForm(item);
    if(item.type==='icon')return openDynamicIconPicker(item);
}

function openDynamicForm(type,item=null){
    let m=document.getElementById('atrakDynamicFormModal');
    if(!m){m=document.createElement('div');m.id='atrakDynamicFormModal';m.className='atrak-dynamic-menu';document.body.appendChild(m);}
    const title=item?'ویرایش '+(type==='box'?'کادر':'متن'):'افزودن '+(type==='box'?'کادر':'متن');
    m.innerHTML=`<div class="atrak-dynamic-menu-card">
      <button type="button" onclick="closeDynamicFormModal()" style="float:left;border:0;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:20px;">×</button>
      <h2 style="margin:0;color:var(--primary-purple);">${title}</h2>
      <div class="atrak-dynamic-form">
        <label>متن
          <textarea id="dynFormText" placeholder="متن مورد نظر...">${escDyn(item?.text||'')}</textarea>
        </label>
        ${type==='box'?`<label>لینک هنگام کلیک (اختیاری)
          <input aria-label="آدرس لینک عنصر" id="dynFormHref" value="${escDyn(item?.href||'')}" placeholder="آدرس، view:home یا news:شناسه خبر">
        </label>`:''}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <label>رنگ متن<input type="color" aria-label="رنگ متن عنصر" id="dynTextColor" value="${safeDynColor(item?.color,'#4a154b')}"></label>
          ${type==='box'?`<label>رنگ پس‌زمینه<input type="color" aria-label="رنگ پس‌زمینه عنصر" id="dynBgColor" value="${safeDynColor(item?.bg,'#ffffff')}"></label>`:''}
        </div>
                <label style="display:flex;align-items:center;gap:8px;">
          <input type="checkbox" id="dynTextColorAuto" style="width:auto;margin:0;" ${dynIsAutoColor(item?.color,'#4a154b')?'checked':''}>
          رنگ متن خودکار (با تغییر تم، تغییر کند)
        </label>
        ${type==='box'?`<label style="display:flex;align-items:center;gap:8px;">
          <input type="checkbox" id="dynBgColorAuto" style="width:auto;margin:0;" ${dynIsAutoColor(item?.bg,'#ffffff')?'checked':''}>
          پس‌زمینه خودکار (با تغییر تم، تغییر کند)
        </label>`:''}
        <label>شفافیت <input type="range" aria-label="شفافیت عنصر" id="dynOpacity" min="0.05" max="1" step="0.05" value="${item?.opacity??1}"></label>
        <div class="atrak-dynamic-actions">
          <button style="background:#7c3aed;color:#fff;" onclick="saveDynamicForm('${type}','${item?.id||''}')" type="button">ذخیره</button>
          <button style="background:var(--card-hover-bg);color:var(--text-color);" onclick="closeDynamicFormModal()" type="button">انصراف</button>
        </div>
      </div></div>`;
    m.style.display='flex';
}

function closeDynamicFormModal(){const m=document.getElementById('atrakDynamicFormModal');if(m)m.style.display='none';}

function saveDynamicForm(type,id){
    const text=document.getElementById('dynFormText')?.value||'';
    if(!text.trim()){alert('لطفاً متن را وارد کنید.');return;}
     const textAuto=document.getElementById('dynTextColorAuto')?.checked;
    const patch={text,color:textAuto?'':(document.getElementById('dynTextColor')?.value||''),opacity:Number(document.getElementById('dynOpacity')?.value||1)};
    if(type==='box'){
        const bgAuto=document.getElementById('dynBgColorAuto')?.checked;
        patch.href=document.getElementById('dynFormHref')?.value.trim()||'';
        patch.bg=bgAuto?'':(document.getElementById('dynBgColor')?.value||'');
    }
    if(id)updateDynamicElement(id,patch); else {const p=dynamicDefaultPosition();addDynamicElement({id:createAtrakDynamicId(),view:getAtrakDynamicView(),type,...p,...patch});}
    closeDynamicFormModal();
}

function openDynamicImageForm(item=null){
    let m=document.getElementById('atrakDynamicImageModal');
    if(!m){m=document.createElement('div');m.id='atrakDynamicImageModal';m.className='atrak-dynamic-menu';document.body.appendChild(m);}
    m.innerHTML=`<div class="atrak-dynamic-menu-card">
      <button type="button" onclick="closeDynamicImageModal()" style="float:left;border:0;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:20px;">×</button>
      <h2 style="margin:0;color:var(--primary-purple);">${item?'ویرایش تصویر':'افزودن تصویر'}</h2>
      <div class="atrak-dynamic-form">
        <label>انتخاب تصویر از دستگاه <input type="file" aria-label="انتخاب تصویر عنصر" id="dynImageFile" accept="image/*"></label>
        <label>یا آدرس تصویر <input aria-label="آدرس تصویر عنصر" id="dynImageUrl" value="${escDyn(item?.image||'')}" placeholder="https://..."></label>
        <label>لینک هنگام کلیک (اختیاری) <input aria-label="لینک تصویر عنصر" id="dynImageHref" value="${escDyn(item?.href||'')}" placeholder="آدرس یا view:home"></label>
        <label>شفافیت <input aria-label="شفافیت تصویر عنصر" type="range" id="dynImageOpacity" min="0.05" max="1" step="0.05" value="${item?.opacity??1}"></label>
        <div class="atrak-dynamic-actions"><button style="background:#7c3aed;color:#fff;" onclick="saveDynamicImage('${item?.id||''}')" type="button">ذخیره تصویر</button><button style="background:var(--card-hover-bg);color:var(--text-color);" onclick="closeDynamicImageModal()" type="button">انصراف</button></div>
      </div></div>`;
    m.style.display='flex';
}

function closeDynamicImageModal(){const m=document.getElementById('atrakDynamicImageModal');if(m)m.style.display='none';}

function compressDynamicImage(file,cb){
    const r=new FileReader();
    r.onload=e=>{const img=new Image();img.onload=()=>{const max=1600,scale=Math.min(1,max/img.width);const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.88));};img.src=e.target.result;};
    r.onerror=()=>cb(''); r.readAsDataURL(file);
}

function saveDynamicImage(id){
    const file=document.getElementById('dynImageFile')?.files?.[0];
    const url=document.getElementById('dynImageUrl')?.value.trim()||'';
    const href=document.getElementById('dynImageHref')?.value.trim()||'';
    const opacity=Number(document.getElementById('dynImageOpacity')?.value||1);
    const finish=image=>{
        if(!image){alert('لطفاً تصویر را انتخاب کنید یا آدرس تصویر بدهید.');return;}
        if(id)updateDynamicElement(id,{image,href,opacity});
        else {const p=dynamicDefaultPosition();addDynamicElement({id:createAtrakDynamicId(),view:getAtrakDynamicView(),type:'image',image,href,...p,w:Math.min(380,p.w),h:230,opacity});}
        closeDynamicImageModal();
    };
    if(file)compressDynamicImage(file,finish);else finish(url);
}

function openDynamicTableForm(item=null){
    let m=document.getElementById('atrakDynamicTableModal');
    if(!m){m=document.createElement('div');m.id='atrakDynamicTableModal';m.className='atrak-dynamic-menu';document.body.appendChild(m);}
    m._editingItem=item||null;
    const rows=item?.rows||3,cols=item?.cols||3;
    m.innerHTML=`<div class="atrak-dynamic-menu-card" style="width:min(1100px,97vw);">
      <button type="button" onclick="closeDynamicTableModal()" style="float:left;border:0;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:20px;">×</button>
      <h2 style="margin:0;color:var(--primary-purple);">${item?'ویرایش جدول':'افزودن جدول'}</h2>
      <p style="font-size:12px;color:var(--text-muted);">متن، رنگ، شفافیت و اندازه هر سلول را جداگانه تنظیم کن.</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <label>تعداد ردیف<input aria-label="تعداد ردیف‌های جدول" type="number" id="dynRows" min="1" max="100" value="${rows}"></label>
        <label>تعداد ستون<input aria-label="تعداد ستون‌های جدول" type="number" id="dynCols" min="1" max="50" value="${cols}"></label>
      </div>
      <div id="dynTableEditor"></div>
      <div class="atrak-dynamic-actions"><button style="background:#7c3aed;color:#fff;" onclick="saveDynamicTable('${item?.id||''}')" type="button">ذخیره جدول</button><button style="background:var(--card-hover-bg);color:var(--text-color);" onclick="closeDynamicTableModal()" type="button">انصراف</button></div>
    </div>`;
    m.style.display='flex';
    document.getElementById('dynRows').oninput=buildDynamicTableEditor;
    document.getElementById('dynCols').oninput=buildDynamicTableEditor;
    buildDynamicTableEditor();
}

function closeDynamicTableModal(){const m=document.getElementById('atrakDynamicTableModal');if(m)m.style.display='none';}

function buildDynamicTableEditor(){
    const wrap=document.getElementById('dynTableEditor');if(!wrap)return;
    const r=clampDyn(document.getElementById('dynRows')?.value,1,100),c=clampDyn(document.getElementById('dynCols')?.value,1,50);
    const m=document.getElementById('atrakDynamicTableModal');const item=m?m._editingItem:null;const old=item?.cells||[];
    const rowHeights=item?.rowHeights||[],colWidths=item?.colWidths||[];
    let html='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0;"><label>عرض ستون‌ها (پیکسل، با ویرگول)<input id="dynColWidths" aria-label="عرض ستون‌های جدول" value="'+escDyn(colWidths.join(','))+'" placeholder="120,180,120"></label><label>ارتفاع ردیف‌ها (پیکسل، با ویرگول)<input id="dynRowHeights" aria-label="ارتفاع ردیف‌های جدول" value="'+escDyn(rowHeights.join(','))+'" placeholder="55,70,55"></label></div>';
    html+='<div class="atrak-table-editor-grid" style="grid-template-columns:repeat('+c+',minmax(155px,1fr));">';
    for(let i=0;i<r*c;i++){
        const cell=old[i]||{};
        html+=`<div class="atrak-table-editor-card" data-cell-index="${i}">
          <div style="font-size:10px;color:var(--text-muted);margin-bottom:4px;">سلول ${i+1}</div>
          <textarea class="atrak-table-editor-cell" data-cell-index="${i}" placeholder="متن سلول" aria-label="متن سلول">${escDyn(cell.text||'')}</textarea>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin-top:5px;">
            <label style="font-size:10px;">متن<input type="color" class="dyn-cell-color" aria-label="رنگ متن سلول جدول" value="${safeDynColor(cell.color,'#4a154b')}"></label>
            <label style="font-size:10px;">زمینه<input type="color" class="dyn-cell-bg" aria-label="رنگ پس‌زمینه سلول جدول" value="${safeDynColor(cell.bg,'#ffffff')}"></label>
            <label style="font-size:10px;">شفافیت<input aria-label="شفافیت سلول" type="range" class="dyn-cell-opacity" min="0.05" max="1" step="0.05" value="${cell.opacity??1}"></label>
          </div>
        </div>`;
    }
    wrap.innerHTML=html+'</div>';
}

function saveDynamicTable(id){
    const r=clampDyn(document.getElementById('dynRows')?.value,1,100),c=clampDyn(document.getElementById('dynCols')?.value,1,50);
    const cells=[...document.querySelectorAll('#dynTableEditor .atrak-table-editor-card')].map(card=>({
        text:card.querySelector('.atrak-table-editor-cell')?.value||'',
        color:card.querySelector('.dyn-cell-color')?.value||'#4a154b',
        bg:card.querySelector('.dyn-cell-bg')?.value||'#ffffff',
        opacity:Number(card.querySelector('.dyn-cell-opacity')?.value||1)
    }));
    const colWidths=(document.getElementById('dynColWidths')?.value||'').split(',').map(v=>Math.max(50,Number(v.trim())||0)).filter(v=>v>0).slice(0,c);
    const rowHeights=(document.getElementById('dynRowHeights')?.value||'').split(',').map(v=>Math.max(35,Number(v.trim())||0)).filter(v=>v>0).slice(0,r);
    if(id)updateDynamicElement(id,{rows:r,cols:c,cells,colWidths,rowHeights});
    else {const p=dynamicDefaultPosition();addDynamicElement({id:createAtrakDynamicId(),view:getAtrakDynamicView(),type:'table',rows:r,cols:c,cells,colWidths,rowHeights,...p,w:Math.min(700,Math.max(360,p.w+220)),h:260});}
    closeDynamicTableModal();
}

function openDynamicIconPicker(item=null){
    let m=document.getElementById('atrakDynamicIconModal');
    if(!m){m=document.createElement('div');m.id='atrakDynamicIconModal';m.className='atrak-dynamic-menu';document.body.appendChild(m);}
    m._editingItem=item||null;
    m.innerHTML=`<div class="atrak-dynamic-menu-card" style="width:min(850px,97vw);">
      <button type="button" onclick="closeDynamicIconModal()" style="float:left;border:0;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:20px;">×</button>
      <h2 style="margin:0;color:var(--primary-purple);">انتخاب آیکون از ۱۰۰ آیکون</h2>
      <p style="color:var(--text-muted);font-size:13px;">هر آیکون رنگ مستقل خودش را دارد و تغییر یک آیکون روی بقیه اثر نمی‌گذارد.</p>
      <div class="atrak-icon-picker-grid">${iconLibrary100.map((x,i)=>`<button class="atrak-icon-picker-cell" type="button" onclick="selectDynamicIcon(${i})"><svg viewBox="0 0 24 24">${x}</svg></button>`).join('')}</div>
    </div>`;
    m.style.display='flex';
}

function closeDynamicIconModal(){const m=document.getElementById('atrakDynamicIconModal');if(m)m.style.display='none';}

function selectDynamicIcon(index){
    const m=document.getElementById('atrakDynamicIconModal');const item=m?m._editingItem:null;
    if(item)updateDynamicElement(item.id,{iconIndex:Number(index)});
    else {const p=dynamicDefaultPosition();addDynamicElement({id:createAtrakDynamicId(),view:getAtrakDynamicView(),type:'icon',iconIndex:Number(index),...p,w:120,h:120,color:'#ec4899'});}
    closeDynamicIconModal();
}

function changeDynamicIconColor(id){
    const item=getAtrakDynamicElements().find(x=>x.id===id);if(!item)return;
    const m=document.createElement('div');m.className='atrak-dynamic-menu';m.style.display='flex';
    m.innerHTML=`<div class="atrak-dynamic-menu-card" style="max-width:360px;"><h3 style="margin-top:0;">رنگ آیکون</h3><input aria-label="رنگ آیکون عنصر" id="oneDynamicIconColor" type="color" value="${safeDynColor(item.color,'#ec4899')}" style="width:100%;height:55px;"><div class="atrak-dynamic-actions"><button style="background:#7c3aed;color:#fff;" id="saveOneDynamicIconColor" type="button">ذخیره</button><button style="background:var(--card-hover-bg);color:var(--text-color);" id="cancelOneDynamicIconColor" type="button">انصراف</button></div></div>`;
    document.body.appendChild(m);
    m.querySelector('#saveOneDynamicIconColor').onclick=()=>{updateDynamicElement(id,{color:m.querySelector('#oneDynamicIconColor').value});m.remove();};
    m.querySelector('#cancelOneDynamicIconColor').onclick=()=>m.remove();
}

function renderDynamicTableHTML(item){
    const rows=Math.max(1,Number(item.rows)||1),cols=Math.max(1,Number(item.cols)||1),cells=item.cells||[];
    let html='<div class="atrak-drag-surface atrak-dynamic-table-wrap"><table class="atrak-dynamic-table"><tbody>';
    for(let r=0;r<rows;r++){
        html+='<tr>';
        for(let c=0;c<cols;c++){
            const cell=cells[r*cols+c]||{};
            const bg=safeDynColor(cell.bg,'');const color=safeDynColor(cell.color,'');const op=clampDyn(cell.opacity==null?1:cell.opacity,.05,1);
            const cw=Number((item.colWidths||[])[c])||0; const rh=Number((item.rowHeights||[])[r])||0;
            html+=`<td style="${cw?'width:'+cw+'px;':''}${rh?'height:'+rh+'px;':''}${bg?'background:'+bg+';':''}${color?'color:'+color+';':''}opacity:${op};">${escDyn(cell.text||'')}</td>`;
        }
        html+='</tr>';
    }
    return html+'</tbody></table></div>';
}

function dynamicNavigate(href){
    const x=String(href||'').trim();if(!x)return false;
    if(x.indexOf('news:')===0 && typeof openAtrakNews==='function'){openAtrakNews(x.slice(5));return true;}
    if(x.indexOf('view:')===0 && typeof navigateTo==='function'){navigateTo(x.slice(5));return true;}
    return false;
}

function renderAtrakDynamicElements(){
    const layer=ensureDynamicLayer();if(!layer)return;
    layer.innerHTML='';
    const view=getAtrakDynamicView();
    const items=getAtrakDynamicElements().filter(x=>x.view===view);
    const host=document.getElementById('mainAppContent');
    let maxBottom=Math.max(500,host?.clientHeight||500);
    items.forEach(raw=>{
        const item=normalizeDynamicItem(raw);
        const el=document.createElement('div');
        el.className='atrak-dynamic-item'+(item.id===atrakDynamicSelectedId?' admin-selected':'');el.dataset.id=item.id;
        el.style.left=item.x+'px';el.style.top=item.y+'px';el.style.width=item.w+'px';el.style.height=item.h+'px';el.style.zIndex=String(item.z||40);el.style.opacity=item.opacity;
        let inner='';
                if(item.type==='box')inner=`<div class="atrak-drag-surface atrak-dynamic-box" style="${!dynIsAutoColor(item.bg,'#ffffff')&&safeDynColor(item.bg)?'background:'+safeDynColor(item.bg)+';':''}${!dynIsAutoColor(item.color,'#4a154b')&&safeDynColor(item.color)?'color:'+safeDynColor(item.color)+';':''}">${escDyn(item.text||'')}</div>`;
        if(item.type==='text')inner=`<div class="atrak-drag-surface atrak-dynamic-text" style="${!dynIsAutoColor(item.color,'#4a154b')&&safeDynColor(item.color)?'color:'+safeDynColor(item.color)+';':''}">${escDyn(item.text||'')}</div>`;
        if(item.type==='image')inner=`<div class="atrak-drag-surface atrak-dynamic-image-wrap"><img class="atrak-dynamic-image" src="${escDyn(item.image||'')}" alt="" onerror="this.style.opacity='.25'" decoding="async" loading="lazy"></div>`;
        if(item.type==='icon')inner=`<div class="atrak-drag-surface atrak-dynamic-icon" style="color:${safeDynColor(item.color,'#ec4899')};"><svg viewBox="0 0 24 24">${iconLibrary100[Number(item.iconIndex)||0]||iconLibrary100[0]}</svg></div>`;
        if(item.type==='table')inner=renderDynamicTableHTML(item);
        el.innerHTML=inner+`<div class="atrak-dynamic-toolbar"><button type="button" data-action="edit">ویرایش</button><button type="button" data-action="delete">حذف</button>${item.type==='icon'?'<button type="button" data-action="color">رنگ</button>':''}</div><span class="atrak-resize-handle"></span>`;
        const surface=el.querySelector('.atrak-drag-surface');
        if(item.href){
            const a=document.createElement('a');a.className='atrak-dynamic-link';a.href=item.href;a.target='_blank';a.rel='noopener';
            a.addEventListener('click',ev=>{if(state.isAdmin){ev.preventDefault();selectDynamicItem(item.id);}else if(dynamicNavigate(item.href))ev.preventDefault();});
            if(surface){surface.replaceWith(a);a.appendChild(surface);}
        }
        el.addEventListener('pointerdown',e=>beginDynamicDrag(e,item.id));
        el.addEventListener('click',e=>{if(state.isAdmin){e.stopPropagation();selectDynamicItem(item.id);}});
        el.querySelector('[data-action="edit"]')?.addEventListener('click',e=>{e.stopPropagation();editDynamicElement(item.id);});
        el.querySelector('[data-action="delete"]')?.addEventListener('click',e=>{e.stopPropagation();removeDynamicElement(item.id);});
        el.querySelector('[data-action="color"]')?.addEventListener('click',e=>{e.stopPropagation();changeDynamicIconColor(item.id);});
        el.querySelector('.atrak-resize-handle')?.addEventListener('pointerdown',e=>beginDynamicResize(e,item.id));
        el.querySelectorAll('button').forEach(b=>b.addEventListener('pointerdown',e=>e.stopPropagation()));
        layer.appendChild(el);
        maxBottom=Math.max(maxBottom,item.y+item.h+50);
    });
    layer.style.minHeight=maxBottom+'px';
}

function selectDynamicItem(id){atrakDynamicSelectedId=id;renderAtrakDynamicElements();}

function beginDynamicDrag(e,id){
    if(!state.isAdmin||e.button!==0||e.target.closest('button')||e.target.classList.contains('atrak-resize-handle'))return;
    const item=getAtrakDynamicElements().find(x=>x.id===id);if(!item)return;
    atrakDynamicSelectedId=id;atrakDynamicDrag={id,startX:e.clientX,startY:e.clientY,x:Number(item.x)||0,y:Number(item.y)||0};
    document.addEventListener('pointermove',moveDynamicDrag);document.addEventListener('pointerup',endDynamicDrag,{once:true});
}

function moveDynamicDrag(e){
    if(!atrakDynamicDrag)return;
    const dx=e.clientX-atrakDynamicDrag.startX,dy=e.clientY-atrakDynamicDrag.startY;
    const all=getAtrakDynamicElements(),i=all.findIndex(x=>x.id===atrakDynamicDrag.id);if(i<0)return;
    all[i]={...all[i],x:Math.max(0,Math.round(atrakDynamicDrag.x+dx)),y:Math.max(0,Math.round(atrakDynamicDrag.y+dy))};
    localStorage.setItem(ATRAK_DYNAMIC_STORAGE_KEY,JSON.stringify(all));renderAtrakDynamicElements();
}

function endDynamicDrag(){if(atrakDynamicDrag)saveAtrakDynamicElements(getAtrakDynamicElements());atrakDynamicDrag=null;document.removeEventListener('pointermove',moveDynamicDrag);}

function beginDynamicResize(e,id){
    if(!state.isAdmin)return;e.preventDefault();e.stopPropagation();
    const item=getAtrakDynamicElements().find(x=>x.id===id);if(!item)return;
    atrakDynamicSelectedId=id;atrakDynamicResize={id,startX:e.clientX,startY:e.clientY,w:Number(item.w)||200,h:Number(item.h)||120};
    document.addEventListener('pointermove',moveDynamicResize);document.addEventListener('pointerup',endDynamicResize,{once:true});
}

function moveDynamicResize(e){
    if(!atrakDynamicResize)return;
    const all=getAtrakDynamicElements(),i=all.findIndex(x=>x.id===atrakDynamicResize.id);if(i<0)return;
    all[i]={...all[i],w:Math.max(70,Math.round(atrakDynamicResize.w+e.clientX-atrakDynamicResize.startX)),h:Math.max(45,Math.round(atrakDynamicResize.h+e.clientY-atrakDynamicResize.startY))};
    localStorage.setItem(ATRAK_DYNAMIC_STORAGE_KEY,JSON.stringify(all));renderAtrakDynamicElements();
}

function endDynamicResize(){if(atrakDynamicResize)saveAtrakDynamicElements(getAtrakDynamicElements());atrakDynamicResize=null;document.removeEventListener('pointermove',moveDynamicResize);}

;
/* js/main-functions-04-theme-navigation.js */
/*
 * Automatically split from js/main.js.
 * Top-level function declarations are preloaded to preserve classic-script hoisting.
 * Keep these files in the order defined by index.html.
 */

function toggleTheme() {
    const currentTheme = document.body?.getAttribute('data-theme') || state.theme || 'light';
    state.theme = currentTheme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('atrak_theme', state.theme); } catch (e) {}
    applyTheme(state.theme);
    if (state.isAdmin === true && typeof syncStateToCloud === 'function') {
        syncStateToCloud();
    }
}

function applyTheme(theme) {
    // هر ورودی ناشناخته به حالت روشن برمی‌گردد تا دو حالت از هم جدا نشوند.
    theme = theme === 'dark' ? 'dark' : 'light';
    if (typeof state !== 'undefined' && state) state.theme = theme;

    // تم روی html و body تنظیم می‌شود تا تمام خانواده selectorها هم‌زمان کار کنند.
    if (document.documentElement) document.documentElement.setAttribute('data-theme', theme);
    if (document.body) document.body.setAttribute('data-theme', theme);
    try { document.documentElement.style.colorScheme = theme; } catch (e) {}


    /* =====================================================
       آیکون تغییر تم داخل هدر اصلی
       ===================================================== */

    const iconSvg = document.getElementById('themeIconSvg');

    /* =====================================================
       آیکون تغییر تم داخل نوار شفاف
       ===================================================== */

    const compactIconSvg =
        document.getElementById('compactThemeIconSvg');


    /* =====================================================
       اگر حالت روشن باشد
       ===================================================== */

    if (theme === 'light') {

        const sunIcon = `
            <circle cx="12" cy="12" r="5"></circle>

            <line x1="12" y1="1"
                  x2="12" y2="3"></line>

            <line x1="12" y1="21"
                  x2="12" y2="23"></line>

            <line x1="4.22" y1="4.22"
                  x2="5.64" y2="5.64"></line>

            <line x1="18.36" y1="18.36"
                  x2="19.78" y2="19.78"></line>

            <line x1="1" y1="12"
                  x2="3" y2="12"></line>

            <line x1="21" y1="12"
                  x2="23" y2="12"></line>

            <line x1="4.22" y1="19.78"
                  x2="5.64" y2="18.36"></line>

            <line x1="18.36" y1="5.64"
                  x2="19.78" y2="4.22"></line>
        `;

        if (iconSvg) {
            iconSvg.innerHTML = sunIcon;
        }

        if (compactIconSvg) {
            compactIconSvg.innerHTML = sunIcon;
        }

    }

    /* =====================================================
       اگر حالت تاریک باشد
       ===================================================== */

    else {

        const moonIcon = `
            <path
                d="M21 12.79A9 9 0 1 1
                   11.21 3
                   7 7 0 0 0
                   21 12.79z">
            </path>
        `;

        if (iconSvg) {
            iconSvg.innerHTML = moonIcon;
        }

        if (compactIconSvg) {
            compactIconSvg.innerHTML = moonIcon;
        }
    }
}

function generatePageTableOfContents() {

    const container = document.getElementById('mainAppContent');
    if (!container) return;

    /*
     * صفحاتی که نباید فهرست مطالب داشته باشند
     */
    const viewKey = state.currentView;

    const excludedViews = [

        // صفحه اصلی
        'home',

        // سامانه محتوا
        'lms-portal',
        'lms-theory',
        'lms-theory-m1',
        'lms-theory-m2',
        'lms-kardanesh',

        // انتخاب پایه‌های سامانه محتوا
        'm1-p7',
        'm1-p8',
        'm1-p9',

        // رشته‌های متوسطه دوم
        'm2-riazi',
        'm2-tajrobi',
        'm2-ensani',

        // صفحات پایه‌های متوسطه دوم
        'm2-p10-riazi',
        'm2-p11-riazi',
        'm2-p12-riazi',

        'm2-p10-tajrobi',
        'm2-p11-tajrobi',
        'm2-p12-tajrobi',

        'm2-p10-ensani',
        'm2-p11-ensani',
        'm2-p12-ensani',

        // صفحه محتوای درس
        'content',
        'questions'
    ];


    /*
     * اگر صفحه مربوط به سامانه محتوا یا یکی از
     * صفحات دروس باشد، اصلاً فهرست مطالب نساز
     */
    if (excludedViews.includes(viewKey)) {
        return;
    }


    /*
     * هر صفحه‌ای که با lms- شروع شود،
     * مربوط به سامانه محتوا محسوب می‌شود.
     */
    if (viewKey.startsWith('lms-')) {
        return;
    }


    /*
     * صفحات درس‌های متوسطه اول
     * مثل:
     * m1-p7-lesson1
     * m1-p8-lesson3
     * m1-p9-lesson8
     */
    if (/^m1-p[789]-lesson\d+/.test(viewKey)) {
        return;
    }


    /*
     * صفحات رشته و پایه‌های متوسطه دوم
     */
    if (/^m2-/.test(viewKey)) {
        return;
    }


    /*
     * اگر قبلاً فهرست مطالب ساخته شده بود،
     * قبل از ساخت مجدد حذفش کن.
     */
    const oldToc = container.querySelector('.atrak-table-of-contents');

    if (oldToc) {
        oldToc.remove();
    }


    const headings = Array.from(
    container.querySelectorAll('h2, h3, h4')
).filter(function (heading) {

    /* حذف عنوان‌های ۶ کارت کپی‌شده انتهای صفحه خدمات ما */
    if (
        heading.classList.contains('service-card-title') &&
        heading.closest('.services-my-page')
    ) {
        return false;
    }

    /* حذف عنوان «خدمات و بخش‌های اصلی مدرسه» */
    if (
        heading.classList.contains('services-my-cards-title') &&
        heading.closest('.services-my-page')
    ) {
        return false;
    }

    /* بخش مدیریت نظرات فقط برای مدیران است و نباید در فهرست ابتدای صفحه دیده شود. */
    if (heading.closest('.atrak-admin-comments')) {
        return false;
    }

    return true;
});


    /*
     * عنوان‌های خالی را حذف کن
     */
    const validHeadings = headings.filter(function (heading) {

        return heading.textContent.trim() !== '';

    });


    /*
     * اگر کمتر از دو عنوان وجود داشت،
     * فهرست مطالب ساخته نشود.
     */
    if (validHeadings.length < 2) {
        return;
    }


    /*
     * برای هر عنوان یک ID اختصاص بده
     */
    validHeadings.forEach(function (heading, index) {

        heading.id = 'atrak-toc-heading-' + index;

    });


    /*
     * ساخت فهرست مطالب
     */
    const toc = document.createElement('aside');

    toc.className = 'atrak-table-of-contents';


    toc.innerHTML = `
        <div class="atrak-toc-header">
            <span class="atrak-toc-icon">☰</span>
            <span>فهرست مطالب</span>
        </div>

        <div class="atrak-toc-list"></div>
    `;


    const list = toc.querySelector('.atrak-toc-list');


    /*
     * ساخت آیتم‌های فهرست
     */
    validHeadings.forEach(function (heading) {

        const item = document.createElement('button');

        item.type = 'button';

        item.className = 'atrak-toc-item';

        item.textContent = heading.textContent.trim();


        item.addEventListener('click', function () {

            heading.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });

        });


        list.appendChild(item);

    });


    /*
     * فهرست مطالب در ابتدای مطلب قرار می‌گیرد
     */
    container.insertBefore(
        toc,
        container.firstChild
    );
}

function renderCurrentView() {

    const container =
        document.getElementById(
            'mainAppContent'
        );

    if (!container) {
        return;
    }


    /*
     * صفحه‌های پویا (سوالات، فیلم‌ها، جزوه‌ها و ...) داخل views نیستند.
     * قبلاً برای این صفحه‌ها «صفحه اصلی» نمایش داده می‌شد و دکمه‌ی بک کاربر را
     * به صفحه‌ی اول می‌فرستاد. حالا همان صفحه‌ی پویا دوباره باز می‌شود.
     */
    if (state.currentView !== 'home' && !views[state.currentView]) {
        if (window.AtrakNav && typeof window.AtrakNav.refreshCurrent === 'function') {
            window.AtrakNav.refreshCurrent();
            return;
        }
    }

    /*
     * ابتدا محتوای صفحه را می‌سازیم
     */
    container.innerHTML =
        views[state.currentView] ||
        views.home;

    if (state.currentView === 'store' && typeof window.setAtrakStoreGrade === 'function') {
        var savedStoreGrade = '7';
        try { savedStoreGrade = sessionStorage.getItem('atrakStoreSelectedGrade') || '7'; } catch (error) {}
        window.setAtrakStoreGrade(savedStoreGrade);
        var savedStorePeriod = '1';
        try { savedStorePeriod = sessionStorage.getItem('atrakStoreSelectedPeriod') || '1'; } catch (error) {}
        if (typeof window.setAtrakStorePeriod === 'function') window.setAtrakStorePeriod(savedStorePeriod);
    }

    // خوشامدگویی شخصی‌سازی‌شده پس از ساخت صفحهٔ سامانه محتوا
    if (state.currentView === 'lms-portal' && typeof window.renderAtrakStudentWelcome === 'function') {
        window.renderAtrakStudentWelcome();
    }

    /* نظرات: این کادر مستقیماً هنگام ساخت هر صفحه ساخته می‌شود؛ صفحه اصلی مستثنی است. */
    if (state.currentView !== 'home') {
        const commentsShell = document.createElement('section');
        commentsShell.id = 'atrak-comments-root';
        commentsShell.setAttribute('data-page-key', String(state.currentView || 'unknown-page'));
        commentsShell.innerHTML = `
            <div class="atrak-comments-card">
                <h2 class="atrak-comments-title">نظرات این بخش</h2>
                <p class="atrak-comments-subtitle">نظر خود را درباره این بخش بنویسید. پس از تأیید مدیریت، برای همه نمایش داده می‌شود.</p>
                <form aria-label="فرم ثبت نظر" class="atrak-comment-form" id="atrak-comment-form">
                    <textarea aria-label="متن نظر" id="atrak-comment-input" class="atrak-comment-input" maxlength="2000" placeholder="نظر خود را بنویسید..."></textarea>
                    <button type="submit" class="atrak-comment-submit">ثبت نظر</button>
                    <div class="atrak-comment-status" id="atrak-comment-status">در حال آماده‌سازی نظرات...</div><div class="atrak-comment-note">نام شما: <strong id="atrak-comment-author">ناشناس</strong></div>
                </form>
                <div class="atrak-comment-list" id="atrak-approved-list">
                    <div class="atrak-empty">در حال آماده‌سازی نظرات...</div>
                </div>
                <div class="atrak-admin-comments" id="atrak-admin-comments" hidden>
                    <h3>مدیریت نظرات این بخش</h3>
                    <p class="atrak-comments-note">نظرات جدید ابتدا اینجا بررسی می‌شوند.</p>
                    <div class="atrak-comment-list" id="atrak-pending-list"></div>
                </div>
            </div>`;
        container.appendChild(commentsShell);
    }


    /*
     * امکانات عمومی صفحه
     */
    generatePageTableOfContents();

    updateBreadcrumbs();

    updateNavHistoryButtons();

    enableAdminEditableFields();


    if (!state.isAdmin) {
        disableAdminEditableFields();
    }


    /*
     * بعد از ساخته شدن کامل HTML صفحه،
     * سیستم اخبار را اجرا می‌کنیم.
     */
    setTimeout(function() {

        loadSavedImages();

        loadSavedEdits();

        restoreIcons();


        /*
         * ساخت کارت‌های اخبار
         */
        if (
            document.getElementById(
                'atrakNewsTrack'
            )
        ) {

            renderAtrakNews();

            initAtrakNewsTouch();

            updateAtrakNewsAdminButton();

        }
        /*
 * ساخت آرشیو اخبار
 */
if (
    document.getElementById(
        'atrakNewsArchiveContainer'
    )
) {

    renderAtrakNewsArchive();

}
/*
 * ساخت صفحه اختصاصی خبر
 */
if (
    document.getElementById(
        'atrakNewsDetailContainer'
    )
) {

    renderAtrakNewsDetail();

}

        renderAtrakDynamicElements()
     if (
    document.getElementById(
        'atrakHonorsHomeGrid'
    )
) {
    renderAtrakHonors(
        'atrakHonorsHomeGrid'
    );
}


if (
    document.getElementById(
        'atrakHonorsPageGrid'
    )
) {
    renderAtrakHonors(
        'atrakHonorsPageGrid'
    );
}

/* نمایش یا مخفی‌کردن دکمه افزودن افتخارآفرین طبق وضعیت مدیریت،
   هر بار که این صفحه دوباره ساخته می‌شود */
const atrakHonorsAdminBoxEl = document.getElementById('atrakHonorsAdminBox');
if (atrakHonorsAdminBoxEl) {
    atrakHonorsAdminBoxEl.style.display =
        (typeof state !== 'undefined' && state.isAdmin) ? 'flex' : 'none';
}
    }, 100);
    

}

function restoreIcons() {
    const savedIcons = localStorage.getItem('atrak_saved_icons');
    let icons = {};
    if (savedIcons) {
        try { icons = JSON.parse(savedIcons) || {}; } catch (e) { icons = {}; }
    }

    document.querySelectorAll('.topic-icon-svg').forEach(svg => {
        // کارت‌های چهارگانه باید همیشه از آیکون‌های معنایی ثابت خودشان استفاده کنند؛
        // آیکون ذخیره‌شدهٔ قدیمی نباید دوباره آن‌ها را اشتباه یا مخفی کند.
        if (svg.classList.contains('four-feature-icon')) {
            svg.style.display = '';
            svg.style.stroke = '';
            svg.style.color = '';
            svg.removeAttribute('data-icon-hidden');
            return;
        }
        const key = getIconStorageKey(svg);
        const savedIcon = icons[key] || icons[getLegacyIconStorageKey(svg)];
        if (!key) return;

        // اگه توی localStorage ذخیره شده که این آیکون مخفیه، مخفیش کن
        if (savedIcon && savedIcon.hidden === true && svg.dataset.videoIcon !== 'true') {
            svg.style.display = 'none';
            svg.setAttribute('data-icon-hidden', 'true');
        } else {
            // اگه مخفی نبود، نمایش بده
            svg.style.display = '';
            svg.removeAttribute('data-icon-hidden');
        }

        if (savedIcon && savedIcon.html && svg.dataset.videoIcon !== 'true') {
            svg.innerHTML = savedIcon.html;
        }
        if (savedIcon && savedIcon.color && svg.dataset.videoIcon !== 'true') {
            svg.style.stroke = savedIcon.color;
            svg.style.color = savedIcon.color;
        }

        if (svg.dataset.videoIcon === 'true') {
            svg.style.display = 'block';
            svg.classList.add('video-card-icon');
            svg.removeAttribute('data-icon-hidden');
            svg.innerHTML = '<circle cx="12" cy="12" r="9"></circle><polygon points="10 8 16 12 10 16 10 8"></polygon>';
        }
    });
}

function saveIconState(svg) {
    const key = getIconStorageKey(svg);
    if (!key) return;

    let icons = {};
    try {
        icons = JSON.parse(localStorage.getItem('atrak_saved_icons') || '{}');
    } catch (e) {
        icons = {};
    }

    icons[key] = {
        html: svg.innerHTML,
        hidden: svg.style.display === 'none' || svg.getAttribute('data-icon-hidden') === 'true',
        color: svg.style.stroke || svg.style.color || ''
    };
    localStorage.setItem('atrak_saved_icons', JSON.stringify(icons));
    syncStateToCloud();
}

function navigateTo(viewKey) {
    /* خدماتِ هدر دوم روی همان بخش خدمات صفحه اصلی باز می‌شود.
       این مسیر قبلاً به view ناموجود می‌رفت و عملاً هیچ کاری نمی‌کرد. */
    if (viewKey === 'services') {
        const alreadyHome = state.currentView === 'home';
        if (!alreadyHome) {
            state.currentView = 'home';
            renderCurrentView();
        } else {
            renderCurrentView();
        }
        setTimeout(function () {
            const services = document.getElementById('homeServicesGrid');
            if (services) {
                services.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 140);
        return;
    }

    if (!views[viewKey]) {
        if (typeof showToast === 'function') {
            showToast('این صفحه در حال حاضر در دسترس نیست.');
        }
        return;
    }

    /* سامانه محتوا فقط برای دانش آموز واردشده در دسترس است */
    if (isStudentProtectedView(viewKey) && !isStudentLoggedIn()) {
        promptStudentLogin();
        const error = document.getElementById('studentLoginError');
        if (error) {
            error.textContent = 'ابتدا از بخش «ورود» در هدر بالای صفحه وارد حساب دانش آموز شوید.';
            error.style.display = 'block';
        }
        return;
    }

    // کتاب/درس به‌صورت مستقیم وارد کتابخانهٔ اختصاصی همان درس می‌شود.
    // احراز هویت بالاتر بررسی شده و این مسیر فقط جای صفحهٔ میانی قدیمی را می‌گیرد.
    const middleLesson = String(viewKey).match(/^(m1-p[789])-lesson([1-8])$/);
    const seniorLesson = String(viewKey).match(/^(m2-p(?:10|11|12)-(?:riazi|tajrobi|ensani))-([a-z0-9-]+)$/i);
    if ((middleLesson || seniorLesson) && typeof window.openAtrakSubjectLibrary === 'function') {
        const middleNames = ['', 'قرآن', 'پیام‌های آسمانی', 'فارسی', 'ریاضی', 'علوم', 'مطالعات اجتماعی', 'عربی', 'انگلیسی'];
        const seniorNames = {
            riazi: 'ریاضی', fizik: 'فیزیک', shimi: 'شیمی', hendese: 'هندسه', azmayesh: 'آزمایشگاه',
            farsi: 'فارسی', din: 'دین و زندگی', english: 'انگلیسی', arabi: 'عربی', joghrafia: 'جغرافیا',
            zist: 'زیست‌شناسی', tarikh: 'تاریخ', adyan: 'تعلیمات ادیان الهی', zamin: 'زمین‌شناسی',
            mohit: 'انسان و محیط زیست', salamat: 'سلامت و بهداشت', hesaban: 'حسابان', amar: 'آمار و احتمال',
            gosaste: 'ریاضیات گسسته', hoviat: 'هویت اجتماعی', ensani: 'علوم انسانی', tajrobi: 'علوم تجربی'
        };
        let subjectName = 'کتاب درسی';
        if (middleLesson) subjectName = middleNames[Number(middleLesson[2])] || subjectName;
        else subjectName = seniorNames[seniorLesson[2].toLowerCase()] || seniorLesson[2];
        window.openAtrakSubjectLibrary(String(viewKey), subjectName);
        return;
    }

    /*
     * اگر کاربر روی یکی از آیتم‌های موجود در تاریخچه کلیک کرد،
     * تمام صفحات بعد از آن آیتم حذف شوند.
     */
    const clickedHistoryIndex = state.history.indexOf(viewKey);

    if (
        clickedHistoryIndex !== -1 &&
        clickedHistoryIndex <= state.historyIndex
    ) {
        state._historyNavigation = true;

        // تاریخچه را تا همان صفحه نگه می‌داریم
        state.history = state.history.slice(
            0,
            clickedHistoryIndex + 1
        );

        state.historyIndex = clickedHistoryIndex;

        state.currentView = viewKey;

        state._historyNavigation = false;
    } else {
        // اگر صفحه جدید است، رفتار معمول قبلی حفظ شود
        state.currentView = viewKey;
    }

    renderCurrentView();

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function navGoBack() {

    if (state.historyIndex > 0) {

        state._historyNavigation = true;

        state.historyIndex--;

        state.currentView =
            state.history[state.historyIndex];

        state._historyNavigation = false;

        renderCurrentView();

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

        return;
    }

    if (state.currentView !== 'home') {

        state._historyNavigation = true;

        state.currentView = 'home';

        state._historyNavigation = false;

        renderCurrentView();

        return;
    }
}

function navGoForward() {

    if (state.historyIndex < state.history.length - 1) {

        state._historyNavigation = true;

        state.historyIndex++;

        state.currentView =
            state.history[state.historyIndex];

        state._historyNavigation = false;

        renderCurrentView();

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
}

function rememberView(viewKey) {
    state.currentView = viewKey;
    updateNavHistoryButtons();
}

function updateNavHistoryButtons() {
            const btnBack = document.getElementById('btnBack');
            const btnForward = document.getElementById('btnForward');
            if (btnBack) btnBack.disabled = (state.historyIndex <= 0 && state.currentView === 'home');
            if (btnForward) btnForward.disabled = (state.historyIndex >= state.history.length - 1);
        }

function updateBreadcrumbs() {
            const trail = document.getElementById('breadcrumbTrail');
            if (!trail) return;

            const labels = {
                'home': 'صفحه اصلی',
                'school': 'مدرسه آموزش از راه دور اترک',
                'contact-us': 'تماس با ما',
                'report-problem': 'گزارش مشکل فنی',
                'footer-terms': 'شرایط استفاده از سایت',
                'footer-privacy': 'حریم خصوصی کاربران',
                'footer-registration': 'شرایط و راهنمای ثبت‌نام',
                'footer-content-rights': 'حقوق محتوای آموزشی',
                'footer-trust': 'اطلاعات اعتبار و نظارت',
                'online-school': 'مدرسه آنلاین',
                'news-archive': 'اخبار',
                'faq': 'سؤالات متداول',
                'services': 'خدمات ما',
                'maghta': 'مقاطع تحصیلی',
                'virtual-edu': 'آموزش مجازی',
                'monitoring': 'نظارت مستمر',
                'support': 'مشاوره و پشتیبانی',
                'resources': 'منابع آموزشی',
                'store': 'فروشگاه اشتراک‌های اترک با پنج سطح هیدروژن، کربن، نئون، طلا و اورانیوم و مدت‌های یک، سه، شش و دوازده ماهه',
                'support-center': 'مرکز ارتباط و پشتیبانی اترک',
                'exam-center': 'مرکز آزمون و آزمون‌ساز اترک',
                'certificate': 'صدور مدرک',
                'maghta': 'مقاطع',
'maghta-m1': 'متوسطه اول',
'maghta-m1-p7': 'پایه هفتم',
'maghta-m1-p8': 'پایه هشتم',
'maghta-m1-p9': 'پایه نهم',
'maghta-m2': 'متوسطه دوم',
'maghta-m2-p10': 'پایه دهم',
'maghta-m2-p11': 'پایه یازدهم',
'maghta-m2-p12': 'پایه دوازدهم',
'maghta-kardanesh': 'کاردانش',
                'lms-portal': 'سامانه LMS',
                'lms-theory': 'دروس نظری',
                'lms-theory-m1': 'متوسطه اول',
                'lms-theory-m2': 'متوسطه دوم',
                'lms-kardanesh': 'کاردانش',
                'm2-riazi': 'رشته ریاضی',
'm2-tajrobi': 'رشته تجربی',
'm2-ensani': 'رشته انسانی',
'm2-p10-riazi': 'دهم ریاضی',
'm2-p11-riazi': 'یازدهم ریاضی',
'm2-p12-riazi': 'دوازدهم ریاضی',
'm2-p10-tajrobi': 'دهم تجربی',
'm2-p11-tajrobi': 'یازدهم تجربی',
'm2-p12-tajrobi': 'دوازدهم تجربی',
'm2-p10-ensani': 'دهم انسانی',
'm2-p11-ensani': 'یازدهم انسانی',
'm2-p12-ensani': 'دوازدهم انسانی',

                        'm1-p7': 'پایه هفتم',
        'm1-p8': 'پایه هشتم',
        'm1-p9': 'پایه نهم',
        'm1-p7-lesson1': 'قرآن',
        'm1-p7-lesson2': 'پیام‌های آسمانی',
        'm1-p7-lesson3': 'فارسی',
        'm1-p7-lesson4': 'ریاضی',
        'm1-p7-lesson5': 'علوم',
        'm1-p7-lesson6': 'مطالعات اجتماعی',
        'm1-p7-lesson7': 'عربی',
        'm1-p7-lesson8': 'انگلیسی',
        'm1-p8-lesson1': 'قرآن',
        'm1-p8-lesson2': 'پیام‌های آسمانی',
        'm1-p8-lesson3': 'فارسی',
        'm1-p8-lesson4': 'ریاضی',
        'm1-p8-lesson5': 'علوم',
        'm1-p8-lesson6': 'مطالعات اجتماعی',
        'm1-p8-lesson7': 'عربی',
        'm1-p8-lesson8': 'انگلیسی',
        'm1-p9-lesson1': 'قرآن',
        'm1-p9-lesson2': 'پیام‌های آسمانی',
        'm1-p9-lesson3': 'فارسی',
        'm1-p9-lesson4': 'ریاضی',
        'm1-p9-lesson5': 'علوم',
        'm1-p9-lesson6': 'مطالعات اجتماعی',
        'm1-p9-lesson7': 'عربی',
        'm1-p9-lesson8': 'انگلیسی',
        'content': 'محتوا',

            };

            const viewKey = state.currentView;
            const parents = {
                'virtual-edu': ['home'],
                'lms-portal': ['home', 'virtual-edu'],
                'lms-theory': ['home', 'virtual-edu', 'lms-portal'],
                'lms-theory-m1': ['home', 'virtual-edu', 'lms-portal', 'lms-theory'],
                'lms-theory-m2': ['home', 'virtual-edu', 'lms-portal', 'lms-theory'],
                'lms-kardanesh': ['home', 'virtual-edu', 'lms-portal'],
                'm1-p7': ['home', 'virtual-edu', 'lms-portal', 'lms-theory', 'lms-theory-m1'],
                'm1-p8': ['home', 'virtual-edu', 'lms-portal', 'lms-theory', 'lms-theory-m1'],
                'm1-p9': ['home', 'virtual-edu', 'lms-portal', 'lms-theory', 'lms-theory-m1'],
                'm2-riazi': ['home', 'virtual-edu', 'lms-portal', 'lms-theory', 'lms-theory-m2'],
                'm2-tajrobi': ['home', 'virtual-edu', 'lms-portal', 'lms-theory', 'lms-theory-m2'],
                'm2-ensani': ['home', 'virtual-edu', 'lms-portal', 'lms-theory', 'lms-theory-m2']
            };

            if (/^m1-p[789]-lesson[1-8]$/.test(viewKey)) {
                const grade = viewKey.match(/^m1-(p[789])/)[1];
                parents[viewKey] = ['home', 'virtual-edu', 'lms-portal', 'lms-theory', 'lms-theory-m1', `m1-${grade}`];
            }

            if (/^m2-p(10|11|12)-(riazi|tajrobi|ensani)$/.test(viewKey)) {
                const field = viewKey.match(/^m2-p(?:10|11|12)-(riazi|tajrobi|ensani)/)[1];
                parents[viewKey] = ['home', 'virtual-edu', 'lms-portal', 'lms-theory', 'lms-theory-m2', `m2-${field}`];
            }

            const lessonKey = window.currentLessonId || '';
            if (/^m1-p[789]-lesson[1-8]$/.test(lessonKey)) {
                const grade = lessonKey.match(/^m1-(p[789])/)[1];
                parents[viewKey] = ['home', 'virtual-edu', 'lms-portal', 'lms-theory', 'lms-theory-m1', `m1-${grade}`];
                labels[viewKey] = window.currentLessonName || labels[viewKey] || 'محتوای درس';
            }

            if (/^m2-p(10|11|12)-(riazi|tajrobi|ensani)-/.test(lessonKey)) {
                const field = lessonKey.match(/^m2-p(?:10|11|12)-(riazi|tajrobi|ensani)-/)[1];
                const gradeView = lessonKey.match(/^m2-p(?:10|11|12)-(?:riazi|tajrobi|ensani)/)[0];
                parents[viewKey] = ['home', 'virtual-edu', 'lms-portal', 'lms-theory', 'lms-theory-m2', `m2-${field}`, gradeView];
                labels[viewKey] = window.currentLessonName || labels[viewKey] || 'محتوای درس';
            }

            if (viewKey === 'lesson-videos' || viewKey === 'lesson-video-chapter' || viewKey === 'content' || viewKey === 'subject-library') {
                labels[viewKey] = viewKey === 'subject-library'
                    ? 'کتابخانهٔ ' + (window.currentLessonName || 'درس')
                    : (window.currentLessonName || labels[viewKey] || 'محتوای درس');
            }

            const breadcrumbViews = parents[viewKey] || ['home'];
            if (viewKey !== 'home') breadcrumbViews.push(viewKey);

            let html = breadcrumbViews.map((breadcrumbView, index) => {
                const label = labels[breadcrumbView] || breadcrumbView;
                const isActive = index === breadcrumbViews.length - 1;
                return `${index ? ' <span>/</span> ' : ''}<span class="breadcrumb-item${isActive ? ' active' : ''}" onclick="navigateTo('${breadcrumbView}')">${label}</span>`;
            }).join('');
            trail.innerHTML = html;
        }

;
/* js/main-functions-05-lesson-pages.js */
/*
 * Automatically split from js/main.js.
 * Top-level function declarations are preloaded to preserve classic-script hoisting.
 * Keep these files in the order defined by index.html.
 */

function lessonCards(lessonId, lessonName) {
    const safeId = escapeQuestionHTML(lessonId);
    const safeName = escapeQuestionHTML(lessonName);
    return `
      <section class="glass-card fade-in-up atrak-library-entry" dir="rtl">
        <div class="atrak-library-entry-copy">
          <span class="atrak-library-entry-kicker">ATRAK SUBJECT LIBRARY</span>
          <h2>همهٔ محتوای ${safeName} در یک کتابخانه</h2>
          <p>کتاب درسی، جزوه‌ها، پرسش‌های متن، آزمون‌های نوبت اول و دوم، فیلم‌های آموزشی و تمرین‌ها را یکجا پیدا کن.</p>
        </div>
        <button type="button" class="atrak-library-entry-button" onclick="openAtrakSubjectLibrary('${safeId}','${safeName}')">ورود به کتابخانهٔ درس <span aria-hidden="true">←</span></button>
      </section>`;
}
function openLessonQuestions(lessonKey, lessonName) {

    /*
       =====================================================
       صفحه انتخاب دسته سوالات یک درس
       متوسطه اول + متوسطه دوم
       =====================================================
    */

    const previousView = state.currentView;

    const container =
        document.getElementById('mainAppContent');

    if (!container) return;


    /*
       =====================================================
       بررسی اطلاعات درس
       =====================================================
    */

    if (
        typeof lessonQuestionsData !== 'undefined' &&
        !lessonQuestionsData[lessonKey]
    ) {

        lessonQuestionsData[lessonKey] = {

            textbook: [],

            firstTerm: [],

            secondTerm: []

        };

    }


    /*
       =====================================================
       صفحه سوالات
       =====================================================
    */

    container.innerHTML = `

        <section
            class="glass-card fade-in-up question-category-page"
        >


            <!-- ==============================
                 دکمه بازگشت
            =============================== -->

            <button
                class="question-back-btn"
                type="button"
                onclick="navigateTo('${previousView}')"
            >

                ←
                بازگشت به ${lessonName}

            </button>



            <!-- ==============================
                 عنوان
            =============================== -->

            <div class="question-category-header">

                <h2>

                    سوالات ${lessonName}

                </h2>


                <p>

                    نوع سوالات مورد نظر خود را انتخاب کنید

                </p>

            </div>



            <!-- ==============================
                 سه دسته سوال
            =============================== -->

            <div class="lesson-questions-grid">


                <!-- =========================================
                     سوالات متن کتاب
                ========================================== -->

                <div
                    class="lesson-question-card"
                    onclick="
    openQuestionCategory(
        '${escapeQuestionHTML(lessonKey)}',
        '${escapeQuestionHTML(lessonName)}',
        'textbook'
    )
"
                >

                    <div class="lesson-question-icon">

                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        >

                            <path
                                d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"
                            ></path>

                            <path
                                d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
                            ></path>

                        </svg>

                    </div>


                    <div class="lesson-question-title">

                        سوالات متن کتاب

                    </div>

                </div>



                <!-- =========================================
                     نوبت اول
                ========================================== -->

                <div
                    class="lesson-question-card"
                    onclick="
                        showQuestionList(
                            '${lessonKey}',
                            '${lessonName}',
                            'firstTerm'
                        )
                    "
                >

                    <div class="lesson-question-icon">

                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        >

                            <rect
                                x="3"
                                y="4"
                                width="18"
                                height="18"
                                rx="2"
                            ></rect>

                            <line
                                x1="16"
                                y1="2"
                                x2="16"
                                y2="6"
                            ></line>

                            <line
                                x1="8"
                                y1="2"
                                x2="8"
                                y2="6"
                            ></line>

                            <line
                                x1="3"
                                y1="10"
                                x2="21"
                                y2="10"
                            ></line>

                        </svg>

                    </div>


                    <div class="lesson-question-title">

                        نوبت اول

                    </div>

                </div>



                <!-- =========================================
                     نوبت دوم
                ========================================== -->

                <div
                    class="lesson-question-card"
                    onclick="
                        showQuestionList(
                            '${lessonKey}',
                            '${lessonName}',
                            'secondTerm'
                        )
                    "
                >

                    <div class="lesson-question-icon">

                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        >

                            <path
                                d="M12 2v20"
                            ></path>

                            <path
                                d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"
                            ></path>

                        </svg>

                    </div>


                    <div class="lesson-question-title">

                        نوبت دوم

                    </div>

                </div>

            </div>



            <!-- =================================================
                 دکمه مدیریت سوالات
                 
                 فقط در حالت مدیریت نمایش داده می‌شود
            ================================================== -->

            ${
                state.isAdmin
                ? `

                    <div
                        style="
                            margin-top:25px;
                            display:flex;
                            justify-content:center;
                        "
                    >

                        <button
                            type="button"

                            onclick="
                                showMiddle1QuestionManager(
                                    '${lessonKey}',
                                    '${lessonName}',
                                    'textbook'
                                )
                            "

                            style="
                                border:none;
                                padding:13px 22px;
                                border-radius:12px;
                                cursor:pointer;

                                background:#7c3aed;
                                color:#ffffff;

                                font-family:inherit;
                                font-size:15px;
                                font-weight:900;

                                box-shadow:
                                    0 8px 20px
                                    rgba(124,58,237,.20);

                                transition:
                                    transform .2s ease,
                                    opacity .2s ease;
                            "
                        >

                            ✏️ مدیریت سوالات این درس

                        </button>

                    </div>

                `
                : ''
            }


        </section>

    `;

}

async function showQuestionList(lessonKey, lessonName, category) {

    const container = document.getElementById('mainAppContent');

    if (!container) return;


    let categoryTitle = '';


    if (category === 'textbook') {

        categoryTitle = 'سوالات متن کتاب';

    }

    else if (category === 'firstTerm') {

        categoryTitle = 'سوالات نوبت اول';

    }

    else if (category === 'secondTerm') {

        categoryTitle = 'سوالات نوبت دوم';

    }


    /*
       اطلاعات مخصوص همین درس
    */

    let questions = [];

    // ابتدا از منبع آنلاین مشترک بخوان؛ سپس برای سازگاری از داده محلی قدیمی استفاده کن.
    try {
        if (typeof window.atrakLoadQuestionRecord === 'function') {
            const cloudData = await window.atrakLoadQuestionRecord(lessonKey);
            const normalizedCategory =
                category === 'firstTerm' || category === 'first_term' || category === 'first-term'
                    ? 'first-term'
                    : category === 'secondTerm' || category === 'second_term' || category === 'second-term'
                        ? 'second-term'
                        : 'textbook';
            if (cloudData && Array.isArray(cloudData[normalizedCategory])) {
                questions = cloudData[normalizedCategory];
            }
        }
    } catch (error) {
        console.warn('دریافت آنلاین سوالات این بخش انجام نشد؛ ذخیره محلی بررسی می‌شود.', error);
    }

    if (!questions.length) {
        const lessonData = lessonQuestionsData[lessonKey] || {
            textbook: [],
            firstTerm: [],
            secondTerm: []
        };
        const legacyCategory =
            category === 'first-term' ? 'firstTerm' :
            category === 'second-term' ? 'secondTerm' : category;
        questions = lessonData[category] || lessonData[legacyCategory] || [];
    }


    let questionsHTML = '';


    /*
       اگر هنوز سوالی ثبت نشده باشد
    */

    if (questions.length === 0) {

        questionsHTML = `

            <div style="
                text-align:center;
                padding:45px 20px;
                color:var(--text-muted);
            ">

                <div style="
                    width:70px;
                    height:70px;
                    margin:0 auto 18px;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    border-radius:50%;
                    background:rgba(236,72,153,0.10);
                    color:var(--accent-pink);
                    font-size:30px;
                ">
                    ?
                </div>

                <h3 style="
                    color:var(--text-color);
                    margin-bottom:8px;
                    font-size:18px;
                ">
                    هنوز سوالی اضافه نشده است
                </h3>

                <p style="font-size:14px;">
                    سوالات مخصوص ${lessonName}
                    در این بخش قرار خواهند گرفت.
                </p>

            </div>

        `;

    }

    else {

        questionsHTML = questions.map((question, index) => `

            <div style="
                padding:16px;
                margin-bottom:12px;
                border:1px solid var(--card-border);
                border-radius:14px;
                background:rgba(236,72,153,0.04);
            ">

                <strong>
                    سوال ${index + 1}:
                </strong>

                <div style="margin-top:6px;">
                    ${question}
                </div>

            </div>

        `).join('');

    }


    container.innerHTML = `

        <section class="glass-card fade-in-up question-category-page">


            <button class="question-back-btn"
                    onclick="openLessonQuestions('${lessonKey}', '${lessonName}')" type="button">

                ←
                بازگشت به سوالات ${lessonName}

            </button>


            <div class="question-category-header">

                <h2>
                    ${categoryTitle}
                </h2>

                <p>
                    ${lessonName}
                </p>

            </div>


            <div class="question-content-box">

                ${questionsHTML}

                       </div>


            <!-- =========================================
                 مدیریت سوالات - مخصوص مدیر
            ========================================== -->

            ${
                state.isAdmin
                    ? `
                        <div
                            style="
                                display:flex;
                                justify-content:center;
                                margin-top:25px;
                            "
                        >

                            <button
                                type="button"

                                onclick="
                                    showMiddle1QuestionManager(
                                        '${lessonKey}',
                                        '${lessonName}',
                                        'textbook'
                                    )
                                "

                                style="
                                    border:none;
                                    padding:13px 24px;
                                    border-radius:12px;
                                    cursor:pointer;

                                    background:var(--primary);
                                    color:white;

                                    font-family:inherit;
                                    font-size:15px;
                                    font-weight:900;

                                    box-shadow:
                                        0 8px 20px
                                        rgba(0,0,0,.12);
                                "
                            >

                                ✏️ مدیریت سوالات این درس

                            </button>

                        </div>
                    `
                    : ''
            }


        </section>
    `;

}

function subjectCard(name, id, img, icon) {
    const safeName = escapeQuestionHTML(name);
    const safeId = escapeQuestionHTML(id);
    return `
        <div class="service-card" role="button" tabindex="0"
             aria-label="ورود به کتابخانهٔ ${safeName}"
             onclick="openAtrakSubjectLibrary('${safeId}', '${safeName}')"
             onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openAtrakSubjectLibrary('${safeId}','${safeName}')}" >
            <div style="position:relative; display:inline-block;">
                <svg class="topic-icon-svg" onclick="event.stopPropagation(); if(isAdminMode) openIconPicker(event, this)" viewBox="0 0 24 24">${icon}</svg>
                <span onclick="event.stopPropagation(); if(isAdminMode) deleteIcon(event, this.parentElement.querySelector('svg'))"
                      style="display:none; position:absolute; top:-8px; right:-8px; width:20px; height:20px; background:red; color:#fff; border-radius:50%; text-align:center; line-height:20px; font-size:12px; cursor:pointer; font-weight:bold;"
                      class="icon-delete-btn">✕</span>
            </div>
            <div class="img-frame-container">
                <img src="${img}" class="zoom-img" alt="${safeName}" id="${safeId}" decoding="async" loading="lazy">
                <div class="img-upload-overlay" onclick="event.stopPropagation(); if(isAdminMode) triggerImageUpload('${safeId}')">تعویض عکس</div>
            </div>
            <h3 class="service-card-title" data-editable="${safeId}-name">${safeName}</h3>
            <span class="atrak-library-card-hint">ورود به کتابخانهٔ درس ←</span>
        </div>
    `;
}
function deleteIcon(event, element) {

    event.stopPropagation();

    if (!isAdminMode) {
        return;
    }

    if (confirm('آیا مطمئن هستی که می‌خوای این آیکون رو مخفی کنی؟')) {

        element.style.display = 'none';

        element.setAttribute(
            'data-icon-hidden',
            'true'
        );

        saveIconState(element);
        saveAllEdits(false);

        console.log('آیکون مخفی شد و ذخیره شد.');
    }
}

function showLessonContent(lessonName, lessonId) {
    lessonName = String(lessonName || 'درس');
    lessonId = String(lessonId || '');
    if (!lessonId) return;
    window.currentLessonId = lessonId;
    window.currentLessonName = lessonName;
    try { rememberView('subject-library'); } catch (e) {}
    if (typeof window.openAtrakSubjectLibrary === 'function') {
        window.openAtrakSubjectLibrary(lessonId, lessonName);
        return;
    }
    const container = document.getElementById('mainAppContent');
    if (container) container.innerHTML = '<section class="glass-card" dir="rtl"><h2>کتابخانهٔ درس</h2><p>کتابخانه در حال بارگذاری است. صفحه را یک بار تازه‌سازی کن.</p></section>';
}
function openLessonNotes(lessonId, lessonName) {

    alert(
        'بخش جزوه‌های درس ' +
        lessonName +
        ' هنوز فعال نشده است.'
    );

}

function openLessonVideos(lessonId, lessonName) {

    const container = document.getElementById('mainAppContent');

    if (!container) {
        return;
    }

    state.currentView = 'lesson-videos';

    const lessonKey = String(lessonId || '').trim();

    let lessonCount = lessonCounts[lessonKey];

    if (!lessonCount) {
        lessonCount = 0;
    }

    let cardsHTML = '';

    for (let i = 1; i <= lessonCount; i++) {

        const chapterId =
            `${lessonKey}__videos__chapter_${i}`;

            const chapterTitle =
                `جلسه ${i} - فیلم آموزشی ${lessonName}`;

        cardsHTML += `
            <div
                class="lesson-question-card"
                onclick="
                    openLessonVideoChapter(
                        '${escapeQuestionHTML(chapterId)}',
                        '${escapeQuestionHTML(chapterTitle)}',
                        '${escapeQuestionHTML(lessonKey)}',
                        '${escapeQuestionHTML(lessonName)}'
                    )
                "
            >

                <h3>
                    ${escapeQuestionHTML(chapterTitle)}
                </h3>

                <p>
                    برای مشاهده فیلم آموزشی وارد شوید
                </p>

            </div>
        `;
    }

    if (!cardsHTML) {

        cardsHTML = `
            <div style="
                text-align:center;
                padding:40px;
                color:#777;
            ">
                برای این کتاب درسی، فصلی ثبت نشده است.
            </div>
        `;

    }

    container.innerHTML = `

        <div style="
            max-width:1100px;
            margin:40px auto;
            padding:20px;
        ">

            <button
                type="button"
                onclick="
                    openLessonVideosBack(
                        '${escapeQuestionHTML(lessonKey)}',
                        '${escapeQuestionHTML(lessonName)}'
                    )
                "
                style="
                    padding:10px 18px;
                    border:none;
                    border-radius:10px;
                    cursor:pointer;
                    font-weight:700;
                    margin-bottom:25px;
                "
            >
                ← بازگشت
            </button>

            <h2 style="
                text-align:center;
                margin-bottom:30px;
            ">
                فیلم‌های آموزشی ${escapeQuestionHTML(lessonName)}
            </h2>

            <div
                class="lesson-questions-grid"
            >
                ${cardsHTML}
            </div>

        </div>
    `;
}

function openLessonVideosBack(lessonId, lessonName) {

    if (typeof openLessonDetail === 'function') {
        openLessonDetail(
            lessonId,
            lessonName
        );
        return;
    }

    if (typeof showLessonDetail === 'function') {
        showLessonDetail(
            lessonId,
            lessonName
        );
        return;
    }

    location.reload();
}

function openLessonVideoChapter(
    chapterId,
    chapterTitle,
    parentLessonId,
    parentLessonName
) {

    const container =
    document.getElementById('mainAppContent');

    if (!container) {
        return;
    }

    state.currentView = 'lesson-video-chapter';

    container.innerHTML = `

        <div style="
            max-width:1000px;
            margin:40px auto;
            padding:20px;
        ">

            <button
                type="button"
                onclick="
                    openLessonVideos(
                        '${escapeQuestionHTML(parentLessonId)}',
                        '${escapeQuestionHTML(parentLessonName)}'
                    )
                "
                style="
                    padding:10px 18px;
                    border:none;
                    border-radius:10px;
                    cursor:pointer;
                    font-weight:700;
                    margin-bottom:25px;
                "
            >
                ← بازگشت به فیلم‌ها
            </button>

            <h2 style="
                text-align:center;
                margin-bottom:30px;
            ">
                ${escapeQuestionHTML(chapterTitle)}
            </h2>

            <div style="
                text-align:center;
                padding:50px 20px;
                border-radius:18px;
                background:#f8fafc;
            ">

                <div style="
                    font-size:55px;
                    margin-bottom:15px;
                ">
                    🎬
                </div>

                <h3>
                    ${escapeQuestionHTML(chapterTitle)}
                </h3>

                <p ${videoUrl ? `
    <div style="
        width:100%;
        max-width:900px;
        margin:20px auto;
        background:#000;
        border-radius:16px;
        overflow:hidden;
    ">
        <iframe
            src="${videoUrl}"
            title="${escapeQuestionHTML(chapterTitle)}"
            allowfullscreen
            style="
                display:block;
                width:100%;
                aspect-ratio:16/9;
                border:0;
            "
        ></iframe>
    </div>
` : `
    <p style="
        margin-top:12px;
        color:var(--text-muted);
    ">
        فیلم آموزشی این جلسه هنوز توسط مدیر ثبت نشده است.
    </p>
`}
                </p>

            </div>

        </div>
    `;
}

function lessonContentPage(lessonName, lessonId) {
    const safeName = escapeQuestionHTML(lessonName);
    const safeId = escapeQuestionHTML(lessonId);
    return `
      <section class="glass-card fade-in-up atrak-library-entry" dir="rtl">
        <div class="atrak-library-entry-copy">
          <span class="atrak-library-entry-kicker">ATRAK SUBJECT LIBRARY</span>
          <h2>کتابخانهٔ ${safeName}</h2>
          <p>تمام محتوای آموزشی این درس در یک فضای یکپارچه و قابل جست‌وجو.</p>
        </div>
        <button type="button" class="atrak-library-entry-button" onclick="openAtrakSubjectLibrary('${safeId}','${safeName}')">ورود به کتابخانه <span aria-hidden="true">←</span></button>
      </section>`;
}
function promptAdminLogin() {
            if (state.isAdmin) {
                supabaseAdminSignOut();
            } else {
                const emailInput = document.getElementById('adminEmailInput');
                const passwordInput = document.getElementById('adminPasswordInput');
                const error = document.getElementById('adminCodeError');
                if (emailInput) emailInput.value = '';
                if (passwordInput) passwordInput.value = '';
                if (error) { error.style.display = 'none'; error.textContent = 'ایمیل یا رمز عبور نامعتبر است.'; }
                openModal('adminLoginModal');
                setTimeout(() => emailInput?.focus(), 70);
            }
        }

async function atrakFetchJsonWithTimeout(url, options, timeoutMs, operationLabel) {
    const label = String(operationLabel || 'درخواست آنلاین');
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const requestOptions = Object.assign({}, options || {});
    if (controller) requestOptions.signal = controller.signal;

    let timedOut = false;
    let timeoutId = 0;
    const timeoutPromise = new Promise(function (_, reject) {
        timeoutId = window.setTimeout(function () {
            timedOut = true;
            if (controller) {
                try { controller.abort(); } catch (ignore) {}
            }
            reject(new Error('ATRAK_REQUEST_TIMEOUT'));
        }, Math.max(1000, Number(timeoutMs) || 18000));
    });

    try {
        const response = await Promise.race([fetch(url, requestOptions), timeoutPromise]);
        const bodyText = await Promise.race([response.text(), timeoutPromise]);
        let data = null;
        if (bodyText && bodyText.trim()) {
            try {
                data = JSON.parse(bodyText);
            } catch (parseError) {
                throw new Error('ATRAK_RESPONSE_INVALID');
            }
        }
        return { response: response, data: data, bodyText: bodyText || '' };
    } catch (error) {
        const rawMessage = String(error && (error.message || error.name) || '');
        if (timedOut || rawMessage === 'ATRAK_REQUEST_TIMEOUT' || (error && error.name === 'AbortError')) {
            throw new Error('پاسخ «' + label + '» به‌دلیل کندی یا ناپایداری اینترنت در زمان مناسب دریافت نشد. هنوز نمی‌توان درباره وضعیت ثبت اطلاعات یا دسترسی نتیجه‌گیری کرد؛ این پیام به معنی ثبت‌نشدن حساب نیست. اتصال اینترنت را بررسی کن و دوباره تلاش کن.');
        }
        if (rawMessage === 'ATRAK_RESPONSE_INVALID') {
            throw new Error('پاسخ سرور برای «' + label + '» کامل یا قابل‌خواندن دریافت نشد. وضعیت درخواست هنوز مشخص نیست و این خطا به معنی ثبت‌نشدن حساب یا اطلاعات نیست. اتصال اینترنت را بررسی کن و دوباره تلاش کن.');
        }
        if (/Failed to fetch|NetworkError|network request failed|load failed|fetch failed/i.test(rawMessage)) {
            throw new Error('ارتباط اینترنت برای «' + label + '» پایدار نبود و پاسخ سرور کامل دریافت نشد. وضعیت ثبت اطلاعات هنوز مشخص نیست؛ لطفاً اتصال اینترنت را بررسی کن و دوباره تلاش کن.');
        }
        throw error;
    } finally {
        if (timeoutId) window.clearTimeout(timeoutId);
    }
}

async function verifySupabaseAdminMembership(userId, accessToken) {
    if (!userId || !accessToken || !isCloudStorageConfigured()) {
        throw new Error('امکان تأیید دسترسی مدیریت وجود ندارد.');
    }

    const result = await atrakFetchJsonWithTimeout(
        SUPABASE_URL + '/rest/v1/admins?user_id=eq.' +
        encodeURIComponent(userId) + '&select=user_id&limit=1',
        {
            headers: {
                apikey: SUPABASE_ANON_KEY,
                Authorization: 'Bearer ' + accessToken
            },
            cache: 'no-store'
        },
        18000,
        'بررسی دسترسی مدیریت'
    );
    const response = result.response;
    const rows = result.data;

    if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
            throw new Error('دسترسی مدیریت این حساب تأیید نشد. اگر مطمئن هستی حساب مدیر است، بعداً دوباره تلاش کن یا با پشتیبانی مدرسه تماس بگیر.');
        }
        if (response.status === 408 || response.status === 429 || response.status >= 500) {
            throw new Error('سامانه برای بررسی دسترسی مدیریت پاسخ کامل نداد. وضعیت حساب هنوز مشخص نیست و این خطا به معنی ثبت‌نشدن حساب نیست. اینترنت را بررسی کن و کمی بعد دوباره تلاش کن.');
        }
        throw new Error('بررسی دسترسی مدیریت از سوی سامانه تکمیل نشد. لطفاً اتصال اینترنت را بررسی کن و دوباره تلاش کن.');
    }

    if (!Array.isArray(rows)) {
        throw new Error('پاسخ سرور برای بررسی دسترسی معتبر نبود. وضعیت حساب هنوز مشخص نیست؛ این پیام به معنی ثبت‌نشدن حساب نیست. اتصال اینترنت را بررسی کن و دوباره تلاش کن.');
    }

    if (rows.length === 0) {
        throw new Error('این حساب در فهرست مدیران سایت ثبت نشده است.');
    }
    if (rows.length !== 1 || rows[0]?.user_id !== userId) {
        throw new Error('اطلاعات دسترسی این حساب با پاسخ سامانه مطابقت ندارد. لطفاً دوباره تلاش کن یا با پشتیبانی مدرسه تماس بگیر.');
    }
    return true;
}

async function supabaseAdminSignIn(email, password) {
    if (!isCloudStorageConfigured()) {
        throw new Error('اتصال Supabase تنظیم نشده است.');
    }

    const result = await atrakFetchJsonWithTimeout(
        SUPABASE_URL + '/auth/v1/token?grant_type=password',
        {
            method: 'POST',
            headers: {
                apikey: SUPABASE_ANON_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email: email, password: password })
        },
        18000,
        'ورود به پنل مدیریت'
    );

    const response = result.response;
    const data = result.data;

    if (!response.ok || !data?.access_token || !data?.user?.id) {
        if ((response.status === 400 || response.status === 401) && data) {
            throw new Error(
                data.error_description || data.msg ||
                'ایمیل یا رمز عبور اشتباه است.'
            );
        }
        if (response.status === 408 || response.status === 429 || response.status >= 500) {
            throw new Error('سرویس ورود مدیریت در حال حاضر پاسخ کامل نمی‌دهد. هنوز درباره درستی اطلاعات ورود نمی‌توان نتیجه‌گیری کرد؛ اینترنت را بررسی کن و کمی بعد دوباره تلاش کن.');
        }
        throw new Error('پاسخ سرویس ورود کامل دریافت نشد. این خطا به معنی اشتباه‌بودن ایمیل یا رمز عبور نیست؛ اتصال اینترنت را بررسی کن و دوباره تلاش کن.');
    }

    const accessToken = data.access_token;
    try {
        // ورود تنها پس از تأیید رکورد admins موفق محسوب می‌شود.
        await verifySupabaseAdminMembership(data.user.id, accessToken);
    } catch (error) {
        try { await fetch(SUPABASE_URL + '/auth/v1/logout', {
            method: 'POST',
            headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + accessToken }
        }); } catch (ignore) {}
        atrakAdminAccessToken = '';
        try { sessionStorage.removeItem('atrak_admin_access_token'); } catch (ignore) {}
        throw error;
    }

    // توکن پیش از تأیید عضویت در فهرست مدیران ذخیره نمی‌شود.
    atrakAdminAccessToken = accessToken;
    try { sessionStorage.setItem('atrak_admin_access_token', accessToken); } catch (e) {}
    return data.user;
}

async function checkAdminCode() {
            const emailInput = document.getElementById('adminEmailInput');
            const passwordInput = document.getElementById('adminPasswordInput');
            const error = document.getElementById('adminCodeError');
            const button = document.querySelector('#adminLoginModal .admin-auth-submit');
            const email = String(emailInput?.value || '').trim();
            const password = String(passwordInput?.value || '');
            if (!email || !password) {
                if (error) { error.textContent = 'ایمیل و رمز عبور را وارد کنید.'; error.style.display = 'block'; }
                return;
            }
            if (button) { button.disabled = true; button.textContent = 'در حال ورود...'; }
            if (error) error.style.display = 'none';
            try {
                await supabaseAdminSignIn(email, password);
                if (passwordInput) passwordInput.value = '';
                closeModal('adminLoginModal');
                toggleAdmin(true);
            } catch (err) {
                if (error) { error.textContent = err?.message || 'ورود ناموفق بود.'; error.style.display = 'block'; }
            } finally {
                if (button) { button.disabled = false; button.innerHTML = 'ورود امن به مدیریت <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';  }
            }
        }

async function supabaseAdminSignOut() {
            const token = atrakAdminAccessToken;
            atrakAdminAccessToken = '';
            try { sessionStorage.removeItem('atrak_admin_access_token'); } catch (e) {}
            if (token && isCloudStorageConfigured()) {
                try {
                    await fetch(SUPABASE_URL + '/auth/v1/logout', {
                        method: 'POST',
                        headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token }
                    });
                } catch (e) {}
            }
            toggleAdmin(false);
        }

async function restoreSupabaseAdminSession() {
            let token = '';
            try { token = sessionStorage.getItem('atrak_admin_access_token') || ''; } catch (e) {}
            if (!token) return;
            try {
                const response = await fetch(SUPABASE_URL + '/auth/v1/user', {
                    headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token }
                });
                const user = response.ok ? await response.json() : null;
                if (!user?.id) throw new Error('session');
                await verifySupabaseAdminMembership(user.id, token);
                atrakAdminAccessToken = token;
                toggleAdmin(true);
            } catch (e) {
                atrakAdminAccessToken = '';
                try { sessionStorage.removeItem('atrak_admin_access_token'); } catch (ignore) {}
            }
        }

function preserveDynamicPositionsDuringAdminToggle() {
    /*
     * در نسخه نهایی، خود نوار مدیریت fixed است و دیگر layout صفحه را جابه‌جا نمی‌کند.
     * فقط مختصات ذخیره‌شده فعلی عناصر را قبل از تغییر حالت ثبت می‌کنیم.
     */
    try {
        const all = getAtrakDynamicElements();
        const byId = new Map(all.map(item => [item.id, item]));
        document.querySelectorAll('.atrak-dynamic-item[data-id]').forEach(el => {
            const item = byId.get(el.dataset.id);
            if (!item) return;
            const left = parseFloat(el.style.left);
            const top = parseFloat(el.style.top);
            const width = parseFloat(el.style.width);
            const height = parseFloat(el.style.height);
            if (Number.isFinite(left)) item.x = left;
            if (Number.isFinite(top)) item.y = top;
            if (Number.isFinite(width)) item.w = width;
            if (Number.isFinite(height)) item.h = height;
        });
        localStorage.setItem(ATRAK_DYNAMIC_STORAGE_KEY, JSON.stringify(all));
    } catch (e) {
        console.warn('ثبت موقعیت عناصر قبل از تغییر حالت مدیریت انجام نشد:', e);
    }
}

function restoreDynamicPositionsAfterAdminToggle() {
    /*
     * چون layout دیگر با نمایش/مخفی شدن نوار مدیریت تغییر نمی‌کند،
     * تنها از داده ذخیره‌شده دوباره render می‌کنیم؛ هیچ y جدیدی محاسبه نمی‌شود.
     */
    requestAnimationFrame(() => renderAtrakDynamicElements());
}

function toggleAdmin(status) {

    // قبل از خروج، مختصات ظاهری عناصر را نگه می‌داریم تا
    // حذف نوار مدیریت یا حذف contenteditable باعث جابه‌جایی آیکون نشود.
    if (!status) {
        preserveDynamicPositionsDuringAdminToggle();
    }

    // هر دو متغیر باید با هم هماهنگ باشند
    state.isAdmin = status === true;
    isAdminMode = state.isAdmin;

    if (typeof updateAtrakNewsAdminButton === 'function') {
        updateAtrakNewsAdminButton();
    }

    if (typeof refreshAtrakHonors === 'function') {
        refreshAtrakHonors();
    }

    if (status) {

        document.body.classList.add('admin-mode');

        enableAdminEditableFields();

        // نمایش دکمه‌های حذف آیکون
        document.querySelectorAll('.icon-delete-btn').forEach(btn => {
            btn.style.display = 'block';
        });

        // خیلی مهم:
        // وضعیت آیکون‌های ذخیره‌شده دوباره اعمال شود
        restoreIcons();

        alert('حالت مدیریت فعال شد.');

    } else {

        document.body.classList.remove('admin-mode');

        disableAdminEditableFields();

        // مخفی کردن دکمه‌های حذف آیکون
        document.querySelectorAll('.icon-delete-btn').forEach(btn => {
            btn.style.display = 'none';
        });

        // وضعیت ذخیره‌شده آیکون‌ها حفظ شود
        restoreIcons();

        // مختصات عناصر افزوده‌شده را بعد از تغییر چیدمان دوباره تثبیت کن.
        requestAnimationFrame(function () {
            requestAnimationFrame(restoreDynamicPositionsAfterAdminToggle);
        });
    }
}

function enableAdminEditableFields() {

    const textTags = [
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'h6',
        'p',
        'span',
        'div',
        'a',
        'button',
        'label',
        'li',
        'strong',
        'b',
        'small',
        'em',
        'td',
        'th',
        'caption',
        'figcaption'
    ];

    const selector = textTags.join(',');

    document.querySelectorAll(selector).forEach((el, index) => {

        /* لینک‌های تلفن باید همیشه قابل کلیک بمانند؛ وارد ویرایشگر متنی نشوند. */
        if (el.matches('.header-phone-link, .footer-phone-link') ||
            el.closest('.header-phone-link, .footer-phone-link')) {
            return;
        }

        /* عناصر مدیریتی خود پنل قابل ویرایش نباشند */
        if (
            el.closest('#adminBanner') ||
            el.closest('#adminLoginModal') ||
            el.closest('#questionAdminModal') ||
            el.closest('#questionEditorModal') ||
            el.closest('#iconPickerModal')
        ) {
            return;
        }

        /* عناصر بدون متن واقعی رد شوند */
        const text = el.innerText
            ? el.innerText.trim()
            : '';

        if (!text) {
            return;
        }

        /*
         * اگر قبلاً data-editable دارد،
         * همان شناسه اصلی خودش حفظ شود.
         */
        if (el.closest('[data-editable]') && !el.hasAttribute('data-editable')) {
            return;
        }

        if (!el.hasAttribute('data-editable')) {
            if (el.children.length > 0) {
                return;
            }

            /*
             * ساخت شناسه پایدار برای متن‌های جدید
             */
            const currentView =
                typeof state !== 'undefined' &&
                state.currentView
                    ? state.currentView
                    : 'default';

            const currentLesson =
    (window.currentLessonId || '') +
    (state.currentView === 'question-chapter' && window.currentQuestionChapterId
        ? '-' + window.currentQuestionChapterId
        : '');
            /*
             * مسیر عنصر در DOM
             */
            let path = '';
            let node = el;

            while (
                node &&
                node !== document.body
            ) {

                let parent = node.parentElement;

                if (!parent) {
                    break;
                }

                const children =
                    Array.from(parent.children);

                const position =
                    children.indexOf(node);

                path =
                    node.tagName.toLowerCase() +
                    '-' +
                    position +
                    '/' +
                    path;

                node = parent;
            }

            /*
             * تبدیل شناسه به مقدار امن
             */
            const safeId =
                'auto-text-' +
                currentView +
                '-' +
                currentLesson +
                '-' +
                path
                    .replace(/[^a-zA-Z0-9_-]/g, '_');

            el.setAttribute(
                'data-editable',
                safeId
            );
        }

        /* فعال کردن ویرایش */
        el.setAttribute(
            'contenteditable',
            'true'
        );

        /* جلوگیری از اجرای لینک‌ها و دکمه‌ها هنگام ویرایش */
        if (!el.dataset.adminEditBound) {

            el.addEventListener(
                'focus',
                function () {

                    activeEditableElement = this;

                    updateFontSizeInput();
                }
            );

            el.addEventListener(
                'click',
                function (event) {

                    if (
                        document.body.classList.contains(
                            'admin-mode'
                        )
                    ) {

                        activeEditableElement = this;

                        updateFontSizeInput();

                        /*
                         * اگر در حال ویرایش متن هستیم،
                         * اجرای عملیات اصلی دکمه/لینک متوقف شود.
                         */
                        if (
                            this.tagName === 'BUTTON' ||
                            this.tagName === 'A'
                        ) {
                            event.preventDefault();
                            event.stopPropagation();
                        }
                    }
                },
                true
            );

            el.addEventListener(
                'keydown',
                function (event) {

                    /*
                     * جلوگیری از Enterهای بی‌نهایت
                     * داخل متن‌های تک‌خطی
                     */
                    if (
                        event.key === 'Enter' &&
                        (
                            this.tagName === 'BUTTON' ||
                            this.tagName === 'A' ||
                            this.tagName === 'SPAN'
                        )
                    ) {
                        event.preventDefault();
                    }
                }
            );

            el.addEventListener(
                'input',
                function () {
                    saveAllEdits(false);
                }
            );

            el.dataset.adminEditBound = 'true';
        }
    });

    /*
     * بعد از شناسایی متن‌های جدید،
     * تغییرات ذخیره‌شده روی آنها اعمال شود.
     */
    loadSavedEdits();
}

function disableAdminEditableFields() {
            document.querySelectorAll('[data-editable]').forEach(el => {
                el.removeAttribute('contenteditable');
            });
        }

function applyColorToActiveElement(color) {

    if (!activeEditableElement) {

        alert(
            'لطفاً ابتدا روی متن مورد نظر کلیک کنید.'
        );

        return;
    }

    // اعمال رنگ به متن
    activeEditableElement.style.color = color;
    saveAllEdits(false);

    // هماهنگ کردن رنگ‌پیکر
    const picker =
        document.getElementById(
            'adminColorPicker'
        );

    if (picker) {
        picker.value = color;
    }

}

function getActiveTextSize() {
    if (!activeEditableElement) {
        return 16;
    }

    const computedSize = window.getComputedStyle(activeEditableElement).fontSize;
    const size = parseFloat(computedSize);

    return Number.isFinite(size) ? size : 16;
}

function updateFontSizeInput() {
    const input = document.getElementById('adminFontSizeInput');

    if (!input) return;

    if (!activeEditableElement) {
        input.value = 16;
        return;
    }

    input.value = Math.round(getActiveTextSize());
}

function setActiveTextSize(value) {
    if (!activeEditableElement) {
        alert('لطفاً ابتدا روی متن مورد نظر کلیک کنید.');
        return;
    }

    let size = parseFloat(value);

    if (!Number.isFinite(size)) {
        size = 16;
    }

    // محدود کردن اندازه بین 8 تا 72 پیکسل
    size = Math.max(8, Math.min(72, size));

    activeEditableElement.style.fontSize = size + 'px';
    const textId = activeEditableElement.getAttribute('data-editable');
    if (textId) {
        let edits = {};
        try {
            edits = JSON.parse(localStorage.getItem('atrak_saved_edits') || '{}');
        } catch (e) {
            edits = {};
        }
        edits[textId] = edits[textId] || {};
        edits[textId].html = activeEditableElement.innerHTML;
        edits[textId].fontSize = size + 'px';
        edits[textId].color = activeEditableElement.style.color || '';
        localStorage.setItem('atrak_saved_edits', JSON.stringify(edits));
        syncStateToCloud();
    }

    const input = document.getElementById('adminFontSizeInput');

    if (input) {
        input.value = size;
    }
}

function changeActiveTextSize(amount) {
    if (!activeEditableElement) {
        alert('لطفاً ابتدا روی متن مورد نظر کلیک کنید.');
        return;
    }

    const currentSize = getActiveTextSize();

    setActiveTextSize(currentSize + amount);
}

function applyColorToSelectedIcon(color) {
    if (!color || !targetIconSvgElement) {
        alert('ابتدا روی یک آیکون کلیک کنید.');
        return;
    }
    targetIconSvgElement.style.stroke = color;
    targetIconSvgElement.style.color = color;
    let icons = {};
    try { icons = JSON.parse(localStorage.getItem('atrak_saved_icons') || '{}') || {}; } catch(e) { icons = {}; }
    const key = getIconStorageKey(targetIconSvgElement);
    if (key) {
        icons[key] = {
            ...(icons[key] || {}),
            html: targetIconSvgElement.innerHTML,
            hidden: targetIconSvgElement.getAttribute('data-icon-hidden') === 'true' || targetIconSvgElement.style.display === 'none',
            color
        };
        localStorage.setItem('atrak_saved_icons', JSON.stringify(icons));
        syncStateToCloud();
    }
}

function applyIconColorToAll(color) {
    // سازگاری با کدهای قدیمی: دیگر همه آیکون‌ها را هم‌رنگ نمی‌کند.
    applyColorToSelectedIcon(color);
}

function getIconStorageKey(svg) {
    if (!svg || !svg.classList.contains('topic-icon-svg')) {
        return null;
    }

    // 1. اگر آیکون داخل کارت خدمات یا کارت‌های پایه است،
    //    از شناسه عکس یا onclick همان کارت استفاده کن.
    const card = svg.closest('.service-card, .drilldown-card');

    if (card) {
        const img = card.querySelector('img');

        if (img && img.id) {
            return 'icon-card-img-' + img.id;
        }

        const onclickValue = card.getAttribute('onclick');

        if (onclickValue) {
            return 'icon-card-click-' + encodeURIComponent(onclickValue);
        }
    }

    // 2. اگر آیکون کنار یک متن قابل ویرایش است،
    //    از data-editable همان متن استفاده کن.
    const editable =
        svg.parentElement &&
        svg.parentElement.querySelector('[data-editable]');

    if (editable) {
        const editableKey = editable.getAttribute('data-editable');

        if (editableKey) {
            return 'icon-editable-' + editableKey;
        }
    }

    // 3. برای آیکون‌هایی که در کارت یا متن قابل ویرایش نیستند،
    //    یک کلید بر اساس ساختار خود محل آیکون بساز.
    //    این کلید به شماره آیکون در کل صفحه وابسته نیست.
    const parent = svg.parentElement;

    if (parent) {
        const siblings = Array.from(parent.children);
        const position = siblings.indexOf(svg);

        let parentKey = parent.id;

        if (!parentKey) {
            const className =
                typeof parent.className === 'string'
                    ? parent.className.trim().replace(/\s+/g, '-')
                    : '';

            parentKey = className || parent.tagName.toLowerCase();
        }

        return (
            'icon-parent-' +
            (state.currentView || 'home') +
            '-' +
            parentKey +
            '-' +
            position
        );
    }

    return null;
}

function getLegacyIconStorageKey(svg) {
    const directEditable = svg.closest('[data-editable]');
    if (directEditable && directEditable.getAttribute('data-editable')) {
        return 'ed-' + directEditable.getAttribute('data-editable');
    }

    const parent = svg.parentElement;
    const editable = parent && parent.querySelector('[data-editable]');
    if (editable && editable.getAttribute('data-editable')) {
        return 'ed-' + editable.getAttribute('data-editable');
    }

    const card = svg.closest('.service-card, .drilldown-card');
    if (!card) return null;

    const img = card.querySelector('img');
    if (img && img.id) return 'img-' + img.id;

    const cardEditable = card.querySelector('[data-editable]');
    if (cardEditable && cardEditable.getAttribute('data-editable')) {
        return 'ed-' + cardEditable.getAttribute('data-editable');
    }

    const onclickValue = card.getAttribute('onclick');
    return onclickValue ? 'card-' + encodeURIComponent(onclickValue) : null;
}

function saveAllEdits(showMessage = true, syncCloud = true) {

    // ==========================================
    // 0. ثبت دقیق موقعیت و اندازه عناصر قابل افزودن
    //    قبل از ذخیره اصلی سایت
    // ==========================================
    // عناصر افزوده‌شده از سیستم «عناصر» باید دقیقاً در همان
    // مختصات فعلی ذخیره شوند؛ این بخش عمداً به خود عناصر دست نمی‌زند.
    try {
        const dynamicItems = getAtrakDynamicElements();
        const byId = new Map(dynamicItems.map(item => [item.id, item]));
        document.querySelectorAll('.atrak-dynamic-item[data-id]').forEach(el => {
            const id = el.dataset.id;
            const item = byId.get(id);
            if (!item) return;

            // فقط مقادیر واقعی فعلی را ثبت کن؛ هیچ موقعیت جدیدی محاسبه نمی‌شود.
            const left = parseFloat(el.style.left);
            const top = parseFloat(el.style.top);
            const width = parseFloat(el.style.width);
            const height = parseFloat(el.style.height);

            if (Number.isFinite(left)) item.x = Math.max(0, left);
            if (Number.isFinite(top)) item.y = Math.max(0, top);
            if (Number.isFinite(width)) item.w = Math.max(70, width);
            if (Number.isFinite(height)) item.h = Math.max(45, height);
        });
        localStorage.setItem(ATRAK_DYNAMIC_STORAGE_KEY, JSON.stringify(dynamicItems));
    } catch (dynamicSaveError) {
        console.warn('ذخیره موقعیت عناصر انجام نشد:', dynamicSaveError);
    }

    // ==========================================
    // 1. ابتدا اطلاعات قبلی متون رو بخون
    // ==========================================

    let edits = {};

    try {
        edits = JSON.parse(
            localStorage.getItem('atrak_saved_edits') || '{}'
        );
    } catch (e) {
        edits = {};
    }


    // ==========================================
    // 2. ذخیره متون قابل ویرایش
    // ==========================================

    document.querySelectorAll('[data-editable]').forEach(el => {

        const id = el.getAttribute('data-editable');

        if (!id) return;

        if (!edits[id]) {
            edits[id] = {};
        }

        edits[id] = {
            html: el.innerHTML,
            color: el.style.color || '',
            fontSize: el.style.fontSize || ''
        };

    });

    localStorage.setItem('atrak_saved_edits', JSON.stringify(edits));


    // ==========================================
    // 3. خواندن وضعیت قبلی آیکون‌ها
    // ==========================================

    let icons = {};

    try {
        icons = JSON.parse(
            localStorage.getItem('atrak_saved_icons') || '{}'
        );
    } catch (e) {
        icons = {};
    }


    // ==========================================
    // 4. ذخیره آیکون‌ها (با حفظ وضعیت مخفی قبلی)
    // ==========================================

    document.querySelectorAll('.topic-icon-svg').forEach(svg => {

    const key = getIconStorageKey(svg);

    if (!key) {
        console.warn('کلید آیکون پیدا نشد:', svg);
        return;
    }

    // وضعیت واقعی فعلی آیکون را ذخیره کن
    const isHidden =
        svg.getAttribute('data-icon-hidden') === 'true' ||
        svg.style.display === 'none';

    icons[key] = {
        html: svg.innerHTML,
        hidden: isHidden,
        color: svg.style.stroke || svg.style.color || ''
    };

});

    localStorage.setItem('atrak_saved_icons', JSON.stringify(icons));


    const cloudSave =
        syncCloud &&
        typeof state !== 'undefined' &&
        state &&
        state.isAdmin === true
            ? Promise.resolve(syncStateToCloud())
            : Promise.resolve();

    if (showMessage) {
        cloudSave.then(() => {
            alert('تمامی تغییرات با موفقیت ذخیره شدند!');
        });
    }

    return cloudSave;
}

function loadSavedEdits() {

    // =========================
    // بازیابی تغییرات متن‌ها
    // =========================

    const saved = localStorage.getItem('atrak_saved_edits');

    if (saved) {

        try {

            const edits = JSON.parse(saved);

            // نسخه‌های قبلی کل لیست مزایا را با یک کلید ذخیره می‌کردند.
            // آن HTML قدیمی نباید ساختار تایم‌لاین جدید را جایگزین کند؛
            // فقط عنوان و توضیح هر مرحله را به کلیدهای مستقل منتقل می‌کنیم.
            if (edits['advantages-text'] && typeof edits['advantages-text'].html === 'string') {
                const legacyBox = document.createElement('div');
                legacyBox.innerHTML = edits['advantages-text'].html;
                const legacySteps = legacyBox.querySelectorAll('.atrak-advantage-step');
                legacySteps.forEach((step, index) => {
                    const number = index + 1;
                    const title = step.querySelector('h3');
                    const description = step.querySelector('p');
                    const titleKey = 'advantage-' + number + '-title';
                    const descriptionKey = 'advantage-' + number + '-description';
                    if (title && !edits[titleKey]) edits[titleKey] = { html: title.innerHTML };
                    if (description && !edits[descriptionKey]) edits[descriptionKey] = { html: description.innerHTML };
                });
                delete edits['advantages-text'];
                try { localStorage.setItem('atrak_saved_edits', JSON.stringify(edits)); } catch (e) {}
            }

            Object.keys(edits).forEach(id => {

                const el = document.querySelector(
                    `[data-editable="${id}"]`
                );

                if (!el) return;

                // متن ذخیره شده
                if (edits[id].html !== undefined) {
                    el.innerHTML = edits[id].html;
                }

                // رنگ متن
                if (edits[id].color) {
                    el.style.color = edits[id].color;
                }

                // اندازه متن
                if (edits[id].fontSize) {
                    el.style.fontSize = edits[id].fontSize;
                }

            });

        } catch (e) {

            console.log(
                'خطا در بازیابی تنظیمات متن:',
                e
            );

        }

    }


    // =========================
    // بازیابی رنگ آیکون‌ها
    // =========================



    // =========================
    // هماهنگ کردن رنگ متن فعال
    // =========================

    if (activeEditableElement) {

        const color =
            activeEditableElement.style.color;

        const colorPicker =
            document.getElementById(
                'adminColorPicker'
            );

        if (colorPicker && color) {
            colorPicker.value = color;
        }

    }

}

function loadSavedImages() {
    const savedImages = localStorage.getItem('atrak_saved_images');
    if (!savedImages) return;

    try {
        const images = JSON.parse(savedImages);
        Object.keys(images).forEach(imageId => {
            // Restore all five announcement media items as well as other saved site images.
            if (images[imageId]) atrakApplyMedia(imageId, images[imageId]);
        });
    } catch (e) {
        console.log('خطا در بازیابی تصاویر:', e);
    }
}

function generate100IconsList() {
            const container = document.getElementById('iconGridContainer');
            if (!container) return;
            container.innerHTML = '';

            iconLibrary100.forEach((svgInner, idx) => {
                const box = document.createElement('div');
                box.style.cssText = 'display:flex; align-items:center; justify-content:center; padding:10px; background:var(--card-bg); border:1px solid var(--card-border); border-radius:8px; cursor:pointer; transition:all 0.2s;';
               box.innerHTML = `<svg class="icon-library-preview" style="margin:0; width:28px; height:28px;" viewBox="0 0 24 24">${svgInner}</svg>`;
                box.onclick = () => selectIconForTarget(svgInner);
                box.onmouseover = () => box.style.background = 'var(--card-hover-bg)';
                box.onmouseout = () => box.style.background = 'var(--card-bg)';
                container.appendChild(box);
            });
        }

function openIconPicker(e, targetSvg) {
            e.stopPropagation();
            
            // اگه حالت مدیریت نیست، کاری نکن
            if (!state.isAdmin) {
                return;
            }
            
            targetIconSvgElement = targetSvg;
            openModal('iconPickerModal');
        }

function selectIconForTarget(svgInner) {
            if (targetIconSvgElement) {
                targetIconSvgElement.innerHTML = svgInner;
                    saveIconState(targetIconSvgElement);
            }
            closeModal('iconPickerModal');
        }

function atrakIsVideoSrc(src) {
    return /^data:video\//i.test(src) ||
           /\.(mp4|webm|ogg|mov|m4v)(\?|#|$)/i.test(src);
}

function atrakApplyMedia(id, src) {
    const el = document.getElementById(id);
    if (!el || !src) return;

    const wantVideo = atrakIsVideoSrc(src);
    const isVideo = el.tagName === 'VIDEO';

    if (wantVideo === isVideo) {
        el.src = src;
        return;
    }

    const n = document.createElement(wantVideo ? 'video' : 'img');
    n.id = el.id;
    n.className = el.className;
    n.setAttribute('style', el.getAttribute('style') || '');
    n.dataset.alt = el.getAttribute('alt') || el.dataset.alt || '';

    if (wantVideo) {
        n.muted = true;
        n.defaultMuted = true;
        n.autoplay = true;
        n.loop = true;
        n.playsInline = true;
        n.controls = true;
        n.preload = 'metadata';
    } else {
        n.alt = n.dataset.alt;
        n.decoding = 'async';
        n.loading = 'lazy';
    }

    n.src = src;
    el.replaceWith(n);
}

async function atrakUploadMedia(file, imageId) {
    const ext = ((file.name.split('.').pop() || 'bin').toLowerCase())
        .replace(/[^a-z0-9]/g, '') || 'bin';
    const path = `${imageId}-${Date.now()}.${ext}`;

    const headers = getSupabaseWriteHeaders();
    delete headers.Prefer;
    headers['Content-Type'] = file.type || 'application/octet-stream';
    headers['x-upsert'] = 'true';

    const res = await fetch(
        `${SUPABASE_URL}/storage/v1/object/site-media/${path}`,
        { method: 'POST', headers, body: file }
    );

    if (!res.ok) {
        const details = await res.text().catch(() => '');
        throw new Error(`${res.status} ${details}`);
    }

    return `${SUPABASE_URL}/storage/v1/object/public/site-media/${path}`;
}

function atrakCompressImage(file, maxW = 1600, quality = 0.85) {
    return new Promise((resolve) => {
        if (!file.type.startsWith('image/') ||
            file.type === 'image/gif' ||
            file.type === 'image/svg+xml') {
            return resolve(file);
        }
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            const scale = Math.min(1, maxW / img.width);
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            canvas.toBlob((blob) => {
                if (!blob || blob.size >= file.size) return resolve(file);
                const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
                resolve(new File([blob], name, { type: 'image/jpeg' }));
            }, 'image/jpeg', quality);
        };
        img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
        img.src = url;
    });
}

function triggerImageUpload(imageId) {
    if (!state.isAdmin) return;

    let uploader = document.getElementById('globalImageUploader');
    if (!uploader) {
        uploader = document.createElement('input');
        uploader.type = 'file';
        uploader.id = 'globalImageUploader';
        uploader.accept = 'image/*,video/*';
        uploader.style.display = 'none';
        document.body.appendChild(uploader);
    }

    uploader.onchange = async (evt) => {
        const original = evt.target.files[0];
        uploader.value = '';
        if (!original) return;

        try {
            const file = await atrakCompressImage(original);
            const url = await atrakUploadMedia(file, imageId);

            // فقط لینک کوتاه در localStorage ذخیره می‌شود، نه خود فایل
            let savedImages = {};
            try {
                savedImages = JSON.parse(localStorage.getItem('atrak_saved_images') || '{}');
            } catch (err) { savedImages = {}; }

            savedImages[imageId] = url;

            try {
                localStorage.setItem('atrak_saved_images', JSON.stringify(savedImages));
            } catch (err) {
                alert('حافظهٔ مرورگر از عکس‌های قدیمی پر شده است. ابتدا کد انتقال عکس‌های قدیمی را اجرا کنید.');
                return;
            }

            atrakApplyMedia(imageId, url);
            syncStateToCloud();
        } catch (err) {
            console.error('خطا در آپلود:', err);
            alert('آپلود انجام نشد.\n' + err.message);
        }
    };

    uploader.click();
}

;
/* js/main-functions-08-student-chat-carousel.js */
/*
 * Automatically split from js/main.js.
 * Top-level function declarations are preloaded to preserve classic-script hoisting.
 * Keep these files in the order defined by index.html.
 */

/*
 * حساب اختصاصی دانش‌آموزان اترک
 * هویت و نام هر دانش‌آموز در Supabase Auth (user_metadata) ذخیره می‌شود؛
 * localStorage صرفاً یک snapshot برای نمایش سریع نام حساب فعال است.
 */
function getStudentAuthClient() {
    if (window.__atrakStudentAuthClient) return window.__atrakStudentAuthClient;

    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
        throw new Error('کتابخانهٔ احراز هویت بارگذاری نشده است.');
    }

    const projectUrl = (typeof SUPABASE_URL !== 'undefined') ? SUPABASE_URL : '';
    const publishableKey = (typeof SUPABASE_ANON_KEY !== 'undefined') ? SUPABASE_ANON_KEY : '';
    if (!projectUrl || !publishableKey) {
        throw new Error('تنظیمات اتصال حساب‌های دانش‌آموزی کامل نیست.');
    }

    window.__atrakStudentAuthClient = window.supabase.createClient(
        projectUrl,
        publishableKey,
        {
            auth: {
                storageKey: 'atrak-student-auth-v1',
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: false
            }
        }
    );
    return window.__atrakStudentAuthClient;
}

function normalizeStudentUsername(value) {
    return String(value || '')
        .normalize('NFKC')
        .replace(/[\u064A]/g, '\u06cc')
        .replace(/[\u0643]/g, '\u06a9')
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase();
}

async function getStudentAuthEmail(username) {
    // الگوریتم هش عمداً مستقل از Web Crypto است تا نام کاربری در file:// و HTTPS
    // دقیقاً به یک شناسه تبدیل شود و کاربر بعداً حساب خودش را از دست ندهد.
    const normalized = normalizeStudentUsername(username);
    const seeds = [2166136261, 2246822519, 3266489917, 668265263];
    const hashes = seeds.map(function (seed, index) {
        let h = seed >>> 0;
        for (let i = 0; i < normalized.length; i++) {
            h ^= normalized.charCodeAt(i) + index * 17;
            h = Math.imul(h, 16777619) >>> 0;
            h ^= h >>> 13;
        }
        return h.toString(16).padStart(8, '0');
    });
    const digest = hashes.join('');
    // آدرس مصنوعی فقط برای شناسهٔ داخلی Supabase Auth است و ایمیل واقعی نیست.
    return 'student-' + digest + '@accounts.atrak.invalid';
}

function atrakIsNationalIdLike(value) {
    const digits = String(value == null ? '' : value)
        .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0))
        .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
        .replace(/[^0-9]/g, '');
    return /^\d{10}$/.test(digits);
}

function getStudentSession() {
    try {
        const raw = localStorage.getItem(STUDENT_LOGIN_STORAGE_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (!data || !data.userId || typeof data.username !== 'string' || !data.username.trim()) {
            return null;
        }

        // مهاجرت خودکار snapshotهای قدیمی: اگر username کد ملی بوده،
        // آن را از حافظهٔ محلی حذف و فقط نام نمایشی را نگه می‌داریم.
        const storedName = String(data.fullName || '').trim();
        const rawUsername = String(data.username || '').trim();
        const fullName = (storedName && !atrakIsNationalIdLike(storedName))
            ? storedName
            : (!atrakIsNationalIdLike(rawUsername) ? rawUsername : 'دانش‌آموز');
        const safeName = fullName || 'دانش‌آموز';
        const profile = {
            userId: String(data.userId),
            username: safeName,
            fullName: safeName,
            savedAt: Number(data.savedAt) || Date.now()
        };

        if (rawUsername !== safeName || storedName !== safeName) {
            localStorage.setItem(STUDENT_LOGIN_STORAGE_KEY, JSON.stringify(profile));
        }
        return profile;
    } catch (e) {
        return null;
    }
}

function saveStudentProfileSnapshot(user, fallbackUsername, fallbackFullName) {
    if (!user || !user.id) throw new Error('هویت حساب از سامانه دریافت نشد.');
    const metadata = user.user_metadata || {};

    // هرگز national_id / username دریافتی از فرم ورود را ذخیره نکن.
    // snapshot فقط برای نمایش نام کاربر است؛ اعتبار ورود از Supabase Auth می‌آید.
    const candidateName = String(metadata.full_name || fallbackFullName || '').trim();
    const fullName = candidateName && !atrakIsNationalIdLike(candidateName)
        ? candidateName
        : 'دانش‌آموز';

    const profile = {
        userId: String(user.id),
        username: fullName,
        fullName: fullName,
        savedAt: Date.now()
    };
    localStorage.setItem(STUDENT_LOGIN_STORAGE_KEY, JSON.stringify(profile));
    return profile;
}

function clearStudentProfileSnapshot() {
    try { localStorage.removeItem(STUDENT_LOGIN_STORAGE_KEY); } catch (e) {}
    try { sessionStorage.removeItem('atrak_student_login_v3'); } catch (e) {}
    try { sessionStorage.removeItem('atrak_student_login_v1'); } catch (e) {}
    updateStudentLoginButton();
}

function updateStudentLoginButton() {
    const btn = document.getElementById('studentLoginBtn');
    const label = document.getElementById('studentLoginLabel');
    if (!btn || !label) return;

    const session = getStudentSession();
    if (session) {
        label.textContent = session.fullName || session.username;
        btn.title = 'حساب دانش‌آموز: ' + (session.fullName || session.username) + ' · برای تغییر حساب کلیک کنید';
        btn.dataset.studentName = session.fullName || session.username;
        btn.dataset.studentUsername = session.username;
        btn.classList.add('student-logged-in');
    } else {
        label.textContent = 'ورود';
        btn.title = 'ورود یا ثبت‌نام دانش‌آموز';
        delete btn.dataset.studentName;
        delete btn.dataset.studentUsername;
        btn.classList.remove('student-logged-in');
    }
}

function showStudentAuthError(message) {
    const error = document.getElementById('studentLoginError');
    if (!error) return;
    error.classList.remove('lms-login-success');
    error.textContent = message;
    error.style.display = 'block';
}

function clearStudentAuthError() {
    const error = document.getElementById('studentLoginError');
    if (error) {
        error.textContent = '';
        error.style.display = 'none';
        error.classList.remove('lms-login-success');
    }
}

function setStudentAuthBusy(isBusy, label) {
    const button = document.getElementById('studentLoginSubmit');
    if (!button) return;
    button.disabled = !!isBusy;
    button.setAttribute('aria-busy', isBusy ? 'true' : 'false');
    const span = button.querySelector('span');
    if (span) span.textContent = isBusy ? 'لطفاً صبر کنید…' : (label || (window.__atrakStudentAuthMode === 'register' ? 'ساخت حساب و ورود' : 'ورود به سامانه محتوا'));
}

function setStudentAuthMode(mode) {
    const safeMode = mode === 'register' ? 'register' : 'login';
    window.__atrakStudentAuthMode = safeMode;
    const registerMode = safeMode === 'register';
    const fullNameGroup = document.getElementById('studentFullNameGroup');
    const fullNameInput = document.getElementById('studentFullNameInput');
    const submit = document.getElementById('studentLoginSubmit');
    const heading = document.getElementById('lmsLoginTitle');
    const description = document.querySelector('#studentLoginModal .lms-form-heading p');
    const toggle = document.getElementById('studentAuthModeToggle');
    const usernameLabel = document.querySelector('label[for="studentUsernameInput"]');
    const usernameInput = document.getElementById('studentUsernameInput');

    if (fullNameGroup) fullNameGroup.hidden = !registerMode;
    if (fullNameInput) fullNameInput.required = registerMode;
    if (heading) heading.textContent = registerMode ? 'حساب خودت را بساز' : 'خوش آمدی 👋';
    if (description) description.textContent = registerMode
        ? 'نام و نام کاربری خود را ثبت کن تا پروفایل تو جداگانه نگهداری شود.'
        : 'با نام کاربری حساب خود وارد سامانه محتوا شو.';
    if (usernameLabel) usernameLabel.textContent = 'کد ملی دانش‌آموز';
    if (usernameInput) { usernameInput.type = 'text'; usernameInput.inputMode = 'numeric'; usernameInput.maxLength = 10; usernameInput.placeholder = 'کد ملی ۱۰ رقمی'; usernameInput.autocomplete = 'off'; }
    const passwordInput = document.getElementById('studentPasswordInput');
    if (passwordInput) passwordInput.autocomplete = registerMode ? 'new-password' : 'current-password';
    if (submit) {
        const span = submit.querySelector('span');
        if (span) span.textContent = registerMode ? 'ساخت حساب و ورود' : 'ورود به سامانه محتوا';
        submit.disabled = false;
        submit.setAttribute('aria-busy', 'false');
    }
    if (toggle) toggle.textContent = registerMode ? 'قبلاً حساب ساخته‌ای؟ ورود' : 'حساب نداری؟ ثبت‌نام کن';
    clearStudentAuthError();
}

function toggleStudentAuthMode() {
    setStudentAuthMode(window.__atrakStudentAuthMode === 'register' ? 'login' : 'register');
    const focusTarget = window.__atrakStudentAuthMode === 'register'
        ? document.getElementById('studentFullNameInput')
        : document.getElementById('studentUsernameInput');
    if (focusTarget) focusTarget.focus();
}

async function getStudentFunctionInvokeError(error) {
    // تشخیص خطای شبکه باید پیش از خواندن پیام تابع انجام شود؛
    // پاسخ ناقص یا timeout نباید به‌اشتباه «کد ملی ثبت نشده» تلقی شود.
    const response = error && error.context;
    const status = Number(response && response.status) || 0;
    const original = String(error && (error.message || error.name) || '');
    const isNetworkInterruption = /AbortError|timeout|timed?\s*out|Failed to (?:send|fetch)|NetworkError|network request failed|load failed|fetch failed/i.test(original);

    if (isNetworkInterruption || status === 408 || status === 502 || status === 503 || status === 504) {
        return 'پاسخ سرویس ثبت‌نام به‌دلیل کندی یا ناپایداری اینترنت کامل دریافت نشد. وضعیت حساب هنوز مشخص نیست و این خطا به معنی ثبت‌نشدن کد ملی نیست. اتصال اینترنت را بررسی کن و دوباره تلاش کن.';
    }
    if (status === 429 || status >= 500) {
        return 'سرویس ثبت‌نام موقتاً پاسخ‌گو نیست. هنوز درباره وضعیت حساب نمی‌توان نتیجه‌گیری کرد؛ این پیام به معنی ثبت‌نشدن کد ملی نیست. کمی بعد دوباره تلاش کن.';
    }

    // Supabase's FunctionsHttpError keeps the actual Edge Function response in
    // error.context. Read its JSON body for valid application-level responses.
    try {
        if (response && typeof response.clone === 'function') {
            const payload = await response.clone().json();
            if (payload && typeof payload.message === 'string' && payload.message.trim()) {
                return payload.message.trim();
            }
            if (payload && typeof payload.error === 'string' && payload.error.trim()) {
                return payload.error.trim();
            }
        }
    } catch (readError) {
        console.warn('Could not read student auth function response:', readError);
        return 'پاسخ سرویس ثبت‌نام کامل یا قابل‌خواندن دریافت نشد. وضعیت حساب هنوز مشخص نیست و این پیام به معنی ثبت‌نشدن کد ملی نیست. اینترنت را بررسی کن و دوباره تلاش کن.';
    }

    if (status === 404) {
        return 'سرویس ثبت‌نام دانش‌آموزان در Supabase منتشر نشده یا نام آن درست تنظیم نشده است. مدیر فنی باید تابع student-national-id-auth را منتشر کند.';
    }
    if (status === 401 || status === 403) {
        return 'اجازهٔ ارتباط با سرویس ثبت‌نام صادر نشد. تنظیمات احراز هویت تابع Supabase باید بررسی شود.';
    }

    if (/failed to (send|fetch)|network|load failed|aborterror|timeout|timed?\s*out/i.test(original)) {
        return 'ارتباط با سرویس ثبت‌نام پایدار نبود و پاسخ کامل دریافت نشد. وضعیت حساب هنوز مشخص نیست؛ اینترنت را بررسی کن و دوباره تلاش کن.';
    }
    return original || 'پاسخ سرویس ثبت‌نام دریافت نشد. کمی بعد دوباره تلاش کنید.';
}

function promptStudentLogin() {
    setStudentAuthMode('login');
    const session = getStudentSession();
    const usernameInput = document.getElementById('studentUsernameInput');
    const passwordInput = document.getElementById('studentPasswordInput');
    const logoutBtn = document.getElementById('studentLogoutBtn');

    clearStudentAuthError();
    // کد ملی برای حفظ حریم خصوصی در localStorage نگهداری یا از آن بازیابی نمی‌شود.
    if (usernameInput) usernameInput.value = '';
    if (passwordInput) passwordInput.value = '';
    if (logoutBtn) logoutBtn.style.display = session ? 'inline-flex' : 'none';
    openModal('studentLoginModal');

    setTimeout(function () {
        // چون شناسه ورود دیگر ذخیره نمی‌شود، همیشه ورودی شناسه را برای ورود دستی متمرکز کن.
        if (usernameInput) usernameInput.focus();
    }, 60);
}

async function loginStudent() {
    const usernameInput = document.getElementById('studentUsernameInput');
    const passwordInput = document.getElementById('studentPasswordInput');
    const fullNameInput = document.getElementById('studentFullNameInput');
    const nationalId = String(usernameInput ? usernameInput.value : '').replace(/[\u06f0-\u06f9]/g, d => String(d.charCodeAt(0) - 0x06f0)).replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660)).replace(/\D/g, '');
    const password = passwordInput ? passwordInput.value : '';
    const isRegister = window.__atrakStudentAuthMode === 'register';
    const fullName = String(fullNameInput ? fullNameInput.value : '').trim().replace(/\s+/g, ' ');

    clearStudentAuthError();
    if (!/^\d{10}$/.test(nationalId)) {
        showStudentAuthError('کد ملی باید دقیقاً ۱۰ رقم باشد.');
        if (usernameInput) usernameInput.focus();
        return;
    }
    if (password.length < 8 || password.length > 128) {
        showStudentAuthError('رمز عبور باید حداقل ۸ نویسه داشته باشد.');
        if (passwordInput) passwordInput.focus();
        return;
    }
    if (isRegister && (fullName.length < 3 || fullName.length > 80)) {
        showStudentAuthError('برای ثبت‌نام، نام و نام خانوادگی خود را کامل وارد کنید.');
        if (fullNameInput) fullNameInput.focus();
        return;
    }

    setStudentAuthBusy(true);
    try {
        const client = getStudentAuthClient();
        const { data: result, error } = await client.functions.invoke('student-national-id-auth', {
            body: { action: isRegister ? 'register' : 'login', national_id: nationalId, password, full_name: fullName, company_website: (document.getElementById('studentWebsiteTrap') || {}).value || '' }
        });
        if (error) throw new Error(await getStudentFunctionInvokeError(error));
        if (!result || !result.ok) throw new Error((result && result.message) || 'پاسخ سرویس ثبت‌نام کامل نبود؛ دوباره تلاش کنید.');

        if (isRegister) {
            const successMessage = document.getElementById('studentLoginError');
            if (successMessage) {
                successMessage.classList.add('lms-login-success');
                successMessage.textContent = (result && result.message) || 'درخواست شما دریافت شد. وضعیت حساب را از مسیر ورود یا مدیریت مدرسه پیگیری کنید.';
                successMessage.style.display = 'block';
            }
            if (passwordInput) passwordInput.value = '';
            return;
        }

        const session = result.session;
        if (!session || !session.access_token || !session.refresh_token) {
            throw new Error('نشست ورود دریافت نشد. با مدیریت سایت تماس بگیرید.');
        }
        const { data: sessionData, error: sessionError } = await client.auth.setSession({
            access_token: session.access_token,
            refresh_token: session.refresh_token
        });
        if (sessionError) throw sessionError;
        const user = sessionData && sessionData.user;
        if (!user) throw new Error('اطلاعات حساب دریافت نشد؛ دوباره تلاش کنید.');

        // Edge Function already verified that this student's access status is
        // approved before it returned the session. Do not repeat the lookup from
        // the browser: student_access may intentionally deny direct table reads.

        saveStudentProfileSnapshot(user, nationalId, user.user_metadata && user.user_metadata.full_name || fullName || 'دانش‌آموز');
        // The login Edge Function has just issued a session only after approval.
        // Mark this page session verified before opening the protected LMS route.
        window.__atrakStudentAuthVerified = true;
        updateStudentLoginButton();
        const finalError = document.getElementById('studentLoginError');
        if (finalError) { finalError.textContent = ''; finalError.style.display = 'none'; }
        const fullNameGroup = document.getElementById('studentFullNameGroup');
        if (fullNameGroup) fullNameGroup.hidden = true;
        const registerToggle = document.getElementById('studentAuthModeToggle');
        if (registerToggle) registerToggle.textContent = 'تغییر حساب کاربری';
        if (typeof closeModal === 'function') closeModal('studentLoginModal');
        if (typeof navigateTo === 'function') navigateTo('lms-portal');
        // نام دانش‌آموز پس از تأیید موفق حساب با صدای فارسی خوشامد گفته می‌شود.
        if (typeof window.speakAtrakStudentWelcome === 'function') {
            window.speakAtrakStudentWelcome();
        }
    } catch (e) {
        console.error('Student national ID auth failed:', e);
        showStudentAuthError(e && e.message ? e.message : 'خطا در ورود. دوباره تلاش کنید.');
    } finally {
        setStudentAuthBusy(false);
    }
}

function showStudentLmsAccessNotice() {

    const notice =
        document.getElementById(
            'studentLmsAccessNotice'
        );

    if (!notice) {
        return;
    }


    notice.classList.remove('show');

    void notice.offsetWidth;

    notice.classList.add('show');


    clearTimeout(
        window.__studentLmsNoticeTimer
    );


    window.__studentLmsNoticeTimer =
        setTimeout(function () {

            notice.classList.remove('show');

        }, 6000);
}

async function logoutStudent() {
    window.__atrakStudentAuthVerified = false;
    try {
        const client = getStudentAuthClient();
        // اول نام فعال را پاک می‌کنیم تا هیچ اطلاعاتی از حساب قبلی نمایش داده نشود.
        clearStudentProfileSnapshot();
        await client.auth.signOut();
    } catch (e) {
        clearStudentProfileSnapshot();
        console.warn('Student sign-out:', e);
    }

    const usernameInput = document.getElementById('studentUsernameInput');
    const fullNameInput = document.getElementById('studentFullNameInput');
    const passwordInput = document.getElementById('studentPasswordInput');
    const logoutBtn = document.getElementById('studentLogoutBtn');
    if (usernameInput) usernameInput.value = '';
    if (fullNameInput) fullNameInput.value = '';
    if (passwordInput) passwordInput.value = '';
    if (logoutBtn) logoutBtn.style.display = 'none';
    setStudentAuthMode('login');
    clearStudentAuthError();
    updateStudentLoginButton();
    closeModal('studentLoginModal');
}

function isStudentProtectedView(viewKey) {
            if (!viewKey) return false;
            return viewKey === 'lms-portal' ||
                   viewKey === 'lms-theory' ||
                   viewKey === 'lms-theory-m1' ||
                   viewKey === 'lms-theory-m2' ||
                   viewKey === 'lms-kardanesh' ||
                   viewKey === 'exam-center' ||
                   viewKey === 'lesson-videos' ||
                   viewKey === 'lesson-video-chapter' ||
                   viewKey === 'content' ||
                   /^m1-p[789]/.test(viewKey) ||
                   /^m2-/.test(viewKey);
        }

function openLmsFromVirtualEdu(event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    // مسیر مستقل برای دکمهٔ ورود داخل صفحهٔ آموزش مجازی
    if (typeof isStudentLoggedIn === 'function' && isStudentLoggedIn()) {
        if (typeof navigateTo === 'function') navigateTo('lms-portal');
        return;
    }
    if (typeof promptStudentLogin === 'function') {
        promptStudentLogin();
        const error = document.getElementById('studentLoginError');
        if (error) {
            error.textContent = 'برای ورود به سامانه محتوا، ابتدا با حساب دانش‌آموزی وارد شوید.';
            error.style.display = 'block';
        }
        return;
    }
    if (typeof navigateTo === 'function') navigateTo('lms-portal');
}
window.openLmsFromVirtualEdu = openLmsFromVirtualEdu;

function openLmsModal() {
            if (isStudentLoggedIn()) {
                navigateTo('lms-portal');
                return;
            }

            const error = document.getElementById('studentLoginError');
            if (error) {
                error.textContent = 'ابتدا از بخش «ورود» در هدر بالای صفحه وارد حساب دانش آموز شوید.';
                error.style.display = 'block';
            }
            promptStudentLogin();
        }

function openModal(id) {
            const el = document.getElementById(id);
            if (el) el.style.display = 'flex';
            if (id === 'studentLoginModal') {
                document.body.classList.add('lms-login-open');
            }
            if (id === 'adminLoginModal') {
                document.body.classList.add('admin-login-open');
            }
        }

function closeModal(id) {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
            if (id === 'studentLoginModal') {
                document.body.classList.remove('lms-login-open');
            }
            if (id === 'adminLoginModal') {
                document.body.classList.remove('admin-login-open');
            }
        }

function toggleChatModal() {
            const chat = document.getElementById('chatModal');
            if (chat) chat.style.display = chat.style.display === 'flex' ? 'none' : 'flex';
        }

function getAtrakChatClient() {
    if (atrakChatSupabaseClient) return atrakChatSupabaseClient;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
        console.error('❌ کتابخانه Supabase هنوز لود نشده است.');
        return null;
    }
    atrakChatSupabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return atrakChatSupabaseClient;
}

function handleChatEnter(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        sendChatMessage();
    }
}

async function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const messageText = chatInput ? chatInput.value.trim() : '';

    if (!messageText) return;

    // ۱. نمایش پیام در چت سایت
    appendChatMessage(messageText, 'msg-user');
    chatInput.value = '';

    // ۲. ذخیره پیام در Supabase
    try {
        const client = getAtrakChatClient();
        if (!client) throw new Error('Supabase client not ready');

        const { data, error } = await client
            .from('site_comments')
            .insert([
                {
                    page_key: 'live_chat',
                    commenter_name: currentSessionId,
                    content: messageText,
                    status: 'pending'
                }
            ]);

        if (error) {
            console.error('❌ خطا در ذخیره پیام:', error.message);
        } else {
            console.log('✅ پیام با موفقیت در Supabase ثبت شد.');
        }
    } catch (err) {
        console.error('❌ خطای غیرمنتظره:', err);
    }

    // ۳. ارسال پیام به بله از طریق Edge Function امن (توکن اینجا وجود ندارد)
    try {
        const res = await fetch(BALE_EDGE_FUNCTION_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': 'Bearer ' + SUPABASE_ANON_KEY
            },
            body: JSON.stringify({
                session_id: currentSessionId,
                message: messageText
            })
        });
        const result = await res.json();
        if (!result.ok) {
            console.error('❌ خطا در ارسال به بله:', result);
        } else {
            console.log('✅ پیام به بله ارسال شد.');
        }
    } catch (err) {
        console.error('❌ خطای ارسال به بله:', err);
    }
}

function appendChatMessage(text, typeClass) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;

    const msgDiv = document.createElement('div');
    msgDiv.className = `msg-bubble ${typeClass}`;
    msgDiv.textContent = text;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function pollForBaleReplies() {
    try {
        const client = getAtrakChatClient();
        if (!client) return;

        const { data, error } = await client
            .from('site_comments')
            .select('id, content')
            .eq('page_key', 'live_chat_reply')
            .eq('commenter_name', currentSessionId)
            .gt('id', atrakLastSeenReplyId)
            .order('id', { ascending: true });

        if (error) {
            console.error('❌ خطا در دریافت پاسخ‌ها:', error.message);
            return;
        }

        if (data && data.length) {
            data.forEach(function (row) {
                appendChatMessage(row.content, 'msg-bot');
                if (row.id > atrakLastSeenReplyId) {
                    atrakLastSeenReplyId = row.id;
                }
            });
        }
    } catch (err) {
        console.error('❌ خطای غیرمنتظره در دریافت پاسخ:', err);
    }
}

function toggleFaq(faqItem) {
            faqItem.classList.toggle('open');
        }

let atrakAnnouncementsAutoplayTimer = null;

function stopAtrakAnnouncementsAutoplay() {
    if (atrakAnnouncementsAutoplayTimer !== null) {
        window.clearInterval(atrakAnnouncementsAutoplayTimer);
        atrakAnnouncementsAutoplayTimer = null;
    }
}

function startAtrakAnnouncementsAutoplay() {
    const carousel = document.getElementById('announcementsCarousel');
    if (!carousel || atrakAnnouncementsAutoplayTimer !== null) return;

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || document.hidden || carousel.matches(':hover') || carousel.contains(document.activeElement)) return;

    atrakAnnouncementsAutoplayTimer = window.setInterval(function () {
        const currentCarousel = document.getElementById('announcementsCarousel');
        if (!currentCarousel || document.hidden || currentCarousel.matches(':hover') || currentCarousel.contains(document.activeElement)) {
            stopAtrakAnnouncementsAutoplay();
            return;
        }
        moveCarousel(1);
    }, 4800);
}

function setupAtrakAnnouncementsAutoplay() {
    const carousel = document.getElementById('announcementsCarousel');
    if (!carousel || carousel.dataset.autoplayBound === 'true') return;
    carousel.dataset.autoplayBound = 'true';

    carousel.addEventListener('mouseenter', stopAtrakAnnouncementsAutoplay);
    carousel.addEventListener('mouseleave', startAtrakAnnouncementsAutoplay);
    carousel.addEventListener('focusin', stopAtrakAnnouncementsAutoplay);
    carousel.addEventListener('focusout', function () {
        window.setTimeout(function () {
            if (!carousel.contains(document.activeElement)) startAtrakAnnouncementsAutoplay();
        }, 120);
    });
    carousel.addEventListener('touchstart', stopAtrakAnnouncementsAutoplay, { passive: true });
    carousel.addEventListener('touchend', function () {
        window.setTimeout(startAtrakAnnouncementsAutoplay, 1600);
    }, { passive: true });
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) stopAtrakAnnouncementsAutoplay();
        else startAtrakAnnouncementsAutoplay();
    });
    startAtrakAnnouncementsAutoplay();
}

function initCarousel() {
            state.carouselIndex = 0;
            updateCarouselPosition();
            setupAtrakAnnouncementsAutoplay();
        }

function moveCarousel(direction) {
            const track = document.getElementById('carouselTrack');
            if (!track) return;
            const totalSlides = track.children.length;
            state.carouselIndex = (state.carouselIndex + direction + totalSlides) % totalSlides;
            updateCarouselPosition();
        }

function setSlide(index) {
            state.carouselIndex = index;
            updateCarouselPosition();
        }

function updateCarouselPosition() {
            const track = document.getElementById('carouselTrack');
            if (!track) return;
            track.style.transform = `translateX(${state.carouselIndex * 100}%)`;

            const dots = document.querySelectorAll('#carouselDots .dot');
            dots.forEach((dot, idx) => {
                dot.classList.toggle('active', idx === state.carouselIndex);
            });
        }


/* نمایش/پنهان‌سازی رمز در صفحه مستقل ورود سامانه محتوا */
function toggleLmsPasswordVisibility() {
    const input = document.getElementById('studentPasswordInput');
    const toggle = document.querySelector('.lms-password-toggle');
    if (!input) return;
    const reveal = input.type === 'password';
    input.type = reveal ? 'text' : 'password';
    if (toggle) {
        toggle.setAttribute('aria-pressed', reveal ? 'true' : 'false');
        toggle.setAttribute('aria-label', reveal ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور');
    }
    input.focus();
}


/* بستن صفحه ورود با کلید Escape؛ فقط وقتی خود صفحه ورود باز باشد */
if (!window.lmsLoginEscapeHandlerBound) {
    window.lmsLoginEscapeHandlerBound = true;
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            const loginScreen = document.getElementById('studentLoginModal');
            if (loginScreen && getComputedStyle(loginScreen).display !== 'none') {
                closeModal('studentLoginModal');
            }
        }
    });
}

;
/* js/main-flow-01-foundation-and-news.js */
/* Original main.js statements before the page-view templates; non-function statements keep their original order. */
 // Supabase project settings. Replace these two values before publishing.
    // اضافه کردن تابع گمشده برای جلوگیری از خطای ReferenceError

/* main function preloaded: getSavedStudentUsername */


        let isAdminMode = false;
        let atrakSelectedNewsId = null;

        /* =========================================================
           تاریخچه ناوبری
           مدیریت کامل تاریخچه (ثبت صفحه‌ها، دکمه‌ی قبلی/بعدی، دکمه‌ی بک مرورگر
           و بازگردانی بعد از F5) در فایل js/nav-fix.js انجام می‌شود.
           این‌جا فقط مقدار اولیه‌ی state نگه داشته می‌شود.
        ========================================================= */

      let state = new Proxy({
    theme: localStorage.getItem('atrak_theme') || 'light',
    isAdmin: false,
    currentView: 'home',
    history: ['home'],
    historyIndex: 0,
    carouselIndex: 0,
    _historyNavigation: false
}, {
    set(target, property, value) {
        /* تاریخچه دیگر این‌جا و به‌صورت خودکار ساخته نمی‌شود؛ js/nav-fix.js
           تنها مسئول ثبت و بازگردانی صفحه‌هاست تا دکمه‌ی بک هیچ‌وقت به صفحه‌ی اشتباه نرود. */
        target[property] = value;
        return true;
    }
});

        let activeEditableElement = null;
        let targetIconSvgElement = null;

        let atrakAdminAccessToken = '';

        /* PREVIEW BUILD: temporary sample images inserted in the five announcement slides. */
        const defaultImages = {
            intro: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
            classroom: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80',
            srvVirtual: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=600&q=80',
            srvMonitor: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80',
            srvSupport: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=600&q=80',
            srvResources: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=600&q=80',
            srvCert: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80',
            slide1: 'assets/images/learning-gallery-01.webp',
            slide2: 'assets/images/learning-gallery-02.webp',
            slide3: 'assets/images/learning-gallery-03.webp',
            slide4: 'assets/images/learning-gallery-04.webp',
            slide5: 'assets/images/learning-gallery-05.webp'
        };

        const iconLibrary100 = [
            `<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline>`,
            `<rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line>`,
            `<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>`,
            `<path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path>`,
            `<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>`,
            `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>`,
            `<circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"></path>`,
            `<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>`,
            `<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>`,
            `<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path>`,
            `<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>`,
            `<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.78-8.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>`,
            `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline>`,
            `<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>`,
            `<circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>`,
            `<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>`,
            `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>`,
            `<rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>`,
            `<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline>`,
            `<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>`,
            `<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>`,
            `<circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>`,
            `<circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>`,
            `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line>`,
            `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line>`,
            `<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>`,
            `<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle>`,
            `<polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>`,
            `<circle cx="12" cy="12" r="10"></circle><polygon points="10 8 16 12 10 16 10 8"></polygon>`,
            `<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>`,
            `<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>`,
            `<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>`,
            `<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>`,
            `<circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line>`,
            `<path d="M6 9l6 6 6-6"></path>`,
            `<path d="M18 15l-6-6-6 6"></path>`,
            `<polyline points="20 6 9 17 4 12"></polyline>`,
            `<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>`,
            `<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>`,
            `<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>`,
            `<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path>`,
            `<path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>`,
            `<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>`,
            `<circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle>`,
            `<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>`,
            `<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"></path><path d="M12 12v9"></path><path d="m16 16-4-4-4 4"></path>`,
            `<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>`,
            `<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>`,
            `<path d="M18 20V10"></path><path d="M12 20V4"></path><path d="M6 20v-6"></path>`,
            `<rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line>`,
            `<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>`,
            `<polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline>`,
            `<path d="M12 19l7-7 3 3-7 7-3-3z"></path><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"></path><path d="M2 2l7.586 7.586"></path><circle cx="11" cy="11" r="2"></circle>`,
            `<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>`,
            `<rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line>`,
            `<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="6" x2="12" y2="12"></line><line x1="12" y1="12" x2="16" y2="14"></line>`,
            `<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line>`,
            `<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>`,
            `<path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>`,
            `<circle cx="12" cy="12" r="10"></circle><path d="M12 8v4l3 3"></path>`,
            `<rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="M7 15h0M12 15h0M17 15h0M7 11h0M12 11h0M17 11h0M7 7h0M12 7h0M17 7h0"></path>`,
            `<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>`,
            `<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>`,
            `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>`,
            `<circle cx="12" cy="12" r="10"></circle><polygon points="12 8 8 12 12 16 12 8"></polygon>`,
            `<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>`,
            `<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline>`,
            `<path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>`,
            `<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>`,
            `<circle cx="12" cy="12" r="10"></circle><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>`,
            `<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line>`,
            `<path d="M9 18l6-6-6-6"></path>`,
            `<path d="M15 18l-6-6 6-6"></path>`,
            `<circle cx="12" cy="12" r="10"></circle><path d="M8 12h8"></path>`,
            `<circle cx="12" cy="12" r="10"></circle><path d="M12 8v8M8 12h8"></path>`,
            `<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>`,
            `<path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3"></path>`,
            `<circle cx="12" cy="12" r="10"></circle><polyline points="12 8 8 12 12 16"></polyline><line x1="16" y1="12" x2="8" y2="12"></line>`,
            `<circle cx="12" cy="12" r="10"></circle><polyline points="12 16 16 12 12 8"></polyline><line x1="8" y1="12" x2="16" y2="12"></line>`,
            `<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>`,
            `<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line>`,
            `<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>`,
            `<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path><line x1="2" y1="2" x2="22" y2="22"></line>`,
            `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle><line x1="1" y1="1" x2="23" y2="23"></line>`,
            `<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>`,
            `<circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4M12 8h.01"></path>`,
            `<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>`,
            `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>`,
            `<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle>`,
            `<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>`,
            `<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>`,
            `<rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line>`,
            `<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>`,
            `<circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"></path>`,
            `<path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path>`,
            `<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>`,
            `<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>`,
            `<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path>`,
            `<circle cx="12" cy="12" r="10"></circle><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>`,
            `<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>`,
            `<circle cx="12" cy="12" r="10"></circle><path d="M15 9.35a4 4 0 1 0 0 5.3"></path>`,
        



];


        /* =========================================================
   جستجوی مطالب آموزشی فقط داخل سامانه آموزش مجازی
   ========================================================= */


/* main function preloaded: searchLmsMaterials */

/* =========================================================
   سیستم کامل اخبار مدرسه اترک
   ========================================================= */

const ATRAK_NEWS_STORAGE_KEY = 'atrak_school_news_v1';

let atrakNewsCurrentIndex = 0;
let atrakNewsTimer = null;
let atrakNewsTouchStartX = 0;


/* main function preloaded: getAtrakNews */




/* main function preloaded: saveAtrakNews */



/* main function preloaded: escapeAtrakNewsHTML */




/* main function preloaded: formatAtrakNewsDate */




/* main function preloaded: sortAtrakNews */




/* main function preloaded: getAtrakNewsVisibleCount */




/* main function preloaded: renderAtrakNews */




/* main function preloaded: updateAtrakNewsSlider */




/* main function preloaded: atrakNewsNext */




/* main function preloaded: atrakNewsPrev */




/* main function preloaded: startAtrakNewsAutoSlide */




/* main function preloaded: stopAtrakNewsAutoSlide */



/* لمس موبایل */


/* main function preloaded: initAtrakNewsTouch */



/* باز کردن خبر */


/* main function preloaded: openAtrakNews */




/* main function preloaded: closeAtrakNewsModal */



/* =========================================================
   آرشیو اخبار
   ========================================================= */


/* main function preloaded: renderAtrakNewsArchive */



/* main function preloaded: renderAtrakNewsDetail */


/* =========================================================
   فرم مدیریت اخبار
   ========================================================= */


/* main function preloaded: openAtrakNewsAdmin */




/* main function preloaded: renderAtrakNewsAdminList */




/* main function preloaded: saveAtrakNewsFromAdmin */




/* main function preloaded: clearAtrakNewsForm */


/* =========================================================
   انتخاب تصویر خبر از دستگاه
   ========================================================= */


/* main function preloaded: handleAtrakNewsLocalImage */



/* main function preloaded: deleteAtrakNews */




/* main function preloaded: closeAtrakNewsAdmin */



/* =========================================================
   نمایش دکمه مدیریت فقط برای مدیر
   ========================================================= */


/* main function preloaded: updateAtrakNewsAdminButton */



/* =========================================================
   اجرای اولیه اخبار
   ========================================================= */


/* main function preloaded: initAtrakNews */



/* با تغییر اندازه صفحه */
window.addEventListener(
    'resize',
    function() {

        updateAtrakNewsSlider();

    }
);


/* وقتی DOM آماده شد */
document.addEventListener(
    'DOMContentLoaded',
    function() {

        setTimeout(
            initAtrakNews,
            250
        );

    }
);

;
/* js/main-views-01-intro-public-school-faq.js */
/* Page-view templates extracted from main.js in their original order. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
window.__ATRAK_VIEWS_MODULE_PARTS.push({
'honors': `
        <section class="atrak-honors-page">
            <div class="atrak-honors-page-header">
                <h1>افتخارآفرینان مدرسه آموزش از راه دور اترک</h1>
                <p>دانش‌آموزان افتخارآفرین مدرسه اترک</p>
            </div>

            <div class="atrak-honors-admin-box" id="atrakHonorsAdminBox">
                <button
                    type="button"
                    class="atrak-honors-add-btn"
                    onclick="openAtrakHonorAdmin()"
                >
                    + افزودن افتخارآفرین
                </button>
            </div>

            <div
                id="atrakHonorsPageGrid"
                class="atrak-honors-grid"
            ></div>
        </section>
    `,

      

    'online-school': `
        <section class="glass-card fade-in-up online-school-page">

            <!-- عنوان اصلی -->
            <div class="online-school-header">
                <div class="online-school-header-icon">
                    <svg viewBox="0 0 24 24">
                        <rect x="3" y="4" width="18" height="13" rx="2"></rect>
                        <path d="M8 21h8"></path>
                        <path d="M12 17v4"></path>
                        <path d="M7 9h10"></path>
                        <path d="M7 12h6"></path>
                    </svg>
                </div>

                <div>
                    <h1 data-editable="online-school-title">
                        مدرسه آنلاین
                    </h1>
                    <p data-editable="online-school-subtitle">
                        آموزش از راه دور در بستر مدرسه آنلاین
                    </p>
                </div>
            </div>


            <!-- معرفی -->
            <div class="online-school-intro">
                <p data-editable="online-school-intro-text">
                    در سال‌هایی که گذشت، واژه‌ای مانند مدرسه آنلاین و آموزش از راه دور، بسیار پررنگ‌تر و فراگیرتر شده است و گروه گسترده‌ای از افراد در مناطق مختلف جهان با مدرسه آنلاین آشنا شده‌اند.
                    پس از گسترش و پراکندگی کوید19 و ایجاد قرنطینه در کشورهای متعدد، مدارس و تعداد بسیار زیادی از دانش‌آموزان در سراسر دنیا به مدرسه آنلاین روی آورده‌اند و از سامانه‌های آموزشی در فضای مجازی استفاده می‌کنند.
                    در همین جهت، ما در ادامه این نوشته به کاوش چگونگی، ویژگی‌های مدرسه آنلاین و آموزش از راه دور خواهیم پرداخت.
                </p>

                <div class="online-school-intro-note">
                    کنار ما باشید.
                </div>
            </div>


            <!-- مدرسه آنلاین چیست -->
            <div class="online-school-section">
                <h2 data-editable="online-school-what-title">
                    مدرسه آنلاین
                </h2>

                <h3 data-editable="online-school-what-heading">
                    مدرسه آنلاین چیست؟
                </h3>

                <p data-editable="online-school-what-text-1">
                    یک مدرسه آنلاین از بسیاری جهات همانند یک مدرسه حقیقی است.
                </p>

                <p data-editable="online-school-what-text-2">
                    ازاین‌رو، دانش‌آموزان همانند یک مدرسه معمولی باید قوانین مدرسه آنلاین را رعایت و در مدرسه آنلاین ثبت نام کنند.
                    ولی دیگر نیازی به حضور در ساختمان مدرسه نیست، و دانش‌آموزان به صورت آنلاین (مجازی) و در منزل درس‌های خود را مطالعه می‌کنند.
                    مدرسه آنلاین دارای کلاس‌های مجازی هست که دانش‌آموزان می‌توانند در هرجایی که هستند، خانه یا کتابخانه یا هر کجای دیگر که به اینترنت و نرم افزار مدرسه آنلاین دسترسی دارند، در کلاس‌ها شرکت کنند.
                </p>

                <p data-editable="online-school-what-text-3">
                    مدرسه آنلاین با هدف امکان تحصیل از پایه هفتم تا دوازدهم برای دانش‌آموزان ایرانی خارج از کشور ایجاد شده است.
                    تمامی دروس به صورت آنلاین و با مجرب‌ترین اساتید کشور در نظام آموزش از راه دور، کاملا مشابه یک کلاس حضوری برگزار می‌گردد.
                </p>

                <p data-editable="online-school-what-text-4">
                    دانش‌آموز در مدرسه آنلاین به مهارت کسب کلیه علوم و مجهولات شناخته شده، دسترسی پیدا می‌کند و برای کشف ناشناخته‌ها با مجرب‌ترین محققین همکاری می‌کند و تنها در ارتباط با یک نفر (معلم) نمی‌باشد، که معلم میتواند نقش راهنما را داشته باشد.
                </p>

                <p data-editable="online-school-what-text-5">
                    طبیعی است که امروزه، مفهوم مدرسه آنلاین (آموزش از راه دور) نیز تکامل بیشتری پیدا کرده و روش‌های یادگیری ترکیبی نیز بسیار رایج شده است.
                </p>
            </div>


            <!-- یادگیری ترکیبی -->
            <div class="online-school-section">
                <h3 data-editable="online-school-blended-title">
                    منظور از یادگیری ترکیبی چیست؟
                </h3>

                <p data-editable="online-school-blended-text">
                    در مدرسه آنلاین دانش‌آموزان در کلاس‌های آنلاین شرکت می‌کنند و اگر به هر دلیلی نتوانند در کلاس حاضر شوند دسترسی به همان کلاس بصورت آفلاین را خواهند داشت و می‌توانند سوالات خود را در جلسه بعد از دبیر مربوطه بپرسند.
                </p>
            </div>


            <!-- مدرسه آنلاین چطور کار می‌کند -->
            <div class="online-school-section">
                <div class="online-school-section-label">
                    مدرسه آنلاین 2
                </div>

                <h3 data-editable="online-school-how-title">
                    مدرسه آنلاین چطور کار می‌کند؟
                </h3>

                <p data-editable="online-school-how-text-1">
                    آموزش ‌از راه دور در بستر مدرسه آنلاین جایگزینی برای آموزش حضوری است.
                    مدرسه آنلاین روشی است که در پایه‌های مختلف به دانش‌آموزان داخل (تهران) و ایرانیان خارج از کشور این امکان را می‌دهد که تمام دوره آموزشی را از راه دور و در هر نقطه‌ای از جهان که هستند و بدون نیاز به حضور فیزیکی در کلاس درس بگذرانند و درنهایت در صورت موفقیت در آزمون‌های مربوطه از امتیازاتی مشابه دانش‌آموزان حضوری بهره‌مند شوند.
                    مدرسه آنلاین به همه‌ی ایرانیان خارج از کشور امکان ادامه تحصیل می‌دهد.
                    حتی افرادی که برنامه‌ی کار و یا محل سکونت، آنها مانع از حضورشان در کلاسهای درس دوره‌های حضوری می‌باشد.
                </p>

                <p data-editable="online-school-how-text-2">
                    دانش‌آموزانی که به هر نوع، دسترسی به مدرسه ندارند (ازنظر جغرافیایی، یا شرایط رفتن به مدرسه عادی را ندارند و یا به علت سرعت یادگیری تحمل مدرسه را ندارند و...) بهترین شیوه مدرسه آنلاین و آموزش مجازی می‌باشد.
                </p>
            </div>


            <!-- امکانات و مزایا -->
            <div class="online-school-section">
                <h3 data-editable="online-school-benefits-title">
                    امکانات و مزایای تحصیل در مدرسه آنلاین
                </h3>

                <div class="online-school-benefit">
                    <h4 data-editable="online-school-flex-title">
                        انعطاف پذیری در مدرسه آنلاین
                    </h4>

                    <p data-editable="online-school-flex-text-1">
                        دانش‌آموزانی هستند که خارج از حوزه مدرسه فعالیت‌های مهمی دارند، مدرسه آنلاین برای این دسته از دانش‌آموزان بسیار مناسب می‌باشد.
                    </p>

                    <p data-editable="online-school-flex-text-2">
                        به عنوان مثال: مدرسه آنلاین برای دانش آموزانی که به کالج می‌روند و یا ورزش و حرفه‌ای را دنبال می‌کنند، اجازه می‌دهد تا دروس و برنامه زمانی کلاس‌هایشان را متناسب با دیگر تمرینات درسی و غیر درسی خود تنظیم کنند.
                    </p>

                    <p data-editable="online-school-flex-text-3">
                        ویکی دیگر از مواردی که باید به آن اشاره کرد، خانواده‌هایی هستند که جابجایی مکانی زیادی دارند.
                        مدرسه آنلاین این کمک را به شما می‌کند که دانش‌آموزان با تغییر محل زندگی مجبور به تغییر مدرسه، معلم و دوستان و برنامه درسی خود نشوند و استرس ناشی از این تغییرات را دیگر نداشته باشند.
                    </p>
                </div>


                <div class="online-school-benefit">
                    <h4 data-editable="online-school-quality-title">
                        کیفیت بالای آموزش در مدرسه آنلاین
                    </h4>

                    <p data-editable="online-school-quality-text-1">
                        آموزش باکیفیت در دسترس همه خانواده‌ها نمی‌باشد.
                        اگر والدین دوست دارند و می‌خواهند که فرزندشان با اساتید مجرب و سطح بالا تحصیل کند و یا برنامه درسی داشته باشد که در مدارس دیگر وجود ندارد.
                        مدرسه آنلاین رایان‌کاشیها این امکان را به شما می‌دهد و گزینه مناسبی می‌باشد.
                    </p>

                    <p data-editable="online-school-quality-text-2">
                        در مدرسه آنلاین بهترین و کارآمدترین اساتید انتخاب می‌شوند، که همه دانش‌آموزان به یک اندازه از آموزش بهره ببرند (عدالت آموزشی).
                    </p>
                </div>


                <div class="online-school-benefit">
                    <h4 data-editable="online-school-comfort-title">
                        آرامش و راحتی در مدرسه آنلاین
                    </h4>

                    <p data-editable="online-school-comfort-text-1">
                        رفت و آمد به مدرسه مخصوصا در کشورهایی که دانش‌آموزان فاصله خیلی زیادی از محل زندگی تا مدرسه را باید طی کنند، مشکلاتی را به وجود میاورد که این امر باعث استرس اولیا می‌شود، برای دانش‌آموزان نیز بسیار سخت و خسته کننده است.
                    </p>

                    <p data-editable="online-school-comfort-text-2">
                        در چنین مواردی که ذکر شد، مدرسه آنلاین محیطی امن و آرام را برای دانش‌آموزان فراهم کرده، که علاوه بر معاشرت با همسالان خود در نقاط مختلف دنیا، به راحتی بتوانند به تحصیل و پیشرفت خود بپردازند.
                    </p>

                    <p data-editable="online-school-comfort-text-3">
                        و یک نکته حائز اهمیت که باید به آن اشاره کرد، دانش‌آموز در مدرسه آنلاین مهارت مدیریت آموزش و برنامه‌ریزی را فرا می‌گیرد.
                    </p>
                </div>
            </div>


            <!-- مدرسه آنلاین یا دوره حضوری -->
            <div class="online-school-section">
                <div class="online-school-section-label">
                    مدرسه آنلاین 3
                </div>

                <h3 data-editable="online-school-vs-title">
                    مدرسه آنلاین یا دوره‌های حضوری؟
                </h3>

                <p data-editable="online-school-vs-text-1">
                    نحوه‌ی سنجش تحصیلی و امتحانات پایانی مدرسه آنلاین دقیقا مثل دوره‌های حضوری است، بنابراین مدرک داده شده در مدرسه آنلاین همانند مدرک دوره‌های حضوری می باشد.
                </p>

                <p data-editable="online-school-vs-text-2">
                    محدودیت‌های مکانی و یا رفت و آمد دانش‌آموزان که می‌تواند ناشی از شغل والدین، شرایط جغرافیایی و یا هر عامل دیگری باشد. نبایستی مانع ادامه تحصیل فرزند شود.
                    همچنین شرایط ویژه از قبیل پاندمی‌ها و مخاطرات طبیعی ممکن است امکان رفت و آمد به مدرسه برای دانش‌آموز را محدود یا مسدود کند.
                    از سوی دیگر، پیشرفت فناوری و تکنولوژی گسترده ارتباطاتی فرصت آموزش از راه دور (مدرسه آنلاین) را ایجاد کرده است.
                    تا در حالی که به راحتی بر موانع و مشکلات چیره می‌گردد، کیفیت آموزشی مطلوبی را برای آینده‌سازان کشور تأمین نماید.
                </p>
            </div>


            <!-- مزیت های مدرسه آنلاین -->
            <div class="online-school-section">
                <h3 data-editable="online-school-advantages-title">
                    مزیت های مدرسه آنلاین عبارتند از:
                </h3>

                <p data-editable="online-school-advantages-intro">
                    اخذ مدرک از طریق مدرسه آنلاین مزیت‌های زیادی برای شما خواهد داشت.
                </p>

                <ol class="online-school-advantages-list">
                    <li data-editable="online-school-advantage-1">
                        شما انتخاب می کنید که دقیقا چه زمانی و کجا تحصیل کنید.
                    </li>

                    <li data-editable="online-school-advantage-2">
                        کاهش هزینه های تحصیل دانش آموز (هزینه‌های رفت و آمد)
                    </li>

                    <li data-editable="online-school-advantage-3">
                        تسریع در پیشرفت یادگیری دانش‌آموز
                    </li>

                    <li data-editable="online-school-advantage-4">
                        ایجاد امنیت در تحصیل دانش‌آموز
                    </li>

                    <li data-editable="online-school-advantage-5">
                        ایجاد برقراری ارتباط بین اساتید و دانش‌آموزان در سراسر جهان
                    </li>

                    <li data-editable="online-school-advantage-6">
                        مدیریت بهتر زمان
                    </li>

                    <li data-editable="online-school-advantage-7">
                        می‌توانید آموزش و یادگیری خود را بر پایه کار و زندگی خانگی خود هماهنگ کنید.
                    </li>
                </ol>
            </div>


            <!-- سوالات متداول -->
            <section class="online-school-faq">
                <h2 class="card-title online-school-faq-title">
                    <svg class="inline-icon topic-icon-svg" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10"></circle>
                        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                        <line x1="12" y1="17" x2="12.01" y2="17"></line>
                    </svg>

                    <span data-editable="online-school-faq-title">
                        سؤالات متداول مدرسه آنلاین
                    </span>
                </h2>


                <div class="faq-list">

                    <div class="faq-item" onclick="toggleFaq(this)">
                        <div class="faq-question">
                            <span>
                                <span data-editable="online-faq-q1">
                                    مدرسه آنلاین چیست؟
                                </span>
                            </span>
                            <span class="faq-icon">▼</span>
                        </div>

                        <div class="faq-answer" data-editable="online-faq-a1">
                            مدرسه آنلاین یک محیط آموزشی اینترنتی است که دانش‌آموزان می‌توانند از راه دور دروس خود را یاد بگیرند و با معلمان ارتباط برقرار کنند. این روش محدودیت‌های مکانی و زمانی را از بین می‌برد.
                        </div>
                    </div>


                    <div class="faq-item" onclick="toggleFaq(this)">
                        <div class="faq-question">
                            <span>
                                <span data-editable="online-faq-q2">
                                    چه مزایایی در مدرسه آنلاین وجود دارد؟
                                </span>
                            </span>
                            <span class="faq-icon">▼</span>
                        </div>

                        <div class="faq-answer" data-editable="online-faq-a2">
                            یکی از مهم‌ترین مزایا، دسترسی سریع و راحت به محتوای درسی است. همچنین مدرسه آنلاین امکان یادگیری شخصی‌سازی‌شده و صرفه‌جویی در وقت را برای دانش‌آموزان فراهم می‌کند.
                        </div>
                    </div>


                    <div class="faq-item" onclick="toggleFaq(this)">
                        <div class="faq-question">
                            <span>
                                <span data-editable="online-faq-q3">
                                    اعتبار مدرسه آنلاین با مدرک معتبر چگونه است؟
                                </span>
                            </span>
                            <span class="faq-icon">▼</span>
                        </div>

                        <div class="faq-answer" data-editable="online-faq-a3">
                            مدارک صادر شده توسط مدرسه آنلاین با مدرک معتبر قابل استفاده برای ادامه تحصیل در داخل و خارج کشور هستند و در رزومه کاری نیز ارزش بالایی دارند.
                        </div>
                    </div>


                    <div class="faq-item" onclick="toggleFaq(this)">
                        <div class="faq-question">
                            <span>
                                <span data-editable="online-faq-q4">
                                    بهترین مدرسه آنلاین ایران چه ویژگی‌هایی دارد؟
                                </span>
                            </span>
                            <span class="faq-icon">▼</span>
                        </div>

                        <div class="faq-answer" data-editable="online-faq-a4">
                            بهترین مدرسه آنلاین ایران باید معلمان مجرب، محتوای استاندارد، سیستم پشتیبانی قوی و بستر آنلاین پیشرفته داشته باشد.
                        </div>
                    </div>


                    <div class="faq-item" onclick="toggleFaq(this)">
                        <div class="faq-question">
                            <span>
                                <span data-editable="online-faq-q5">
                                    چگونه بهترین مدرسه آنلاین ایران را انتخاب کنیم؟
                                </span>
                            </span>
                            <span class="faq-icon">▼</span>
                        </div>

                        <div class="faq-answer" data-editable="online-faq-a5">
                            برای انتخاب بهترین مدرسه آنلاین ایران باید به مجوزهای رسمی، کیفیت آموزش، سطح رضایت دانش‌آموزان و امکانات آموزشی توجه شود.
                        </div>
                    </div>


                    <div class="faq-item" onclick="toggleFaq(this)">
                        <div class="faq-question">
                            <span>
                                <span data-editable="online-faq-q6">
                                    آیا تحصیل در مدرسه آنلاین هزینه بیشتری دارد؟
                                </span>
                            </span>
                            <span class="faq-icon">▼</span>
                        </div>

                        <div class="faq-answer" data-editable="online-faq-a6">
معمولاً هزینه‌ها نسبت به مدارس حضوری کمتر است، زیرا بسیاری از مخارج جانبی مانند حمل‌ونقل و کتاب‌های چاپی کاهش پیدا می‌کند..
                        </div>
                    </div>

                </div>
            </section>

        </section>
    `,
    'school': `
        <section class="glass-card fade-in-up">
            <div class="online-school-header">
                <div class="online-school-header-icon">
                    <svg viewBox="0 0 24 24">
                        <path d="M3 10.5L12 4l9 6.5"></path>
                        <path d="M5 10v9h14v-9"></path>
                        <path d="M9 19v-5h6v5"></path>
                    </svg>
                </div>
                <div>
                    <h1 data-editable="school-page-title">مدرسه آموزش از راه دور اترک</h1>
                    <p data-editable="school-page-subtitle">معرفی مدرسه و خدمات آموزشی</p>
                </div>
            </div>

            <div class="distance-history-card">
                <h2 data-editable="school-intro-title">معرفی مدرسه آموزش از راه دور اترک</h2>
                <p data-editable="school-intro-text">
                    این آموزشگاه معتبر، اولین مدرسه از راه دور در کل خراسان شمالی مجهز به سامانه LMS است و این مدرسه مخصوص افرادی است که مایل به ادامه تحصیل هستند و ما در آنجا مدرک رسمی دیپلم از طرف آموزش و پرورش به شما می‌دهیم. این مدرسه، نقش بسزایی در توسعه علمی، فرهنگی و آموزشی داشته که علاوه بر تربیت دانش‌آموزان در جهت کسب مهارت یادگیری به‌صورت مجازی، همواره در زمینه حرکت‌های نوین آموزشی پیش‌قدم بوده است. تاسیس این مجموعه در سال ۱۴۰۱ می‌باشد و در حال حاضر با تیم آموزشی و پشتیبان تحصیلی در کلیه مقاطع فعالیت می‌کند و از وجوه متمایزی نسبت به دیگر مراکز آموزشی برخوردار است.
                </p>
            </div>

            <div class="drilldown-grid">
                <div class="drilldown-card">
                    <svg class="topic-icon-svg" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <h3 data-editable="school-feature-1-title">آموزش و منابع</h3>
                    <p data-editable="school-feature-1-text">دسترسی منظم به خدمات و منابع آموزشی مدرسه.</p>
                </div>
                <div class="drilldown-card">
                    <svg class="topic-icon-svg" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                    <h3 data-editable="school-feature-2-title">پشتیبانی آموزشی</h3>
                    <p data-editable="school-feature-2-text">همراهی و پشتیبانی تحصیلی در مسیر یادگیری.</p>
                </div>
                <div class="drilldown-card">
                    <svg class="topic-icon-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18"></path><path d="M12 3c3 3 4.5 6 4.5 9s-1.5 6-4.5 9"></path></svg>
                    <h3 data-editable="school-feature-3-title">آموزش از راه دور</h3>
                    <p data-editable="school-feature-3-text">تحصیل از راه دور با استفاده از امکانات آموزشی و مجازی.</p>
                </div>
            </div>
        </section>
    `,

    'faq': `
        <section class="glass-card fade-in-up">
            <div class="online-school-header">
                <div class="online-school-header-icon">
                    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                </div>
                <div>
                    <h1 data-editable="faq-page-title">سؤالات متداول</h1>
                    <p data-editable="faq-page-subtitle">پاسخ به پرسش‌های رایج درباره مدرسه آنلاین</p>
                </div>
            </div>

            <div class="faq-list">
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question"><span data-editable="faq-page-q1">مدرسه آنلاین چیست؟</span><span class="faq-icon">▼</span></div>
                    <div class="faq-answer" data-editable="faq-page-a1">مدرسه آنلاین یک محیط آموزشی اینترنتی است که دانش‌آموزان می‌توانند از راه دور دروس خود را یاد بگیرند و با معلمان ارتباط برقرار کنند.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question"><span data-editable="faq-page-q2">چه مزایایی در مدرسه آنلاین وجود دارد؟</span><span class="faq-icon">▼</span></div>
                    <div class="faq-answer" data-editable="faq-page-a2">یکی از مهم‌ترین مزایا، دسترسی سریع و راحت به محتوای درسی و امکان صرفه‌جویی در وقت است.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question"><span data-editable="faq-page-q3">تحصیل در مدرسه آنلاین چگونه انجام می‌شود؟</span><span class="faq-icon">▼</span></div>
                    <div class="faq-answer" data-editable="faq-page-a3">یادگیری از طریق بسترهای آنلاین و منابع آموزشی انجام می‌شود و دانش‌آموز می‌تواند از راه دور به آموزش دسترسی داشته باشد.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question"><span data-editable="faq-page-q4">برای استفاده بهتر از آموزش آنلاین چه چیزی مهم است؟</span><span class="faq-icon">▼</span></div>
                    <div class="faq-answer" data-editable="faq-page-a4">برنامه‌ریزی منظم، استفاده از منابع آموزشی و ارتباط مناسب با پشتیبانان آموزشی به استفاده بهتر از آموزش کمک می‌کند.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question"><span data-editable="faq-page-q5">آیا امکان یادگیری از راه دور وجود دارد؟</span><span class="faq-icon">▼</span></div>
                    <div class="faq-answer" data-editable="faq-page-a5">بله، آموزش از راه دور با استفاده از فناوری و ابزارهای ارتباطی آموزشی امکان‌پذیر است.</div>
                </div>
            </div>
        </section>
    `,

    'news-archive': `
    <section class="glass-card fade-in-up atrak-news-archive-page">
        <div class="atrak-news-archive-heading">
            <button type="button" class="atrak-news-detail-back" onclick="navigateTo('home')" aria-label="بازگشت به صفحه اصلی">→</button>
            <div class="atrak-news-archive-heading-copy">
                <div class="atrak-news-eyebrow"><span class="atrak-news-eyebrow-dot"></span><span>ATRAK / JOURNAL</span></div>
                <h1 data-editable="news-archive-title">آرشیو اخبار مدرسه</h1>
                <p data-editable="news-archive-subtitle">تمامی اخبار منتشرشده مدرسه آموزش از راه دور اترک</p>
            </div>
        </div>
        <div id="atrakNewsArchiveContainer" class="atrak-news-archive-grid"></div>
    </section>
`
});

;
/* js/main-views-02-news-history-services.js */
/* Page-view templates extracted from main.js in their original order. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
window.__ATRAK_VIEWS_MODULE_PARTS.push({
'news-detail': `

<section class="glass-card fade-in-up atrak-news-detail-page">

    <div class="atrak-news-detail-topbar">

        <button
            type="button"
            class="atrak-news-detail-back"
            onclick="navigateTo('news-archive')">

            →
            <span>
                بازگشت به آرشیو اخبار
            </span>

        </button>

    </div>


    <article
        id="atrakNewsDetailContainer"
        class="atrak-news-detail-container">

        <div class="atrak-news-detail-loading">
            در حال بارگذاری خبر...
        </div>

    </article>

</section>

`,
    'distance-history': `
        <section class="glass-card fade-in-up distance-history-page">

            <div class="distance-history-header">
                <div class="distance-history-icon">
                    <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="9"></circle>
                        <path d="M3 12h18"></path>
                        <path d="M12 3c3 3 4.5 6 4.5 9s-1.5 6-4.5 9"></path>
                        <path d="M12 3c-3 3-4.5 6-4.5 9s1.5 6 4.5 9"></path>
                    </svg>
                </div>

                <div>
                    <h1 data-editable="distance-history-title">
                        تاریخچه آموزش از راه دور در جهان
                    </h1>

                    <p>
                        نگاهی کوتاه به شکل‌گیری و گسترش آموزش از راه دور
                    </p>
                </div>
            </div>

            <div class="distance-history-image-card">
                <img
                    src="https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=1200&q=80"
                    alt="آموزش از راه دور" decoding="async" loading="lazy">
            </div>

            <article class="distance-history-card">

                <h2 data-editable="distance-history-world-title">
                    تاریخچه آموزش از راه دور
                </h2>

                <p>
                    <strong>آموزش از راه دور</strong> (Distance Learning) به یادگیری ای گفته می شود که طی آن دانش‌آموز و دبیر از نظر بعد مکانی از یکدیگر دور باشند.
                    <strong>آموزش از راه دور</strong> با استفاده از امکاناتی مانند پست الکترونیکی، فیلم‌های آموزشی، رسانه‌ها و یا هر نوع تکنولوژی مرتبط با اینترنت از قبیل تابلوی پیغام‌ها، اتاق گفتگو و کنفرانس‌های کامپیوتری یا ویدیویی قابل اجراست.
                    در واقع <strong>آموزش از راه دور</strong> فرآیندی است که فراگیرندگان را به منابع دور دست متصل می کند.
                </p>

                <p>
                    درواقع <strong>آموزش از راه دور</strong> نوعی فرایند آموزشی است که در آن آموزش از فردی که درحال آموزش دادن است نسبت به فردی که در حال آموزش گرفتن می باشد، فارغ از زمان و مکان مشخصی انجام می گیرد.
                    به این طریق که تمامی یا بخشی از ارتباط بین دبیران و دانش‌آموزان از طریق یک رسانه مصنوعی، یه بصورت الکترونیکی و یا بصورت چاپی صورت می پذیرد.
                    بنابرتعریف، در آموزش از راه دور ابزار اصلی ارتباط، فناوری است.
                </p>

                <p>
                    آموزش از راه دور یا غیر حضوری در دهه اول سال 1700 میلادی آغاز و تا کنون در سراسر جهان از جمله ایران به عنوان یکی از شیوه های یاددهی – یادگیری مورد استفاده قرار گرفته است.
                </p>

                <p>
                    به عقیده برخی از صاحب‌نظران افلاطون و شاگردش دیونسیس از جمله افرادی بودند که برای اولین بار از شیوه آموزش از راه دور استفاده کردند.
                </p>

                <p>
                    در سال 1800 میلادی شیوه آموزش مجازی به صورت آموزش مکاتبه‌ای بود.
                    در این روش دانش‌آموزان و دانشجویان از طریق مدرسه با نامه‌نگاری آموزش داده می شدند که این شیوه آموزشی مورد استقبال همگان قرار گرفته بود.
                </p>

                <p>
                    اولین آموزش از راه دور به شیوه پستی در سال‌های 1728 میلادی انجام گرفته است.
                    از آن زمان تا به حال شکل‌های مختلفی از آموزش به شیوه‌های مختلف دیگری انجام شده است.
                    اما آموزش از راه دور به شیوه‌ای جدید و با استفاده از فناوری‌های روز، کامپیوتر و اینترنت، به عنوان ابزاری جدید برای انتقال مفاهیم آموزشی و روند امر یاددهی – یادگیری مورد استفاده قرار گرفته است.
                </p>

                <p>
                    همزمان با ایالات متحده آمریکا که در زمینه آموزش از راه دور فعالیت داشت، کشورهای اروپایی نیز دوره‌های آموزشی را به صورت ارائه چکیده و خلاصه مطالب درسی در قالب جزوات آغاز کرده بودند.
                    در ادامه آن اولین دوره آموزشی از راه دور دانشگاهی در سال 1892 تأسیس و توسط اداره پست اداره می شد.
                </p>

                <p>
                    با بهره‌گیری از ساختار برنامه‌سازی تلویزیون و رادیو، متصدیان سیستم آموزش از راه دور به تکنولوژی جدیدتری نسبت به پست دست یافتند که منجر به تأسیس اولین رادیوی آموزشی دانشگاهی در سال 1921 شد.
                    در ادامه، دانشگاه‌ها توانستند با استفاده از ابزارهای مختلف ترکیبی و چندرسانه‌ای، آموزش الکترونیک را توسعه دهند.
                </p>

                <p>
                    با ظهور اینترنت اولین دوره دروس دوره کارشناسی به صورت آنلاین توسط انستیتوی فناوری نیوجرسی در سال 1984 به دانشجویان ارائه شد.
                    در ادامه دانشگاه فونیکس در سال 1989 اقدام به برگزاری کلاس‌های آنلاین کرد.
                </p>

            </article>

            <div class="distance-history-timeline">

                <div class="distance-history-event">
                    <div class="distance-history-year">1728</div>
                    <div>
                        <h3>آموزش از راه دور به شیوه پستی</h3>
                        <p>اولین آموزش از راه دور به شیوه پستی در سال 1728 میلادی انجام گرفته است.</p>
                    </div>
                </div>

                <div class="distance-history-event">
                    <div class="distance-history-year">1800</div>
                    <div>
                        <h3>آموزش مکاتبه‌ای</h3>
                        <p>در سال 1800 میلادی آموزش به صورت مکاتبه‌ای و از طریق نامه‌نگاری انجام می شد.</p>
                    </div>
                </div>

                <div class="distance-history-event">
                    <div class="distance-history-year">1892</div>
                    <div>
                        <h3>آموزش دانشگاهی از راه دور</h3>
                        <p>اولین دوره آموزشی از راه دور دانشگاهی در سال 1892 تأسیس شد.</p>
                    </div>
                </div>

                <div class="distance-history-event">
                    <div class="distance-history-year">1921</div>
                    <div>
                        <h3>ورود رادیو به آموزش</h3>
                        <p>اولین رادیوی آموزشی دانشگاهی در سال 1921 شکل گرفت.</p>
                    </div>
                </div>

                <div class="distance-history-event">
                    <div class="distance-history-year">1984</div>
                    <div>
                        <h3>ورود آموزش آنلاین</h3>
                        <p>اولین دوره دروس کارشناسی به صورت آنلاین در سال 1984 ارائه شد.</p>
                    </div>
                </div>

                <div class="distance-history-event">
                    <div class="distance-history-year">1989</div>
                    <div>
                        <h3>گسترش کلاس‌های آنلاین</h3>
                        <p>دانشگاه فونیکس در سال 1989 اقدام به برگزاری کلاس‌های آنلاین کرد.</p>
                    </div>
                </div>

            </div>

            <article class="distance-history-card iran-history-card">

                <div class="distance-history-section-icon">
                    <svg viewBox="0 0 24 24">
                        <path d="M3 21h18"></path>
                        <path d="M5 21V9l7-5 7 5v12"></path>
                        <path d="M9 21v-6h6v6"></path>
                        <path d="M9 10h.01"></path>
                        <path d="M15 10h.01"></path>
                    </svg>
                </div>

                <h2 data-editable="distance-history-iran-title">
                    تاریخچه آموزش از راه دور در ایران
                </h2>

                <p>
                    سابقه آموزش از راه دور در ایران به زمان استفاده از ابزارهای کمک آموزشی شامل نمایش اسلاید و فیلم‌های آموزشی در کلاس درس باز می‌گردد.
                    پس از آن تلویزیون نیز رسماً به عنوان آموزش همگانی از طریق این رسانه در سراسر کشور پرداخت.
                    سپس دانشگاه ابوریحان بیرونی در سال 1350 برای اولین بار آموزش‌های مجازی را به صورت مکاتبه‌ای در هشت رشته تحصیلی برگزار کرد.
                </p>

                <p>
                    در ادامه بهره‌مندی دانشگاه‌ها از این شیوه آموزشی، دانشگاه پیام نور پس از تأسیس در سال 1366 و دانشگاه تهران در پایان دهه هفتاد آموزش مجازی را در دستور کار خود قرار داد.
                </p>

                <p>
                    به همین ترتیب برخی از دانشگاه‌ها آموزش الکترونیکی را راه‌اندازی کرده و اکنون در برخی از آنان تعدادی از دروس خود را به صورت تک درس به دانشجویان ارائه می دهند.
                </p>

                <p>
                    به طور کلی آموزش از راه دور از سنوات بسیار دور در کشورهایی همچون آلمان، سوئد، انگلستان و ایالات متحده وجود داشته است.
                </p>

                <p>
                    و در حال حاضر با گذر زمان و توسعه امکانات و نیاز بشر به این فرایند آموزشی، مدارس و سایر مراکز آموزشی و حتی ادارات و سازمان‌ها بر این باور هستند تا با استفاده از ارتباطات و آموزش‌های خود را گسترش دهند.
                </p>

            </article>

            <div class="distance-history-image-grid">

                <div class="distance-history-small-image">
                    <img
                        src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=700&q=80"
                        alt="کلاس آموزشی" decoding="async" loading="lazy">
                </div>

                <div class="distance-history-small-image">
                    <img
                        src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80"
                        alt="فناوری و آموزش" decoding="async" loading="lazy">
                </div>

            </div>

        </section>
    `,

    services: `
        <section class="glass-card fade-in-up services-my-page">

            <div class="services-header fade-in-up">
                <div class="diamonds-group diamonds-left">
                    <span class="diamond small"></span>
                    <span class="diamond medium"></span>
                    <span class="diamond large"></span>
                </div>

                <h2 class="services-title-text" style="display:flex; align-items:center; gap:8px;">
                    <svg class="inline-icon topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>

                    <span data-editable="services-my-title">
                        خدمات ما
                    </span>
                </h2>

                <div class="diamonds-group diamonds-right">
                    <span class="diamond small"></span>
                    <span class="diamond medium"></span>
                    <span class="diamond large"></span>
                </div>
            </div>


            <!-- =================================================
                 ۱- آموزش مجازی
            ================================================== -->

            <div class="glass-card fade-in-up services-my-text-card">

                <h2 class="card-title">
                    <svg class="inline-icon topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                        <line x1="8" y1="21" x2="16" y2="21"></line>
                        <line x1="12" y1="17" x2="12" y2="21"></line>
                    </svg>

                    <span data-editable="services-my-1-title">
                        ۱- آموزش مجازی
                    </span>
                </h2>

                <div class="services-my-text"
                     data-editable="services-my-1-text">

                    <h3>برگزاری کلاس‌های درسی آنلاین و رفع اشکال در طول ترم:</h3>

                    <p>
                        با شروع هر ترم، شما می‌توانید طبق برنامه هفتگی و انتخاب واحد ارائه‌شده
                        از جانب مدرسه، در کلاس‌های آنلاین ما شرکت کنید و مطالب درسی خود را
                        به‌صورت منظم دنبال کنید.
                    </p>

                    <p>
                        همچنین تمامی کلاس‌های آنلاین پس از ۴۸ ساعت به‌صورت آفلاین روی سایت
                        قرار می‌گیرند تا شما بتوانید در زمان مناسب، بارها و بارها کلاس‌ها را
                        بازبینی کرده و مطالبی را که نیاز به مرور بیشتری دارند دوباره مشاهده کنید.
                    </p>

                    <p>
                        علاوه بر این، در طول ترم می‌توانید با شرکت در کلاس‌های آنلاین و ارتباط
                        مستقیم با دبیر از طریق سایت مدرسه، سؤالات و اشکالات درسی خود را مطرح
                        کرده و برای یادگیری بهتر مطالب، راهنمایی‌های لازم را دریافت کنید.
                    </p>

                </div>

            </div>


            <!-- =================================================
                 ۲- نظارت مستمر آموزشی
            ================================================== -->

            <div class="glass-card fade-in-up services-my-text-card">

                <h2 class="card-title">
                    <svg class="inline-icon topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>

                    <span data-editable="services-my-2-title">
                        ۲- نظارت مستمر آموزشی
                    </span>
                </h2>

                <div class="services-my-text"
                     data-editable="services-my-2-text">

                    <p>
                        در طول ترم، با شرکت در آزمون‌های میان‌ترم و آزمون‌های آزمایشی آنلاین،
                        می‌توانید میزان عملکرد و میزان آمادگی خود را بسنجید و نقاط قوت و
                        ضعف درسی خود را بهتر شناسایی کنید.
                    </p>

                    <p>
                        علاوه بر آن، می‌توانید از نمونه سؤالات هر درس برای تمرین بیشتر استفاده
                        کنید و با آشنایی بیشتر با نوع سؤالات، آمادگی خود را برای آزمون‌های
                        اصلی افزایش دهید.
                    </p>

                    <p>
                        لازم به ذکر است نمرات این آزمون‌ها در اعلام ارزشیابی مستمر ترم،
                        تأثیر مثبت دارد و می‌تواند به دانش‌آموز کمک کند تا روند پیشرفت
                        تحصیلی خود را بهتر دنبال کند.
                    </p>

                </div>

            </div>


            <!-- =================================================
                 ۳- مشاوره و پشتیبانی
            ================================================== -->

            <div class="glass-card fade-in-up services-my-text-card">

                <h2 class="card-title">
                    <svg class="inline-icon topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>

                    <span data-editable="services-my-3-title">
                        ۳- مشاوره و پشتیبانی
                    </span>
                </h2>

                <div class="services-my-text"
                     data-editable="services-my-3-text">

                    <p>
                        مشاور تحصیلی و پشتیبان آموزشی مدرسه در تمام مراحل درسی دانش‌آموز
                        و در طول ترم همراه او بوده و تلاش می‌کند مسیر تحصیلی دانش‌آموز
                        با برنامه‌ریزی منظم و متناسب با شرایط او دنبال شود.
                    </p>

                    <p>
                        مشاور با برنامه‌ریزی فردی، طبق شرایط منحصر به فرد دانش‌آموز و
                        انتخاب واحد ارائه‌شده به وی، راهنمایی‌های لازم را جهت ارتقای معدل،
                        مدیریت بهتر زمان و کاهش استرس دانش‌آموز به عمل می‌آورد.
                    </p>

                    <p>
                        همچنین در تمام مراحل پشتیبانی از دانش‌آموزان، والدین نیز در جریان
                        امور مربوط به فرزندشان قرار می‌گیرند تا بتوانند در کنار مدرسه،
                        روند تحصیلی دانش‌آموز را بهتر پیگیری کنند.
                    </p>

                </div>

            </div>


            <!-- =================================================
                 ۴- منابع آموزشی
            ================================================== -->

            <div class="glass-card fade-in-up services-my-text-card">

                <h2 class="card-title">
                    <svg class="inline-icon topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                    </svg>

                    <span data-editable="services-my-4-title">
                        ۴- منابع آموزشی
                    </span>
                </h2>

                <div class="services-my-text"
                     data-editable="services-my-4-text">

                    <p>
                        تمامی کتب درسی مورد نیاز دانش‌آموزان را می‌توانید از طریق بخش
                        منابع آموزشی در اختیار داشته باشید و در زمان مناسب از آنها استفاده
                        کنید.
                    </p>

                    <p>
                        این بخش امکان دسترسی آسان‌تر به منابع آموزشی را فراهم می‌کند تا
                        دانش‌آموزان بتوانند در کنار کلاس‌های آنلاین و آفلاین، منابع مورد
                        نیاز خود را نیز در اختیار داشته باشند.
                    </p>

                    <p>
                        دسترسی به این بخش به‌صورت رایگان بوده و دانش‌آموزان می‌توانند
                        برای مطالعه، مرور مطالب و آمادگی بیشتر برای آزمون‌ها از منابع
                        موجود استفاده کنند.
                    </p>

                </div>

            </div>


            <!-- =================================================
                 ۵- صدور مدرک
            ================================================== -->

            <div class="glass-card fade-in-up services-my-text-card">

                <h2 class="card-title">
                    <svg class="inline-icon topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <circle cx="12" cy="8" r="6"></circle>
                        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"></path>
                    </svg>

                    <span data-editable="services-my-5-title">
                        ۵- صدور مدرک رسمی از وزارت آموزش و پرورش
                    </span>
                </h2>

                <div class="services-my-text"
                     data-editable="services-my-5-text">

                    <p>
                        با تحصیل در مدرسه آموزش از راه دور رایان کاشیها و پس از کسب نمره
                        قبولی در تمام درس‌ها، موفق به اخذ مدرک تحصیلی نظام جدید (دیپلم)
                        و نظام قدیم (دیپلم و پیش‌دانشگاهی) وزارت آموزش و پرورش شوید.
                    </p>

                    <p>
                        دانش‌آموزان می‌توانند با طی کردن مراحل تحصیلی و کسب موفقیت در
                        دروس مربوطه، مسیر تحصیل خود را تا دریافت مدرک رسمی ادامه دهند.
                    </p>

                </div>

            </div>


            <!-- =================================================
                 ۶ کارت خدمات موجود سایت
                 دقیقاً در انتهای صفحه
            ================================================== -->

            <div class="services-my-cards-title">

                <div class="diamonds-group">
                    <span class="diamond small"></span>
                    <span class="diamond medium"></span>
                    <span class="diamond large"></span>
                </div>

                <h2 data-editable="services-my-cards-title">
                    خدمات و بخش‌های اصلی مدرسه
                </h2>

                <div class="diamonds-group">
                    <span class="diamond small"></span>
                    <span class="diamond medium"></span>
                    <span class="diamond large"></span>
                </div>

            </div>


            <div class="services-grid fade-in-up">

                <!-- کارت ۱ -->
                <div class="service-card large-card"
                     onclick="navigateTo('virtual-edu')">

                    <svg class="topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                        <line x1="8" y1="21" x2="16" y2="21"></line>
                        <line x1="12" y1="17" x2="12" y2="21"></line>
                    </svg>

                    <div class="img-frame-container">

                        <img src="${defaultImages.srvVirtual}"
                             class="zoom-img"
                             alt="آموزش مجازی"
                             id="img-services-copy-1" decoding="async" loading="lazy">

                        <div class="img-upload-overlay"
                             onclick="event.stopPropagation(); triggerImageUpload('img-services-copy-1')">
                            تعویض عکس
                        </div>

                    </div>

                    <h3 class="service-card-title"
                        data-editable="services-copy-title-1">
                        آموزش مجازی
                    </h3>

                </div>


                <!-- کارت ۲ -->
                <div class="service-card large-card"
                     onclick="navigateTo('monitoring')">

                    <svg class="topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>

                    <div class="img-frame-container">

                        <img src="${defaultImages.srvMonitor}"
                             class="zoom-img"
                             alt="نظارت مستمر"
                             id="img-services-copy-2" decoding="async" loading="lazy">

                        <div class="img-upload-overlay"
                             onclick="event.stopPropagation(); triggerImageUpload('img-services-copy-2')">
                            تعویض عکس
                        </div>

                    </div>

                    <h3 class="service-card-title"
                        data-editable="services-copy-title-2">
                        نظارت مستمر آموزشی
                    </h3>

                </div>


                <!-- کارت ۳ -->
                <div class="service-card large-card"
                     onclick="navigateTo('support')">

                    <svg class="topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>

                    <div class="img-frame-container">

                        <img src="${defaultImages.srvSupport}"
                             class="zoom-img"
                             alt="پشتیبان آموزشی"
                             id="img-services-copy-3" decoding="async" loading="lazy">

                        <div class="img-upload-overlay"
                             onclick="event.stopPropagation(); triggerImageUpload('img-services-copy-3')">
                            تعویض عکس
                        </div>

                    </div>

                    <h3 class="service-card-title"
                        data-editable="services-copy-title-3">
                        پشتیبان آموزشی
                    </h3>

                </div>


                <!-- کارت ۴ -->
                <div class="service-card large-card"
                     onclick="navigateTo('resources')">

                    <svg class="topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                    </svg>

                    <div class="img-frame-container">

                        <img src="${defaultImages.srvResources}"
                             class="zoom-img"
                             alt="منابع آموزشی"
                             id="img-services-copy-4" decoding="async" loading="lazy">

                        <div class="img-upload-overlay"
                             onclick="event.stopPropagation(); triggerImageUpload('img-services-copy-4')">
                            تعویض عکس
                        </div>

                    </div>

                    <h3 class="service-card-title"
                        data-editable="services-copy-title-4">
                        منابع آموزشی
                    </h3>

                </div>


                <!-- کارت ۵ -->
                <div class="service-card large-card"
                     onclick="navigateTo('certificate')">

                    <svg class="topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <circle cx="12" cy="8" r="6"></circle>
                        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"></path>
                    </svg>

                    <div class="img-frame-container">

                        <img src="${defaultImages.srvCert}"
                             class="zoom-img"
                             alt="صدور مدرک"
                             id="img-services-copy-5" decoding="async" loading="lazy">

                        <div class="img-upload-overlay"
                             onclick="event.stopPropagation(); triggerImageUpload('img-services-copy-5')">
                            تعویض عکس
                        </div>

                    </div>

                    <h3 class="service-card-title"
                        data-editable="services-copy-title-5">
                        صدور مدرک رسمی از آموزش و پرورش
                    </h3>

                </div>


                <!-- کارت ۶ - مقاطع -->
                <div class="service-card large-card"
                     onclick="navigateTo('maghta')">

                    <svg class="topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M3 5h18v14H3z"></path>
                        <path d="M7 9h10"></path>
                        <path d="M7 13h7"></path>
                        <path d="M9 19v2"></path>
                        <path d="M15 19v2"></path>
                    </svg>

                    <div class="img-frame-container">

                        <img src="${defaultImages.classroom}"
                             class="zoom-img"
                             alt="مقاطع تحصیلی"
                             id="img-services-copy-6" decoding="async" loading="lazy">

                        <div class="img-upload-overlay"
                             onclick="event.stopPropagation(); triggerImageUpload('img-services-copy-6')">
                            تعویض عکس
                        </div>

                    </div>

                    <h3 class="service-card-title"
                        data-editable="services-copy-title-6">
                        مقاطع تحصیلی
                    </h3>

                </div>

            </div>

        </section>
    `
});

;
/* js/main-views-03-home-page.js */
/* Page-view templates extracted from main.js in their original order. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
window.__ATRAK_VIEWS_MODULE_PARTS.push({
honors: `
<section class="atrak-honors-page">

    <div class="atrak-honors-page-header">
        <h1>افتخارآفرینان مدرسه آموزش از راه دور اترک</h1>
        <p>دانش‌آموزان افتخارآفرین مدرسه اترک</p>
    </div>

    <div class="atrak-honors-admin-box" id="atrakHonorsAdminBox">
        <button
            type="button"
            class="atrak-honors-add-btn"
            onclick="openAtrakHonorAdmin()"
            id="atrakHonorsAddButton"
        >
            افزودن افتخارآفرین
        </button>
    </div>

    <div
        id="atrakHonorsPageGrid"
        class="atrak-honors-grid"
    ></div>

</section>
`,
    home: `

        <!-- هیروی اصلی صفحه خانه؛ بخش مستقل از معرفی مدرسه -->
        <section class="atrak-hero" id="atrakHero" aria-labelledby="atrakHeroTitle">
            <div class="atrak-hero-ambient" aria-hidden="true">
                <span class="atrak-ambient-orb orb-one"></span>
                <span class="atrak-ambient-orb orb-two"></span>
                <span class="atrak-ambient-grid"></span>
            </div>

            <div class="atrak-hero-content">
                <div class="atrak-hero-copy">
                    <div class="atrak-hero-eyebrow"><span class="atrak-eyebrow-dot"></span> آموزش از راه دور، با همراهی اترک</div>
                    <div class="atrak-quality-note" aria-label="شاخص کیفیت آموزشی">
                      <svg viewBox="0 0 36 30" aria-hidden="true"><path d="M2 27H34" stroke="#d1a4bc" stroke-width="1.4"/><rect x="4" y="17" width="5" height="10" rx="1.5" fill="#f9a8d4"/><rect x="13" y="12" width="5" height="15" rx="1.5" fill="#f472b6"/><rect x="22" y="6" width="5" height="21" rx="1.5" fill="#db2777"/><path d="m3 15 9-4 7 1 11-9" fill="none" stroke="#9333ea" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 3h5v5" fill="none" stroke="#9333ea" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                      <span>دارای <strong>بیشترین تعداد دانش‌آموز</strong> و <strong>بهترین سطح کیفیت آموزشی</strong> در خراسان شمالی</span>
                    </div>
                    <h1 id="atrakHeroTitle" data-editable="hero-main-title">مدرسه آموزش از راه دور <span>اترک</span></h1>
                    <p class="atrak-hero-lead" data-editable="hero-main-subtitle">از انتخاب پایه و مسیر آموزشی تا یادگیری آنلاین و دریافت مدرک رسمی؛ اترک در هر قدم همراه شماست.</p>
                    <div class="atrak-hero-actions">
                        <button class="atrak-hero-primary" type="button" onclick="navigateTo('maghta')">
                            انتخاب مسیر تحصیلی
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                        </button>
                        <button class="atrak-hero-secondary" type="button" onclick="navigateTo('online-school')">آشنایی با مدرسه</button>
                        <button class="atrak-hero-secondary atrak-hero-store-btn" type="button" onclick="navigateTo('store')" aria-label="ورود به فروشگاه اشتراک‌های اترک">
                            فروشگاه اشتراک‌ها
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h2l2.2 10.1a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 1.9-1.4L21 9H8"/><circle cx="10.5" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>
                        </button>
                        <button class="atrak-hero-secondary atrak-hero-support-btn" type="button" onclick="navigateTo('support-center')" aria-label="ارتباط با پشتیبانی اترک">
                            ارتباط با پشتیبانی
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/><path d="M8.5 12h7M12 8.5v7"/></svg>
                        </button>
                    </div>
                    <div class="atrak-hero-trust-row">
                        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 7.7 7.5 9.5 4.3-1.8 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m8.5 12 2.2 2.2 4.8-4.8"/></svg> مدرک رسمی آموزش‌وپرورش</span>
                        <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 8h10M7 11h6"/></svg> دسترسی به آموزش مجازی</span>
                    </div>
                </div>

                <div class="atrak-hero-visual" aria-label="معرفی مدرسه اترک">
                    <div class="atrak-hero-visual-glow" aria-hidden="true"></div>
                    <div class="atrak-hero-emblem-wrap">
                        <span class="atrak-emblem-ring ring-a" aria-hidden="true"></span>
                        <span class="atrak-emblem-ring ring-b" aria-hidden="true"></span>
                        <div class="atrak-hero-emblem"><img src="assets/images/atrak-school-logo.webp" alt="نشان مدرسه آموزش از راه دور اترک" width="512" height="512" decoding="async" loading="eager" fetchpriority="high"></div>
                    </div>
                    <span class="atrak-visual-spark spark-one" aria-hidden="true">✦</span>
                    <span class="atrak-visual-spark spark-two" aria-hidden="true">✧</span>
                </div>
            </div>

            <div class="atrak-hero-stats atrak-stats-premium" aria-label="آمار واقعی سامانه آموزشی اترک">
                <article class="atrak-stat-card stat-resources premium-stat stat-pulse">
                    <span class="atrak-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/><path d="m7 7 10 10M11 7l6 6M7 11l6 6"/></svg></span>
                    <div class="atrak-stat-copy"><div class="atrak-stat-value"><span data-count="33">۳۳</span></div><div class="atrak-stat-title">پیوند منبع آموزشی</div><div class="atrak-stat-detail">منابع برای یادگیری بیشتر</div></div>
                    <span class="stat-orbit" aria-hidden="true"></span>
                </article>
                <article class="atrak-stat-card stat-videos premium-stat stat-play">
                    <span class="atrak-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m8 5 12 7-12 7z"/></svg></span>
                    <div class="atrak-stat-copy"><div class="atrak-stat-value"><span data-count="24">۲۴</span></div><div class="atrak-stat-title">پیوند ویدیویی</div><div class="atrak-stat-detail">یادگیری با محتوای دیداری</div></div>
                    <span class="stat-orbit" aria-hidden="true"></span>
                </article>
                <article class="atrak-stat-card stat-map premium-stat stat-scan">
                    <span class="atrak-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg></span>
                    <div class="atrak-stat-copy"><div class="atrak-stat-value"><span data-count="1258">۱۲۵۸</span></div><div class="atrak-stat-title">بخش در نقشه آموزشی</div><div class="atrak-stat-detail">ساختار منظم محتوای آموزشی</div></div>
                    <span class="stat-orbit" aria-hidden="true"></span>
                </article>
                <article class="atrak-stat-card stat-books premium-stat stat-stack">
                    <span class="atrak-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 3h14v18H5z"/><path d="M8 7h8M8 11h8M8 15h8"/></svg></span>
                    <div class="atrak-stat-copy"><div class="atrak-stat-value"><span data-count="124">۱۲۴</span></div><div class="atrak-stat-title">کتاب و درس تعریف‌شده</div><div class="atrak-stat-detail">کتاب‌ها و درس‌های سامانه</div></div>
                    <span class="stat-orbit" aria-hidden="true"></span>
                </article>
                <article class="atrak-stat-card stat-paths premium-stat stat-diamond">
                    <span class="atrak-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 3 9 9-9 9-9-9z"/><circle cx="12" cy="12" r="2"/></svg></span>
                    <div class="atrak-stat-copy"><div class="atrak-stat-value"><span data-count="3">۳</span></div><div class="atrak-stat-title">مسیر آموزشی</div><div class="atrak-stat-detail">مسیر متناسب با نیاز شما</div></div>
                    <span class="stat-orbit" aria-hidden="true"></span>
                </article>
                <article class="atrak-stat-card stat-grades premium-stat stat-home">
                    <span class="atrak-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m3 11 9-8 9 8"/><path d="M5 10v11h14V10M9 21v-7h6v7"/></svg></span>
                    <div class="atrak-stat-copy"><div class="atrak-stat-value"><span data-count="6">۶</span></div><div class="atrak-stat-title">پایه تحصیلی</div><div class="atrak-stat-detail">از هفتم تا دوازدهم</div></div>
                    <span class="stat-orbit" aria-hidden="true"></span>
                </article>
            </div>
            <div class="atrak-hero-scroll-hint" aria-hidden="true"><span></span> برای ادامه، یک‌بار اسکرول کنید</div>
        </section>

        <section class="glass-card fade-in-up atrak-home-intro">
            <div class="grid-2col">
                <div>
                    <h2 class="card-title">
                        <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                        <span data-editable="intro-title">معرفی مدرسه آموزش از راه دور اترک</span>
                    </h2>
                    <p data-editable="intro-text" style="text-align:justify; font-size:15px; line-height:2;">
                        این آموزشگاه معتبر، اولین مدرسه از راه دور در کل خراسان شمالی مجهز به سامانه <strong>LMS</strong> است و این مدرسه مخصوص افرادی است که مایل به ادامه تحصیل هستند و ما در آنجا مدرک رسمی دیپلم از طرف آموزش و پرورش به شما می‌دهیم. این مدرسه، نقش بسزایی در توسعه علمی، فرهنگی و آموزشی داشته که علاوه بر تربیت دانش‌آموزان در جهت کسب مهارت یادگیری به‌صورت مجازی، همواره در زمینه حرکت‌های نوین آموزشی پیش‌قدم بوده است. این مجموعه با تیم آموزشی و پشتیبان تحصیلی در کلیه مقاطع فعالیت می‌کند و از وجوه متمایزی نسبت به دیگر مراکز آموزشی برخوردار است.
                    </p>
                    <a class="intro-online-school-link" href="#online-school" onclick="event.preventDefault(); navigateTo('online-school');" aria-label="آشنایی با مدرسه آنلاین">
                        <span>آشنایی با مدرسه آنلاین</span>
                        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H5M12 19l-7-7 7-7"></path></svg>
                    </a>
                </div>
                <div class="img-frame-container intro-icon-stage" id="frame-intro" role="img" aria-label="نشان خمیری مدرسه اترک؛ مدرسه، کتاب باز و ارتباط آموزش از راه دور">
                    <img class="intro-clay-emblem" src="assets/images/intro-school-clay.webp" width="1353" height="1000" alt="" loading="eager" decoding="async" fetchpriority="high" />
                </div>
            </div>
        </section>

<!-- چهار کارت خدمات ویژه زیر بخش معرفی مدرسه -->
<div class="four-feature-cards" aria-label="امکانات و خدمات مدرسه">
    <!-- مشاوره رایگان -->
    <article class="four-feature-card">
        <svg class="topic-icon-svg four-feature-icon" viewBox="0 0 24 24" role="img" aria-label="گفت‌وگو و مشاوره" focusable="false">
            <path d="M20.5 11.2a7.7 7.7 0 0 1-8.1 7.7 8.5 8.5 0 0 1-3.4-.7L4 20l1.3-4.3a7.5 7.5 0 1 1 15.2-4.5Z"></path>
            <path class="icon-accent" d="M8 10h8M8 13.5h5" />
            <path d="M17.7 4.4v2.4M16.5 5.6h2.4" />
        </svg>
        <h3 data-editable="feature-box-1-title">مشاوره رایگان</h3>
        <div class="four-feature-divider" aria-hidden="true"></div>
        <p data-editable="feature-box-1-text">برای انتخاب مسیر تحصیلی و پاسخ به پرسش‌ها، از راهنمایی مشاوران مدرسه بهره‌مند شوید.</p>
    </article>

    <!-- کتابخانه مجهز -->
    <article class="four-feature-card">
        <svg class="topic-icon-svg four-feature-icon" viewBox="0 0 24 24" role="img" aria-label="کتابخانه و منابع" focusable="false">
            <path d="M3.5 5.2c3.2-.9 5.9-.4 8.5 1.4v13c-2.6-1.8-5.3-2.3-8.5-1.4z"></path>
            <path d="M20.5 5.2c-3.2-.9-5.9-.4-8.5 1.4v13c2.6-1.8 5.3-2.3 8.5-1.4z"></path>
            <path class="icon-accent" d="M6.5 9.2c1.4-.2 2.7 0 3.8.7M6.5 12.3c1.4-.2 2.7 0 3.8.7M17.5 9.2c-1.4-.2-2.7 0-3.8.7M17.5 12.3c-1.4-.2-2.7 0-3.8.7" />
        </svg>
        <h3 data-editable="feature-box-2-title">کتابخانه مجهز</h3>
        <div class="four-feature-divider" aria-hidden="true"></div>
        <p data-editable="feature-box-2-text">به منابع و محتوای آموزشی موردنیاز برای مطالعه و یادگیری آسان‌تر دسترسی داشته باشید.</p>
    </article>

    <!-- تجهیزات جدید -->
    <article class="four-feature-card">
        <svg class="topic-icon-svg four-feature-icon" viewBox="0 0 24 24" role="img" aria-label="تجهیزات آموزشی" focusable="false">
            <rect x="2.5" y="4" width="15.5" height="11.5" rx="1.8"></rect>
            <path d="M8 15.5v3M5.5 20h9.5M12 18.5h-4" />
            <path class="icon-accent" d="m19.2 3 .8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8zM19.2 11v3M17.7 12.5h3" />
        </svg>
        <h3 data-editable="feature-box-3-title">تجهیزات جدید</h3>
        <div class="four-feature-divider" aria-hidden="true"></div>
        <p data-editable="feature-box-3-text">امکانات و ابزارهای آموزشی به‌روز، یادگیری و استفاده از خدمات مدرسه را آسان‌تر می‌کند.</p>
    </article>

    <!-- اتاق کامپیوتر -->
    <article class="four-feature-card">
        <svg class="topic-icon-svg four-feature-icon" viewBox="0 0 24 24" role="img" aria-label="اتاق رایانه" focusable="false">
            <rect x="2.5" y="3.5" width="13" height="10" rx="1.8"></rect>
            <path d="M7 13.5v3M4.5 18h9M9.5 16.5h-5" />
            <rect x="17.5" y="8" width="4" height="8" rx="1" />
            <path class="icon-accent" d="M5.5 6.5h7M5.5 9.5h4M19.5 10.5v3" />
        </svg>
        <h3 data-editable="feature-box-4-title">اتاق کامپیوتر</h3>
        <div class="four-feature-divider" aria-hidden="true"></div>
        <p data-editable="feature-box-4-text">فضایی برای دسترسی به رایانه و استفاده از ابزارهای دیجیتال در مسیر یادگیری.</p>
    </article>
</div>

        <section class="glass-card fade-in-up atrak-announcements-shell" style="padding:15px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; padding:0 10px;">
                <h3 style="font-size:17px; font-weight:800; color:var(--primary-purple); display:flex; align-items:center; gap:6px;">
                    <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                    <span data-editable="carousel-header-title">جدیدترین اطلاعیه‌ها و برنامه‌ها</span>
                </h3>
                <span style="font-size:12px; color:var(--text-muted); display:flex; align-items:center; gap:4px;">
                    <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <span data-editable="carousel-header-sub">به‌روزرسانی روزانه مدرسه</span>
                </span>
            </div>
            <div class="carousel-container" id="announcementsCarousel">
                <div class="carousel-track" id="carouselTrack">
                    <div class="carousel-slide">
                        <picture class="atrak-announcement-picture" data-announcement-slot="1">
                            <source media="(max-width: 760px)" data-announcement-platform="mobile">
                            <source media="(min-width: 761px)" data-announcement-platform="desktop">
                            <img src="${defaultImages.slide1}" alt="اطلاعیه ۱" id="img-slide-1" decoding="async" loading="lazy">
                        </picture>
                        <div class="img-upload-overlay" onclick="triggerImageUpload('img-slide-1')">تنظیم تصویر گوشی و دسکتاپ</div>
                    </div>
                    <div class="carousel-slide">
                        <picture class="atrak-announcement-picture" data-announcement-slot="2">
                            <source media="(max-width: 760px)" data-announcement-platform="mobile">
                            <source media="(min-width: 761px)" data-announcement-platform="desktop">
                            <img src="${defaultImages.slide2}" alt="اطلاعیه ۲" id="img-slide-2" decoding="async" loading="lazy">
                        </picture>
                        <div class="img-upload-overlay" onclick="triggerImageUpload('img-slide-2')">تنظیم تصویر گوشی و دسکتاپ</div>
                    </div>
                    <div class="carousel-slide">
                        <picture class="atrak-announcement-picture" data-announcement-slot="3">
                            <source media="(max-width: 760px)" data-announcement-platform="mobile">
                            <source media="(min-width: 761px)" data-announcement-platform="desktop">
                            <img src="${defaultImages.slide3}" alt="اطلاعیه ۳" id="img-slide-3" decoding="async" loading="lazy">
                        </picture>
                        <div class="img-upload-overlay" onclick="triggerImageUpload('img-slide-3')">تنظیم تصویر گوشی و دسکتاپ</div>
                    </div>
                    <div class="carousel-slide">
                        <picture class="atrak-announcement-picture" data-announcement-slot="4">
                            <source media="(max-width: 760px)" data-announcement-platform="mobile">
                            <source media="(min-width: 761px)" data-announcement-platform="desktop">
                            <img src="${defaultImages.slide4}" alt="اطلاعیه ۴" id="img-slide-4" decoding="async" loading="lazy">
                        </picture>
                        <div class="img-upload-overlay" onclick="triggerImageUpload('img-slide-4')">تنظیم تصویر گوشی و دسکتاپ</div>
                    </div>
                    <div class="carousel-slide">
                        <picture class="atrak-announcement-picture" data-announcement-slot="5">
                            <source media="(max-width: 760px)" data-announcement-platform="mobile">
                            <source media="(min-width: 761px)" data-announcement-platform="desktop">
                            <img src="${defaultImages.slide5}" alt="اطلاعیه ۵" id="img-slide-5" decoding="async" loading="lazy">
                        </picture>
                        <div class="img-upload-overlay" onclick="triggerImageUpload('img-slide-5')">تنظیم تصویر گوشی و دسکتاپ</div>
                    </div>
                </div>
                <button class="carousel-btn prev" aria-label="اسلاید قبلی" onclick="moveCarousel(-1)" type="button">❮</button>
                <button class="carousel-btn next" aria-label="اسلاید بعدی" onclick="moveCarousel(1)" type="button">❯</button>
                <div class="carousel-dots" id="carouselDots">
                    <span class="dot active" onclick="setSlide(0)" role="button" aria-label="نمایش اطلاعیه ۱" tabindex="0"></span>
                    <span class="dot" onclick="setSlide(1)" role="button" aria-label="نمایش اطلاعیه ۲" tabindex="0"></span>
                    <span class="dot" onclick="setSlide(2)" role="button" aria-label="نمایش اطلاعیه ۳" tabindex="0"></span>
                    <span class="dot" onclick="setSlide(3)" role="button" aria-label="نمایش اطلاعیه ۴" tabindex="0"></span>
                    <span class="dot" onclick="setSlide(4)" role="button" aria-label="نمایش اطلاعیه ۵" tabindex="0"></span>
                </div>
            </div>
        </section>

        
<!-- ATRAK v1069.27 — چرا اترک؟ چیدمان متوازن -->
<section class="atrak-finalwhy" aria-labelledby="atrakFinalWhyTitle" dir="rtl">
  <div class="atrak-finalwhy__inner">
    <div class="atrak-finalwhy__art" aria-label="دانش‌آموز در حال یادگیری با تبلت">
      <img class="atrak-finalwhy__blob" src="assets/images/finalwhy-blob.webp" alt="" aria-hidden="true" width="611" height="538" decoding="async" loading="lazy">
      <span class="atrak-finalwhy__ground" aria-hidden="true"></span>
      <img class="atrak-finalwhy__mascot" src="assets/images/finalwhy-mascot.webp" alt="دانش‌آموز دختر در حال یادگیری با تبلت" width="766" height="1536" decoding="async" loading="lazy">
      <span class="atrak-finalwhy__art-label" aria-hidden="true">LEARN · GROW · SUCCEED</span>
    </div>

    <div class="atrak-finalwhy__content">
      <div class="atrak-finalwhy__eyebrow"><span></span> ATRAK · LEARN & GROW</div>
      <h2 id="atrakFinalWhyTitle">چرا اترک؟</h2>
      <p class="atrak-finalwhy__intro">در اترک، آموزش مجازی فقط شروع مسیر است؛ از یادگیری و پیگیری آموزشی تا پشتیبانی و دریافت مدرک رسمی، خدمات موردنیاز دانش‌آموز در یک مجموعه کنار هم قرار گرفته‌اند.</p>

      <div class="atrak-finalwhy__features" aria-label="خدمات اصلی اترک">
        <a class="atrak-finalwhy__feature" href="#virtual-edu" onclick="navigateTo('virtual-edu'); return false;">
          <span class="atrak-finalwhy__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M8 9h8M8 12h5"/></svg>
          </span>
          <span class="atrak-finalwhy__feature-copy">
            <strong>آموزش مجازی</strong>
            <small>کلاس‌ها و محتوای آموزشی، در دسترس از هرجا</small>
          </span>
          <span class="atrak-finalwhy__chevron" aria-hidden="true">↗</span>
        </a>

        <a class="atrak-finalwhy__feature" href="#monitoring" onclick="navigateTo('monitoring'); return false;">
          <span class="atrak-finalwhy__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 6-7"/><path d="M16 6h4v4"/></svg>
          </span>
          <span class="atrak-finalwhy__feature-copy">
            <strong>نظارت مستمر آموزشی</strong>
            <small>پیگیری روند تحصیل و ارزیابی پیشرفت دانش‌آموز</small>
          </span>
          <span class="atrak-finalwhy__chevron" aria-hidden="true">↗</span>
        </a>

        <a class="atrak-finalwhy__feature" href="#support" onclick="navigateTo('support'); return false;">
          <span class="atrak-finalwhy__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z"/><path d="M8 10h8M8 13h5"/></svg>
          </span>
          <span class="atrak-finalwhy__feature-copy">
            <strong>پشتیبان آموزشی</strong>
            <small>همراهی و پاسخ‌گویی در مسیر یادگیری</small>
          </span>
          <span class="atrak-finalwhy__chevron" aria-hidden="true">↗</span>
        </a>

        <a class="atrak-finalwhy__feature" href="#certificate" onclick="navigateTo('certificate'); return false;">
          <span class="atrak-finalwhy__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="5.5"/><path d="m8.5 12.5-1 9 4.5-2.7 4.5 2.7-1-9"/></svg>
          </span>
          <span class="atrak-finalwhy__feature-copy">
            <strong>صدور مدرک رسمی</strong>
            <small>مدرک آموزش‌وپرورش پس از تکمیل شرایط تحصیلی</small>
          </span>
          <span class="atrak-finalwhy__chevron" aria-hidden="true">↗</span>
        </a>
      </div>

      <div class="atrak-finalwhy__footer">
        <span>همراه شما، از یادگیری تا موفقیت</span>
        <span class="atrak-finalwhy__signature">ATRAK <i></i> LEARN & GROW</span>
      </div>
    </div>
  </div>
</section>
<!-- پایان بخش چرا اترک -->

<!-- =====================================================
     نوار سرتاسری افتخارآفرینان مدرسه آموزش از راه دور اترک
     ===================================================== -->
<section class="atrak-honors-home" aria-labelledby="atrakHonorsRibbonTitle">
    <div class="atrak-honors-ribbon">
        <div class="atrak-honors-ribbon-top">
            <div class="atrak-honors-ribbon-brand">
                <img
                    class="atrak-honors-ribbon-emblem"
                    src="assets/images/honors-ribbon-emblem.webp"
                    alt="نشان مدال و کلاه فارغ‌التحصیلی افتخارآفرینان اترک"
                    width="116"
                    height="116"
                    loading="lazy"
                    decoding="async"
                />
                <div class="atrak-honors-ribbon-copy">
                    <span class="atrak-honors-ribbon-kicker">ATRAK  ·  HONORS</span>
                    <h2 id="atrakHonorsRibbonTitle">افتخارآفرینان اترک</h2>
                    <p>نام‌هایی که با تلاش و پشتکار، به افتخار مدرسه تبدیل شده‌اند</p>
                </div>
            </div>

            <div class="atrak-honors-ribbon-actions">
                <div class="atrak-honors-ribbon-count" aria-live="polite">
                    <strong id="atrakHonorsTotalCount">۰</strong>
                    <span>افتخار ثبت‌شده</span>
                </div>
                <div class="atrak-honors-admin-box" id="atrakHonorsAdminBox">
                    <button type="button" class="atrak-honors-add-btn" onclick="openAtrakHonorAdmin()">
                        <span aria-hidden="true">＋</span>
                        افزودن افتخار
                    </button>
                </div>
                <button type="button" class="atrak-honors-more" onclick="navigateTo('honors')">
                    مشاهده همه افتخارها
                    <span aria-hidden="true">←</span>
                </button>
            </div>
        </div>

        <div class="atrak-honors-ribbon-lane">
            <div class="atrak-honors-ribbon-lane-label">
                <span class="atrak-honors-live-dot" aria-hidden="true"></span>
                <span>افتخارهای ثبت‌شده مدرسه</span>
            </div>
            <div id="atrakHonorsHomeGrid" class="atrak-honors-grid" aria-label="نوار افتخارآفرینان"></div>
        </div>
    </div>
</section>
                <!-- Atrak home: complete virtual-learning overview before services -->
        <section class="atrak-home-learning-overview" aria-labelledby="atrakHomeLearningTitle">
            <div class="atrak-home-learning-head">
                <div class="atrak-home-learning-heading">
                    <span class="atrak-home-learning-kicker"><span aria-hidden="true"></span> فضای یادگیری یکپارچه اترک</span>
                    <h2 id="atrakHomeLearningTitle" data-editable="home-virtual-overview-title">تمام امکانات آموزش مجازی، در یک مسیر</h2>
                    <p data-editable="home-virtual-overview-subtitle">از حضور در کلاس و دسترسی به منابع تا تمرین، آزمایش، سنجش و پشتیبانی؛ ابزارهای موردنیاز دانش‌آموز در محیط آموزش مجازی اترک کنار هم قرار گرفته‌اند.</p>
                </div>
                <button class="atrak-home-learning-more" type="button" onclick="navigateTo('virtual-edu')">
                    آشنایی با آموزش مجازی
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                </button>
            </div>

            <div class="atrak-home-learning-grid">
                <article class="atrak-home-learning-group">
                    <div class="atrak-home-learning-group-head">
                        <span class="atrak-home-learning-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 8h10M7 11h6"/></svg>
                        </span>
                        <div><h3 data-editable="home-virtual-group-classes">کلاس و منابع درسی</h3><p>یادگیری و دسترسی منظم به محتوای هر درس</p></div>
                    </div>
                    <ul>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="3" y="4.5" width="18" height="12.5" rx="2"/><path d="M8 21h8M12 17v4M10 9l2 2 3-3"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-classes-title">کلاس‌های آنلاین و آفلاین</strong><span data-editable="home-virtual-feature-classes-desc">شرکت در کلاس‌ها و دسترسی به محتوای آموزشی ارائه‌شده.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10.5h6"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-library-title">کتابخانهٔ اختصاصی هر درس</strong><span data-editable="home-virtual-feature-library-desc">جزوه‌ها، متن کتاب و پرسش‌های همان درس.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v18H7.5A2.5 2.5 0 0 1 5 17.5z"/><path d="M5 17.5A2.5 2.5 0 0 1 7.5 15H20M9 6h7M9 9.5h5"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-resources-title">منابع و کتاب‌های درسی</strong><span data-editable="home-virtual-feature-resources-desc">دسترسی به فایل‌ها و منابع آموزشی ثبت‌شدهٔ مدرسه.</span></div></li>
                    </ul>
                </article>

                <article class="atrak-home-learning-group">
                    <div class="atrak-home-learning-group-head">
                        <span class="atrak-home-learning-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24"><path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M7 8h10M7 12h7M7 16h5"/><path d="m16.5 15.5 1.5 1.5 3-3"/></svg>
                        </span>
                        <div><h3 data-editable="home-virtual-group-exams">تمرین و ارزیابی</h3><p>برای تمرین هدفمند و سنجش آموخته‌ها</p></div>
                    </div>
                    <ul>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h4M8 16h3"/><circle cx="17" cy="16" r="2.2"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-exam-title">بانک سؤال</strong><span data-editable="home-virtual-feature-exam-desc">تمرین‌های درس‌به‌درس و موضوعی برای مرور و تسلط.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h2M14 11l1.5 1.5L18 10M9 16h6"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-exam-builder-title">آزمون‌ساز</strong><span data-editable="home-virtual-feature-exam-builder-desc">آزمون‌های مبحثی و جامع برای سنجش آموخته‌ها.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M5 5h14M5 10h8M5 15h7M5 20h8"/><path d="m15 15 2 2 4-5"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-exam-answer-title">پاسخ‌نامه و مرور</strong><span data-editable="home-virtual-feature-exam-answer-desc">بررسی پاسخ‌ها و مرور نکته‌های هر آزمون.</span></div></li>
                    </ul>
                </article>

                <article class="atrak-home-learning-group">
                    <div class="atrak-home-learning-group-head">
                        <span class="atrak-home-learning-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/><path d="M8 7h8M8 11h5"/><path d="m9 15 2 2 4-4"/></svg>
                        </span>
                        <div><h3 data-editable="home-virtual-group-tools">ابزارهای علمی و محاسباتی</h3><p>ابزارهای تعاملی برای فهم بهتر مفاهیم</p></div>
                    </div>
                    <ul>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M9 3h6M10 3v6l-5.5 9.2A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.8L14 9V3"/><path d="M8 15h8M10 12h4"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-lab-title">آزمایشگاه سه‌بعدی</strong><span data-editable="home-virtual-feature-lab-desc">محیطی تعاملی برای مشاهده و تجربهٔ مفاهیم علمی.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M4 19V5M4 19h17"/><path d="m7 15 4-5 3 2 5-7"/><circle cx="7" cy="15" r="1"/><circle cx="11" cy="10" r="1"/><circle cx="14" cy="12" r="1"/><circle cx="19" cy="5" r="1"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-math-title">استودیوی ریاضی</strong><span data-editable="home-virtual-feature-math-desc">ابزارهای آمار، نمودار، معادله، ماتریس و بردار.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 6h8v3H8zM8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-calculator-title">ماشین‌حساب و تبدیل واحد</strong><span data-editable="home-virtual-feature-calculator-desc">محاسبات علمی، درصد، کسر، تبدیل واحد و عدد به حروف.</span></div></li>
                    </ul>
                </article>

                <article class="atrak-home-learning-group">
                    <div class="atrak-home-learning-group-head">
                        <span class="atrak-home-learning-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 9h18M8 13h3M8 17h2"/><path d="M16 14v4M14 16h4"/></svg>
                        </span>
                        <div><h3 data-editable="home-virtual-group-companion">همراهی و پشتیبانی آموزشی</h3><p>مدیریت مسیر یادگیری و دسترسی به راهنمایی</p></div>
                    </div>
                    <ul>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M7 14h3M7 17h2"/><circle cx="17" cy="16" r="3"/><path d="M17 14.5v1.7l1.1.7"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-calendar-title">تقویم آموزشی و ساعت ایران</strong><span data-editable="home-virtual-feature-calendar-desc">تقویم شمسی، مناسبت‌ها و ساعت رسمی ایران.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M8 2.8 6.5 4M16 2.8 17.5 4"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-age-title">محاسبه‌گر سن</strong><span data-editable="home-virtual-feature-age-desc">محاسبهٔ سن با تاریخ‌های شمسی، میلادی و قمری.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8zM5 2l.6 1.5L7 4l-1.4.5L5 6l-.6-1.5L3 4l1.4-.5z"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-ai-title">دستیار هوشمند اترک</strong><span data-editable="home-virtual-feature-ai-desc">راهنمایی هوشمند برای پرسش‌های آموزشی و استفاده از سایت.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M3 19V5M3 19h18"/><path d="m6 15 4-4 3 2 5-6"/><path d="M15 7h3v3"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-monitoring-title">نظارت و پیگیری آموزشی</strong><span data-editable="home-virtual-feature-monitoring-desc">پیگیری روند تحصیل و وضعیت آموزشی دانش‌آموز.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M4 13v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="12" width="4" height="7" rx="2"/><rect x="17" y="12" width="4" height="7" rx="2"/><path d="M17 19a4 4 0 0 1-4 3h-1"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-support-title">مشاوره و پشتیبانی</strong><span data-editable="home-virtual-feature-support-desc">دسترسی به راهنمایی و راه‌های ارتباط با مدرسه.</span></div></li>
                    </ul>
                </article>
            </div>
        </section>

        <!-- One independent store invitation card; clay icon is a single transparent image. -->
        <section class="atrak-home-store-entry" aria-labelledby="atrakHomeStoreTitle">
            <div class="atrak-home-store-copy">
                <span class="atrak-home-store-kicker">فروشگاه آموزشی اترک</span>
                <h2 id="atrakHomeStoreTitle" data-editable="home-store-entry-title">منابع آموزشی، متناسب با مسیر تو</h2>
                <p data-editable="home-store-entry-desc">اشتراک پایهٔ تحصیلی‌ات را انتخاب کن و به مجموعه‌ای از جزوه‌ها، آزمون‌ها و منابع آموزشی اترک دسترسی بگیر.</p>
                <div class="atrak-home-store-meta" aria-label="ویژگی‌های فروشگاه">
                    <span>۵ سطح دسترسی</span><span>پایه‌های ۷ تا ۱۲</span><span>اعتبار ۱ تا ۱۲ ماهه</span>
                </div>
                <button class="atrak-home-store-button" type="button" onclick="navigateTo('store')">
                    مشاهده اشتراک‌ها
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h2l2.2 10.1a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 1.9-1.4L21 9H8"/><circle cx="10.5" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>
                </button>
            </div>
            <div class="atrak-home-store-art" aria-hidden="true">
                <img src="assets/images/home-store-art.webp" alt="" width="640" height="600" loading="lazy" decoding="async" />
            </div>
        </section>

<div class="services-header fade-in-up">
            <div class="diamonds-group diamonds-left">
                <span class="diamond small"></span>
                <span class="diamond medium"></span>
                <span class="diamond large"></span>
            </div>
            <h2 class="services-title-text" style="display:flex; align-items:center; gap:8px;">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                <span data-editable="services-main-title">خدمات ما</span>
            </h2>
            <div class="diamonds-group diamonds-right">
                <span class="diamond small"></span>
                <span class="diamond medium"></span>
                <span class="diamond large"></span>
            </div>
        </div>

        <div class="services-grid fade-in-up" id="homeServicesGrid">
            <div class="service-card large-card" onclick="navigateTo('maghta')">
    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24">
        <path d="M3 5h18v14H3z"></path>
        <path d="M7 9h10"></path>
        <path d="M7 13h6"></path>
        <path d="M7 17h8"></path>
    </svg>

    <div class="img-frame-container">
        <img
            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80"
            class="zoom-img"
            alt="مقاطع تحصیلی"
            id="img-srv-maghta"
         decoding="async" loading="lazy">
        <div
            class="img-upload-overlay"
            onclick="event.stopPropagation(); triggerImageUpload('img-srv-maghta')"
        >
            تعویض عکس
        </div>
    </div>

    <h3 class="service-card-title" data-editable="srv-title-maghta">
        مقاطع تحصیلی
    </h3>
</div>
    <div class="service-card large-card" onclick="navigateTo('virtual-edu')">
        <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
        <div class="img-frame-container">
            <img src="${defaultImages.srvVirtual}" class="zoom-img" alt="آموزش مجازی" id="img-srv-1" decoding="async" loading="lazy">
            <div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-srv-1')">تعویض عکس</div>
        </div>
        <h3 class="service-card-title" data-editable="srv-title-1">آموزش مجازی</h3>
    </div>
    <div class="service-card large-card" onclick="navigateTo('monitoring')">
        <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
        <div class="img-frame-container">
            <img src="${defaultImages.srvMonitor}" class="zoom-img" alt="نظارت مستمر" id="img-srv-2" decoding="async" loading="lazy">
            <div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-srv-2')">تعویض عکس</div>
        </div>
        <h3 class="service-card-title" data-editable="srv-title-2">نظارت مستمر آموزشی</h3>
    </div>
    <div class="service-card large-card" onclick="navigateTo('support')">
        <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
        <div class="img-frame-container">
            <img src="${defaultImages.srvSupport}" class="zoom-img" alt="پشتیبان آموزشی" id="img-srv-3" decoding="async" loading="lazy">
            <div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-srv-3')">تعویض عکس</div>
        </div>
        <h3 class="service-card-title" data-editable="srv-title-3">پشتیبان آموزشی</h3>
    </div>
    <div class="service-card large-card" onclick="navigateTo('resources')">
        <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
        <div class="img-frame-container">
            <img src="${defaultImages.srvResources}" class="zoom-img" alt="منابع آموزشی" id="img-srv-4" decoding="async" loading="lazy">
            <div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-srv-4')">تعویض عکس</div>
        </div>
        <h3 class="service-card-title" data-editable="srv-title-4">منابع آموزشی</h3>
    </div>
    <div class="service-card large-card" onclick="navigateTo('certificate')">
        <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"></path></svg>
        <div class="img-frame-container">
            <img src="${defaultImages.srvCert}" class="zoom-img" alt="صدور مدرک" id="img-srv-5" decoding="async" loading="lazy">
            <div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-srv-5')">تعویض عکس</div>
        </div>
        <h3 class="service-card-title" data-editable="srv-title-5">صدور مدرک رسمی از آموزش و پرورش</h3>
    </div>
</div>
        <section class="atrak-advantages-section fade-in-up" id="atrakAdvantagesSection" dir="rtl" aria-labelledby="atrakAdvantagesTitle">
            <header class="atrak-advantages-heading">
                <span class="atrak-advantages-kicker">چرا اترک؟</span>
                <h2 class="atrak-advantages-title" id="atrakAdvantagesTitle">
                    <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                    <span data-editable="adv-title">مزایای آموزش از راه دور اترک</span>
                </h2>
                <p class="atrak-advantages-intro">سه گام ساده برای یادگیری منعطف‌تر و ادامه مسیر تحصیلی</p>
            </header>

            <div class="atrak-advantages-layout">
                <div class="atrak-advantages-tree" id="atrakAdvantagesTree" aria-label="مسیر مزایای آموزش از راه دور اترک">
                    <div class="atrak-advantages-track" aria-hidden="true"><span class="atrak-advantages-track-fill"></span></div>
                    <div class="atrak-advantages-list">
                        <article class="atrak-advantage-step" data-advantage-step="1">
                            <span class="atrak-advantage-node" aria-hidden="true">۱</span>
                            <div class="atrak-advantage-card">
                                <h3 data-editable="advantage-1-title">بهترین کیفیت با کمترین هزینه</h3>
                                <p data-editable="advantage-1-description">با صرف هزینه کمتر و با بالاترین کیفیت، از هرجای دنیا که هستید به‌صورت آنلاین آموزش ببینید و تمامی مطالب آموزشی را به‌صورت آفلاین چندین بار بازبینی کنید.</p>
                            </div>
                        </article>
                        <article class="atrak-advantage-step" data-advantage-step="2">
                            <span class="atrak-advantage-node" aria-hidden="true">۲</span>
                            <div class="atrak-advantage-card">
                                <h3 data-editable="advantage-2-title">منعطف بودن آموزش از راه دور</h3>
                                <p data-editable="advantage-2-description">وقت خودتون رو هرطور که می‌خواین تنظیم کنید تا به تمام کارهاتون برسید.</p>
                            </div>
                        </article>
                        <article class="atrak-advantage-step" data-advantage-step="3">
                            <span class="atrak-advantage-node" aria-hidden="true">۳</span>
                            <div class="atrak-advantage-card">
                                <h3 data-editable="advantage-3-title">دسترسی آسان</h3>
                                <p data-editable="advantage-3-description">در هر موقعیت جغرافیایی که قرار دارید به راحتی می‌تونید ادامه تحصیل بدید.</p>
                            </div>
                        </article>
                    </div>
                </div>

                <div class="img-frame-container atrak-advantages-visual" id="frame-classroom">
                    <img src="${defaultImages.classroom}" class="zoom-img" alt="کلاس مدرن مینیمال" id="img-classroom" decoding="async" loading="lazy">
                    <div class="img-upload-overlay" onclick="triggerImageUpload('img-classroom')">تعویض عکس</div>
                    <span class="atrak-advantages-visual-caption">یادگیری، قدم‌به‌قدم و در مسیر دلخواه شما</span>
                </div>
            </div>
        </section>
        <!-- =========================================================
     اخبار مدرسه آموزش از راه دور اترک
     ========================================================= -->

<section class="atrak-news-section fade-in-up" id="atrakNewsSection">
    <div class="atrak-news-header">
        <div class="atrak-news-heading-group">
            <div class="atrak-news-eyebrow">
                <span class="atrak-news-eyebrow-dot"></span>
                <span>ATRAK / JOURNAL</span>
                <span class="atrak-news-eyebrow-line"></span>
                <span class="atrak-news-eyebrow-local">رسانه مدرسه اترک</span>
            </div>
            <h2 class="atrak-news-title">
                <span data-editable="atrak-news-title">آخرین اخبار مدرسه</span>
            </h2>
            <p class="atrak-news-subtitle">
                <span data-editable="atrak-news-subtitle">رویدادها، خبرها و اطلاعیه‌های مدرسه آموزش از راه دور اترک</span>
            </p>
        </div>
        <button type="button" class="atrak-news-admin-btn" id="atrakNewsAdminButton" data-admin-visible="false" aria-hidden="true" onclick="openAtrakNewsAdmin()">
            <span aria-hidden="true">⚙</span> مدیریت اخبار
        </button>
    </div>

    <div class="atrak-news-slider-wrap">
        <div class="atrak-news-slider" id="atrakNewsSlider">
            <div class="atrak-news-track" id="atrakNewsTrack" role="region" aria-label="آخرین اخبار مدرسه اترک"></div>
        </div>
    </div>

    <div class="atrak-news-bottom">
        <span class="atrak-news-bottom-note">تازه‌ترین روایت‌ها و اطلاعیه‌های مدرسه</span>
        <button type="button" class="atrak-news-archive-btn" onclick="navigateTo('news-archive')">
            <span>مشاهده همه خبرها</span><b aria-hidden="true">←</b>
        </button>
    </div>
</section>


    `
});

;
/* js/main-views-04-virtual-and-lms.js */
/* Page-view templates extracted from main.js in their original order. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
window.__ATRAK_VIEWS_MODULE_PARTS.push({
'virtual-edu': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                <span data-editable="ve-main-heading">آموزش مجازی در مدرسه اترک</span>
            </h2>
            <p data-editable="ve-p1" style="font-size:15px; line-height:2; text-align:justify; margin-bottom:18px;">
                سیستم آموزش مجازی (آموزش از راه دور) سامانه‌ای است که به صورت الکترونیکی و خودکار مدیریت شده و برنامه‌های آموزشی یک مدرسه را آسان می‌کند. سیستم آموزش مجازی در مدرسه آموزش از راه دور اترک بصورت برگزاری کلاس‌های آنلاین می‌باشد و دانش‌آموزان در هر جای دنیا بدون هیچگونه محدودیتی می‌توانند در این کلاس‌ها شرکت کرده و با دبیر خود ارتباط گرفته و مباحث درسی را بطور کامل آموزش ببینند. چنانچه به هردلیلی نتوانند در ساعت مقرر در کلاس‌های آنلاین شرکت کنند، می‌توانند از آفلاین کلاس‌ها که در همین بخش قرار می‌گیرد، بدون هیچ محدودیتی استفاده نمایند.
            </p>
            <h3 style="color:var(--primary-purple); margin:20px 0 10px; font-weight:800; display:flex; align-items:center; gap:6px;">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
                <span data-editable="ve-sub-heading">آموزش مجازی چیست؟ آموزش مجازی اترک</span>
            </h3>
            <div data-editable="ve-p2" style="font-size:14.5px; line-height:1.9; text-align:justify; color:var(--text-muted);">
                <p style="margin-bottom:12px;">
                    سیستم مدیریت آموزش مجازی، سامانه‌ای است که روند آموزش از راه دور را به صورت الکترونیکی به صورت خودکار مدیریت می‌کند و مدیریت برنامه‌های آموزشی را در درون یک مدرسه آسان می‌کند. سیستم مدیریت آموزش مجازی، به عنوان یکی از اصلی‌ترین شاخه‌های آموزش مجازی، برای ارائه دوره‌های آموزش از راه دور توسعه یافته است. در عصر حاضر این سیستم آموزشی در بین کارشناسان و افراد مرتبط با حیطه آموزش کاملاً شناخته شده است. مدارس، آموزشگاه‌های غیردرسی، دانشگاه‌ها، مراکز پژوهشی از سیستم آموزش مجازی استفاده می‌کنند. به کمک این شیوه محدودیت‌های زمانی و مکانی در مورد فراگیری و آموزش برداشته شده و همین امر باعث انعطاف بیشتری برای امر آموزش مجازی شده است. به صورتی که شدت علاقه افراد در فراگیری مهارت‌های جدید و حضور در دوره‌های آموزشی جدید خود را افزایش داده است.
                </p>
                <p style="margin-bottom:12px;">
                    آموزش مجازی یکی از روش‌های آموزش از راه دور محسوب می‌گردد. سیستم آموزش مجازی یا <strong>e-learning</strong>، سیستمی است که فعالیت‌های آموزش‌گیرنده را ثبت و پیگیری می‌کند. این روش، روند یادگیری و آموزش را بصورت خودکار مدیریت می‌کند. یک سیستم مدیریت آموزش مجازی قوی، مدیریت اجرایی برنامه‌های آموزشی را تسهیل می‌کند و همچنین این نوع آموزش، دانش‌آموزان را به مشارکت و همکاری با سایر دانش‌آموزان هم‌تراز خود ترغیب می‌کند.
                </p>
                <p style="margin-bottom:12px;">
                    مدرسه آموزش مجازی فضایی است که برنامه‌های آموزشی در آن ارائه می‌شوند. استفاده دانش‌آموزان از این شیوه برای یادگیری و تحصیل در آن موقع که روی خط (آنلاین) حضور بهم می‌رسانند، همانند عمل وارد شدن دانش‌آموزان به کلاس حضوری است. دانش‌آموزان با کمک از آموزش مجازی، واحدهای درسی خود را انتخاب کرده و نیز مطالب درسی مرتبط با آن را دریافت می‌کنند و همچنین به شرکت در امتحان و تمرین‌های درسی مشغول می‌شوند. چنانچه می‌توانند با آموزش مجازی در ساعات مشخص شده با دبیران و سایر دانش‌آموزان ارتباط برقرار کنند.
                </p>
                <p>
                    در آموزش مجازی، سامانه لیست دانش‌آموزان را بر اساس کلاس‌بندی ثبت، اطلاعات دانش‌آموزان را ثبت کرده و گزارش‌های مورد نیاز بر اساس داده‌ها برای مدیر و دبیران تهیه می‌کند. دانش‌آموزان بعد از ثبت‌نام و تایید توسط مدرسه می‌توانند درس‌ها و اطلاعات را مشاهده کرده و درس دلخواه خود را انتخاب و به مطالعه بپردازند در حالیکه کلیه فعالیت‌های دانش‌آموزان و نتایج آنها در بانک‌های اطلاعاتی مربوط به هر دانش‌آموز ضبط خواهد شد.
                </p>
            </div>
        </section>
        <section class="glass-card fade-in-up atrak-virtual-capabilities" id="atrak-virtual-capabilities-v33" aria-labelledby="atrakVirtualCapabilitiesTitle">
            <div class="avf-heading">
                <div>
                    <span class="avf-eyebrow">ATRAK LEARNING ECOSYSTEM</span>
                    <h2 id="atrakVirtualCapabilitiesTitle" data-editable="ve-capabilities-title">امکانات آموزش مجازی اترک</h2>
                    <p data-editable="ve-capabilities-subtitle">کلاس‌ها، منابع، آزمایشگاه و ابزارهای یادگیری؛ همه در یک فضای یکپارچه.</p>
                </div>
                <span class="avf-heading-mark" aria-hidden="true">AT</span>
            </div>
            <div class="avf-feature-grid">
                <button class="avf-feature" type="button" onclick="navigateTo('lms-portal')">
                    <span class="avf-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M8 9l2.5 2.5L16 7"/></svg></span>
                    <span class="avf-copy"><strong data-editable="ve-feature-classes-title">کلاس‌های آنلاین و آفلاین</strong><small data-editable="ve-feature-classes-desc">ورود به سامانهٔ آموزشی، برنامهٔ کلاس‌ها و محتوای درسی.</small></span>
                    <span class="avf-arrow" aria-hidden="true">←</span>
                </button>
                <button class="avf-feature" type="button" onclick="navigateTo('lms-portal')">
                    <span class="avf-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H20v17H5.5A2.5 2.5 0 0 0 3 22z"/><path d="M3 18.5A2.5 2.5 0 0 1 5.5 16H20M7 7h9M7 11h7"/></svg></span>
                    <span class="avf-copy"><strong data-editable="ve-feature-library-title">کتابخانهٔ اختصاصی هر درس</strong><small data-editable="ve-feature-library-desc">جزوه‌ها، متن کتاب، پرسش‌های درسی و منابع هر درس.</small></span>
                    <span class="avf-arrow" aria-hidden="true">←</span>
                </button>
                <button class="avf-feature" type="button" onclick="navigateTo('resources')">
                    <span class="avf-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5z"/><path d="M15 3v5h5M8 12h8M8 16h8"/></svg></span>
                    <span class="avf-copy"><strong data-editable="ve-feature-resources-title">منابع و کتاب‌های درسی</strong><small data-editable="ve-feature-resources-desc">دسترسی به منابع آموزشی و فایل‌های ثبت‌شدهٔ مدرسه.</small></span>
                    <span class="avf-arrow" aria-hidden="true">←</span>
                </button>
                <button class="avf-feature" type="button" onclick="navigateTo('exam-center')">
                    <span class="avf-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 4h8M9 3h6v3H9zM6 5H4v16h16V5h-2"/><path d="m8 13 2.5 2.5L16 10"/></svg></span>
                    <span class="avf-copy"><strong data-editable="ve-feature-exam-title">بانک سؤال و آزمون‌ساز</strong><small data-editable="ve-feature-exam-desc">تمرین، آزمون‌های مبحثی و جامع و پاسخ‌نامه.</small></span>
                    <span class="avf-arrow" aria-hidden="true">←</span>
                </button>
                <button class="avf-feature" type="button" onclick="if(window.AtrakVirtualLab&amp;&amp;typeof window.AtrakVirtualLab.open==='function'){window.AtrakVirtualLab.open();}else{var b=document.getElementById('atrakVirtualLabLauncher');if(b)b.click();}">
                    <span class="avf-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9.2A2 2 0 0 0 6.8 21h10.4a2 2 0 0 0 1.8-2.8L14 9V3"/><path d="M8 15h8M10 12h4"/></svg></span>
                    <span class="avf-copy"><strong data-editable="ve-feature-lab-title">آزمایشگاه سه‌بعدی</strong><small data-editable="ve-feature-lab-desc">محیط تعاملی برای مشاهده و تجربهٔ مفاهیم علمی.</small></span>
                    <span class="avf-arrow" aria-hidden="true">↗</span>
                </button>
                <button class="avf-feature" type="button" onclick="if(window.AtrakMathToolbox&amp;&amp;typeof window.AtrakMathToolbox.open==='function')window.AtrakMathToolbox.open();">
                    <span class="avf-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 19V5M4 19h17M7 15l4-5 3 2 5-7"/><path d="M16 5h3v3"/></svg></span>
                    <span class="avf-copy"><strong data-editable="ve-feature-math-title">استودیوی ریاضی</strong><small data-editable="ve-feature-math-desc">آمار، نمودار، معادله، ماتریس و بردار.</small></span>
                    <span class="avf-arrow" aria-hidden="true">↗</span>
                </button>
                <button class="avf-feature" type="button" onclick="if(window.AtrakMathToolbox&amp;&amp;typeof window.AtrakMathToolbox.openCalculatorModes==='function')window.AtrakMathToolbox.openCalculatorModes();else if(window.AtrakEngineeringCalculator)window.AtrakEngineeringCalculator.open();">
                    <span class="avf-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="2.5" width="14" height="19" rx="2.2"/><path d="M8 6h8M8 11h2m4 0h2M8 15h2m4 0h2M8 18h2m4 0h2"/></svg></span>
                    <span class="avf-copy"><strong data-editable="ve-feature-calculator-title">ماشین‌حساب و تبدیل واحد</strong><small data-editable="ve-feature-calculator-desc">محاسبات علمی، درصد، کسر، تبدیل واحد و عدد به حروف.</small></span>
                    <span class="avf-arrow" aria-hidden="true">↗</span>
                </button>
                <button class="avf-feature" type="button" onclick="var b=document.getElementById('atrakCalendarLauncher');if(b)b.click();">
                    <span class="avf-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 14h3M8 17h2"/></svg></span>
                    <span class="avf-copy"><strong data-editable="ve-feature-calendar-title">تقویم آموزشی و ساعت ایران</strong><small data-editable="ve-feature-calendar-desc">تقویم شمسی، مناسبت‌ها و ساعت رسمی ایران.</small></span>
                    <span class="avf-arrow" aria-hidden="true">↗</span>
                </button>
                <button class="avf-feature" type="button" onclick="if(window.AtrakAgeCalculator&amp;&amp;typeof window.AtrakAgeCalculator.open==='function')window.AtrakAgeCalculator.open();">
                    <span class="avf-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M8 2.8 6 5M16 2.8 18 5"/></svg></span>
                    <span class="avf-copy"><strong data-editable="ve-feature-age-title">محاسبه‌گر سن</strong><small data-editable="ve-feature-age-desc">محاسبهٔ سن با تاریخ‌های شمسی، میلادی و قمری.</small></span>
                    <span class="avf-arrow" aria-hidden="true">↗</span>
                </button>
                <button class="avf-feature" type="button" onclick="if(window.atrakAiOpen)window.atrakAiOpen();else navigateTo('faq');">
                    <span class="avf-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/><circle cx="12" cy="12" r="4"/></svg></span>
                    <span class="avf-copy"><strong data-editable="ve-feature-ai-title">دستیار هوشمند اترک</strong><small data-editable="ve-feature-ai-desc">راهنمایی هوشمند برای پرسش‌های آموزشی و استفاده از سایت.</small></span>
                    <span class="avf-arrow" aria-hidden="true">↗</span>
                </button>
                <button class="avf-feature" type="button" onclick="navigateTo('monitoring')">
                    <span class="avf-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 19V5M3 19h18M6 15l4-4 3 2 5-7"/><circle cx="18" cy="6" r="2"/></svg></span>
                    <span class="avf-copy"><strong data-editable="ve-feature-monitoring-title">نظارت و پیگیری آموزشی</strong><small data-editable="ve-feature-monitoring-desc">پیگیری روند تحصیل و وضعیت آموزشی دانش‌آموز.</small></span>
                    <span class="avf-arrow" aria-hidden="true">←</span>
                </button>
                <button class="avf-feature" type="button" onclick="navigateTo('support-center')">
                    <span class="avf-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 13v-1a8 8 0 0 1 16 0v1M6 13h2v6H6a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2ZM18 13h-2v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2Z"/><path d="M16 20h-4"/></svg></span>
                    <span class="avf-copy"><strong data-editable="ve-feature-support-title">مشاوره و پشتیبانی</strong><small data-editable="ve-feature-support-desc">دسترسی به راهنمایی و راه‌های ارتباط با مدرسه.</small></span>
                    <span class="avf-arrow" aria-hidden="true">←</span>
                </button>
            </div>
        </section>

        <section class="glass-card fade-in-up">
            <div class="grid-2col">
                <div>
                    <h3 style="color:var(--primary-purple); margin-bottom:16px; font-weight:800; display:flex; align-items:center; gap:6px;">
                        <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                        <span data-editable="ve-features-title">مهم‌ترین ویژگی‌های استفاده از سیستم آموزش مجازی</span>
                    </h3>
                    <ol style="padding-right:20px; line-height:2.1; font-size:15px;" data-editable="ve-features-list">
                        <li>کاهش هزینه‌های رفت و آمد و جلوگیری از هدر رفتن زمان دانش‌آموز</li>
                        <li>آموزش همزمان تعداد زیادی از دانش‌آموزان در یک زمان</li>
                        <li>امکان ارزیابی دانش‌آموز همانند کلاس‌های حضوری</li>
                        <li>استفاده از تجهیزات الکترونیکی کمک آموزشی مناسب به همراه عکس و فیلم</li>
                        <li>کسب مهارت دانش‌آموزان در افزایش کیفیت یادگیری مطالب درسی</li>
                    </ol>
                </div>
                <div class="img-frame-container" id="frame-features">
                    <img src="${defaultImages.srvVirtual}" class="zoom-img" alt="ویژگی‌های آموزش مجازی" id="img-features" decoding="async" loading="lazy">
                    <div class="img-upload-overlay" onclick="triggerImageUpload('img-features')">تعویض عکس</div>
                </div>
            </div>
        </section>
        <section class="glass-card fade-in-up">
            <h3 style="color:var(--primary-purple); margin-bottom:14px; font-weight:800; display:flex; align-items:center; gap:6px;">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                <span data-editable="ve-ops-heading">عملکرد مدرسه مجازی چگونه است؟</span>
            </h3>
            <div data-editable="ve-ops-text" style="font-size:15px; line-height:2; text-align:justify;">
                <p style="margin-bottom:12px;">
                    هر آنچه که از لحاظ کیفیت آموزش در مدارس روزانه انتظار می‌رود در مدارس مجازی نیز می‌توان یافت اما باید دقت کرد که برخی عملکردها و سیستم‌ها در آموزش مجازی متفاوت است.
                </p>
                <p style="margin-bottom:12px;">
                    مدرسه مجازی بصورت ترمی واحدی بوده و عملکرد سیستم مدرسه مجازی مانند سیستم دانشگاه‌ها می‌باشد یعنی هر سال تحصیلی شامل <strong>ترم اول</strong> که از مهر ماه تا پایان آذر ماه است، <strong>ترم دوم</strong> که از ابتدای بهمن تا آخر اردیبهشت ماه است و <strong>ترم تابستان</strong> که شروع ترم تابستان از تیر و پایان آن آخر مرداد است، می‌باشد.
                </p>
                <p>
                    دانش‌آموزان در سیستم آموزش مجازی طبق برنامه هفتگی مشخصی باتوجه به انتخاب واحد هر ترم خود سر کلاس‌های آنلاین حاضر می‌شوند و سپس می‌توانند همان کلاس‌ها را بصورت آفلاین مطالعه و مرور کنند.
                </p>
            </div>
        </section>
        <section class="glass-card fade-in-up">
            <h3 style="color:var(--primary-purple); margin-bottom:10px; font-weight:800; display:flex; align-items:center; gap:6px;">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                <span data-editable="ve-faq-title">سوالات متداول آموزش مجازی</span>
            </h3>
            <div class="faq-list">
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question">
                        <span><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span data-editable="faq-q1">آموزش مجازی چیست؟</span></span>
                        <span class="faq-icon">▼</span>
                    </div>
                    <div class="faq-answer" data-editable="faq-a1">آموزش مجازی نوعی آموزش از راه دور است که در آن معلم و دانش‌آموز از طریق اینترنت و سامانه‌های آنلاین با هم در ارتباط هستند.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question">
                        <span><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span data-editable="faq-q2">مدرسه آموزش مجازی چه مزایایی دارد؟</span></span>
                        <span class="faq-icon">▼</span>
                    </div>
                    <div class="faq-answer" data-editable="faq-a2">مدرسه آموزش مجازی باعث صرفه‌جویی در زمان و هزینه می‌شود و دانش‌آموزان می‌توانند بدون محدودیت مکانی به کلاس‌ها دسترسی داشته باشند.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question">
                        <span><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span data-editable="faq-q3">آیا آموزش مجازی با مدرک معتبر ارائه می‌شود؟</span></span>
                        <span class="faq-icon">▼</span>
                    </div>
                    <div class="faq-answer" data-editable="faq-a3">بله، دوره‌های آموزش از راه دور مدرسه اترک با مدرک رسمی وزارت آموزش و پرورش برگزار می‌شوند که کاملاً قابل استعلام و استفاده رسمی است.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question">
                        <span><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span data-editable="faq-q4">چه کسانی می‌توانند از آموزش مجازی استفاده کنند؟</span></span>
                        <span class="faq-icon">▼</span>
                    </div>
                    <div class="faq-answer" data-editable="faq-a4">همه افراد از دانش‌آموزان گرفته تا کارمندان و علاقه‌مندان به یادگیری مهارت‌های جدید و بازماندگان از تحصیل می‌توانند از آموزش مجازی استفاده کنند.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question">
                        <span><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span data-editable="faq-q5">کیفیت آموزش مجازی چگونه است؟</span></span>
                        <span class="faq-icon">▼</span>
                    </div>
                    <div class="faq-answer" data-editable="faq-a5">کیفیت مدرسه آموزش مجازی به محتوای آموزشی، تجربه اساتید و امکانات پلتفرم وابسته است و در بسیاری موارد به دلیل امکان بازبینی درس‌ها حتی از آموزش حضوری نیز بهتر است.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question">
                        <span><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span data-editable="faq-q6">آموزش مجازی با مدرک معتبر چه کمکی به رزومه می‌کند؟</span></span>
                        <span class="faq-icon">▼</span>
                    </div>
                    <div class="faq-answer" data-editable="faq-a6">داشتن مدرک معتبر از دوره‌های آموزش مجازی می‌تواند نشان‌دهنده توانایی یادگیری آنلاین، نظم شخصی و ارتقای شغلی فرد باشد.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question">
                        <span><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span data-editable="faq-q7">آیا آموزش مجازی برای کودکان مناسب است؟</span></span>
                        <span class="faq-icon">▼</span>
                    </div>
                    <div class="faq-answer" data-editable="faq-a7">بله، آموزش مجازی با محتوای متناسب می‌تواند گزینه‌ای مناسب برای آموزش کودکان باشد، به شرط نظارت والدین.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question">
                        <span><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span data-editable="faq-q8">چگونه می‌توان بهترین نتیجه از آموزش مجازی گرفت؟</span></span>
                        <span class="faq-icon">▼</span>
                    </div>
                    <div class="faq-answer" data-editable="faq-a8">با داشتن برنامه‌ریزی درست، ایجاد محیط یادگیری آرام و پیگیری مداوم تمرین‌ها می‌توان بهترین نتیجه را از آموزش مجازی گرفت.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question">
                        <span><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span data-editable="faq-q9">معایب آموزش مجازی چیست؟</span></span>
                        <span class="faq-icon">▼</span>
                    </div>
                    <div class="faq-answer" data-editable="faq-a9">یکی از معایب مدرسه آموزش مجازی نیاز به اینترنت پایدار است و همچنین ممکن است تعامل حضوری کمتری میان معلم و دانش‌آموز برقرار شود که با جلسات آنلاین تعاملی جبران می‌شود.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question">
                        <span><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span data-editable="faq-q10">چگونه مطمئن شویم دوره آموزش مجازی معتبر است؟</span></span>
                        <span class="faq-icon">▼</span>
                    </div>
                    <div class="faq-answer" data-editable="faq-a10">با بررسی مجوزهای رسمی موسسه، تاییدیه آموزش و پرورش، اعتبار مدرک و امکان استعلام کد دانش‌آموزی، می‌توان از معتبر بودن دوره آموزش مجازی مطمئن شد.</div>
                </div>
            </div>
        </section>
        <div class="laser-box-wrapper fade-in-up" role="button" tabindex="0" aria-label="ورود به سامانه محتوا" onclick="openLmsFromVirtualEdu(event)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openLmsFromVirtualEdu(event)}">
            <div class="laser-box-inner">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                <span data-editable="ve-lms-cta">برای دریافت فیلم‌ها و جزوه‌ها کلیک کنید (ورود به سامانه محتوا)</span>
            </div>
        </div>
    `,

    'lms-portal': `
        <section class="glass-card fade-in-up">
            <div id="atrakStudentWelcome" class="atrak-student-welcome" dir="rtl" aria-live="polite" hidden>
                <span class="atrak-student-welcome-mark" aria-hidden="true">✦</span>
                <div class="atrak-student-welcome-copy">
                    <h3 id="atrakStudentWelcomeTitle">سلام 👋</h3>
                    <p id="atrakStudentWelcomeCaption">به فضای آموزشی اختصاصی اترک خوش آمدی.</p>
                </div>
                <button id="atrakStudentWelcomeSpeak" class="atrak-student-welcome-speak" type="button" onclick="speakAtrakStudentWelcome()" hidden aria-label="پخش دوباره خوشامدگویی">
                    <span aria-hidden="true">🔊</span> شنیدن خوشامدگویی
                </button>
            </div>
            <div style="text-align:center; padding:15px;">
                <h2 style="color:var(--primary-purple); margin:12px 0; font-weight:800; display:inline-flex; align-items:center; gap:8px;">
                    <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
                    <span data-editable="lms-title">به بخش آموزش مجازی مدرسه اترک خوش آمدید</span>
                </h2>
                <p data-editable="lms-sub" style="font-size:16px; color:var(--text-muted); max-width:800px; margin:0 auto 25px; line-height:2;">
                    شما در این بخش به تمامی ویدیوها و جزوه‌های آموزشی تمامی درس‌ها دسترسی دارید و می‌توانید از آن‌ها استفاده کنید.
                </p>
            </div>
            <!-- =====================================================
     جستجوی مطالب آموزشی
     فقط داخل سامانه آموزش مجازی
     ===================================================== -->

<div
    style="
        max-width:850px;
        margin:0 auto 25px;
    "
>

    <div
        style="
            display:flex;
            align-items:center;
            gap:10px;
            padding:10px;
            border:1px solid var(--card-border);
            background:var(--card-bg);
            border-radius:16px;
            box-shadow:var(--glass-shadow);
        "
    >

        <span
            style="
                font-size:22px;
                color:var(--accent-pink);
                padding:0 5px;
            "
        >
            🔎
        </span>

        <input
            aria-label="جستجوی مطالب آموزشی"
            id="lmsMaterialSearch"
            type="search"
            placeholder="جستجوی فیلم، جزوه و مطالب آموزشی..."
            oninput="searchLmsMaterials()"
            style="
                flex:1;
                min-width:0;
                border:none;
                outline:none;
                background:transparent;
                color:var(--text-color);
                font-family:inherit;
                font-size:14px;
                padding:9px 5px;
                text-align:right;
            "
        >

    </div>

    <div
        id="lmsSearchResults"
        style="
            display:none;
            grid-template-columns:
                repeat(auto-fit, minmax(240px, 1fr));
            gap:12px;
            margin-top:12px;
        "
    >
    </div>

</div>
            <div class="drilldown-grid">
                <div class="drilldown-card" onclick="navigateTo('lms-theory')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <h3 data-editable="lms-card1-title" style="font-size:18px; font-weight:800;">دروس نظری</h3>
                    <p data-editable="lms-card1-sub" style="font-size:13px; color:var(--text-muted); margin-top:8px;">رشته‌های تجربی، ریاضی، انسانی (متوسطه اول و دوم)</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('lms-kardanesh')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                    <h3 data-editable="lms-card2-title" style="font-size:18px; font-weight:800;">کاردانش و فنی‌حرفه‌ای</h3>
                    <p data-editable="lms-card2-sub" style="font-size:13px; color:var(--text-muted); margin-top:8px;">مهارت‌های فنی، کامپیوتر، حسابداری و گرافیک</p>
                </div>
            </div>
            <a href="http://www.chap.sch.ir/" target="_blank" rel="noopener noreferrer" aria-label="ورود به سایت چاپ وزارت آموزش و پرورش" class="laser-box-wrapper" style="margin-top: 30px;">
                <div class="laser-box-inner" style="justify-content: center; gap: 12px;">
                    <svg class="topic-icon-svg" style="width:28px; height:28px; margin:0;" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    <span data-editable="lms-chap-link">برای دسترسی رایگان به تمامی دروس آموزشی کلیک کنید</span>
                </div>
            </a>
            <div class="img-frame-container" style="aspect-ratio: 21/9; margin-top:20px;" id="frame-lms-main">
                <img src="${defaultImages.slide1}" class="zoom-img" alt="پنل ویدیوها و جزوات" id="img-lms-main" decoding="async" loading="lazy">
                <div class="img-upload-overlay" onclick="triggerImageUpload('img-lms-main')">بارگذاری عکس یا پوستر اختصاصی</div>
            </div>
        </section>
    `,

    'lms-theory': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                <span data-editable="lms-theory-title">دروس نظری - انتخاب مقطع تحصیلی</span>
            </h2>
            <div class="drilldown-grid">
                <div class="drilldown-card" onclick="navigateTo('lms-theory-m1')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
                    <h3 data-editable="lms-theory-m1-title" style="font-size:18px; font-weight:800;">متوسطه اول</h3>
                    <p data-editable="lms-theory-m1-sub" style="font-size:13px; color:var(--text-muted); margin-top:8px;">پایه‌های هفتم، هشتم و نهم</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('lms-theory-m2')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
                    <h3 data-editable="lms-theory-m2-title" style="font-size:18px; font-weight:800;">متوسطه دوم</h3>
                    <p data-editable="lms-theory-m2-sub" style="font-size:13px; color:var(--text-muted); margin-top:8px;">پایه‌های دهم، یازدهم و دوازدهم</p>
                </div>
            </div>
        </section>
    `,

    'lms-theory-m1': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
                <span data-editable="m1-main-title">مقطع متوسطه اول</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">لطفاً پایه تحصیلی مورد نظر خود را انتخاب کنید:</p>
            <div class="drilldown-grid">
                <div class="drilldown-card" onclick="navigateTo('m1-p7')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m1-p7" style="font-size:18px; font-weight:800;">پایه هفتم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه هفتم متوسطه اول</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m1-p8')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m1-p8" style="font-size:18px; font-weight:800;">پایه هشتم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه هشتم متوسطه اول</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m1-p9')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m1-p9" style="font-size:18px; font-weight:800;">پایه نهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه نهم متوسطه اول</p>
                </div>
            </div>
        </section>
    `
});

;
/* js/main-views-05-middle-school-and-lesson-pages.js */
/* Page-view templates extracted from main.js in their original order. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
window.__ATRAK_VIEWS_MODULE_PARTS.push({
'm1-p7': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m1-p7-title">پایه هفتم - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید تا محتوای آن را مشاهده کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                <div class="service-card" onclick="navigateTo('m1-p7-lesson1')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="قرآن" id="img-m1-p7-1" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-1')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson1-name">قرآن</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson2')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="پیام‌های آسمانی" id="img-m1-p7-2" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-2')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson2-name">پیام‌های آسمانی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson3')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="فارسی" id="img-m1-p7-3" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-3')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson3-name">فارسی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson4')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="ریاضی" id="img-m1-p7-4" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-4')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson4-name">ریاضی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson5')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="علوم" id="img-m1-p7-5" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-5')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson5-name">علوم</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson6')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="مطالعات اجتماعی" id="img-m1-p7-6" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-6')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson6-name">مطالعات اجتماعی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson7')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1585149208996-5565c60e2b6c?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="عربی" id="img-m1-p7-7" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-7')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson7-name">عربی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson8')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="انگلیسی" id="img-m1-p7-8" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-8')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson8-name">انگلیسی</h3>
                </div>
            </div>
        </section>
    `,

    'm1-p8': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m1-p8-title">پایه هشتم - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید تا محتوای آن را مشاهده کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                <div class="service-card" onclick="navigateTo('m1-p8-lesson1')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="قرآن" id="img-m1-p8-1" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-1')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson1-name">قرآن</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson2')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="پیام‌های آسمانی" id="img-m1-p8-2" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-2')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson2-name">پیام‌های آسمانی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson3')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="فارسی" id="img-m1-p8-3" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-3')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson3-name">فارسی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson4')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="ریاضی" id="img-m1-p8-4" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-4')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson4-name">ریاضی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson5')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="علوم" id="img-m1-p8-5" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-5')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson5-name">علوم</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson6')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="مطالعات اجتماعی" id="img-m1-p8-6" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-6')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson6-name">مطالعات اجتماعی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson7')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1585149208996-5565c60e2b6c?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="عربی" id="img-m1-p8-7" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-7')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson7-name">عربی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson8')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="انگلیسی" id="img-m1-p8-8" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-8')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson8-name">انگلیسی</h3>
                </div>
            </div>
        </section>
    `,

    'm1-p9': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m1-p9-title">پایه نهم - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید تا محتوای آن را مشاهده کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                <div class="service-card" onclick="navigateTo('m1-p9-lesson1')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="قرآن" id="img-m1-p9-1" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-1')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson1-name">قرآن</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson2')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="پیام‌های آسمانی" id="img-m1-p9-2" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-2')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson2-name">پیام‌های آسمانی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson3')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="فارسی" id="img-m1-p9-3" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-3')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson3-name">فارسی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson4')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="ریاضی" id="img-m1-p9-4" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-4')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson4-name">ریاضی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson5')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="علوم" id="img-m1-p9-5" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-5')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson5-name">علوم</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson6')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="مطالعات اجتماعی" id="img-m1-p9-6" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-6')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson6-name">مطالعات اجتماعی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson7')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1585149208996-5565c60e2b6c?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="عربی" id="img-m1-p9-7" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-7')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson7-name">عربی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson8')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80" class="zoom-img" alt="انگلیسی" id="img-m1-p9-8" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-8')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson8-name">انگلیسی</h3>
                </div>
            </div>
        </section>
    `,

       // ====== صفحات محتوا دروس پایه هفتم ======
'm1-p7-lesson1': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson1-title">پایه هفتم - قرآن</span></h2>${lessonCards('m1-p7-lesson1', 'قرآن')}</section>`,

'm1-p7-lesson2': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson2-title">پایه هفتم - پیام‌های آسمانی</span></h2>${lessonCards('m1-p7-lesson2', 'پیام‌های آسمانی')}</section>`,

'm1-p7-lesson3': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson3-title">پایه هفتم - فارسی</span></h2>${lessonCards('m1-p7-lesson3', 'فارسی')}</section>`,

'm1-p7-lesson4': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson4-title">پایه هفتم - ریاضی</span></h2>${lessonCards('m1-p7-lesson4', 'ریاضی')}</section>`,

'm1-p7-lesson5': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson5-title">پایه هفتم - علوم</span></h2>${lessonCards('m1-p7-lesson5', 'علوم')}</section>`,

'm1-p7-lesson6': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson6-title">پایه هفتم - مطالعات اجتماعی</span></h2>${lessonCards('m1-p7-lesson6', 'مطالعات اجتماعی')}</section>`,

'm1-p7-lesson7': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson7-title">پایه هفتم - عربی</span></h2>${lessonCards('m1-p7-lesson7', 'عربی')}</section>`,

'm1-p7-lesson8': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson8-title">پایه هفتم - انگلیسی</span></h2>${lessonCards('m1-p7-lesson8', 'انگلیسی')}</section>`,


// ====== صفحات محتوا دروس پایه هشتم ======
'm1-p8-lesson1': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson1-title">پایه هشتم - قرآن</span></h2>${lessonCards('m1-p8-lesson1', 'قرآن')}</section>`,

'm1-p8-lesson2': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson2-title">پایه هشتم - پیام‌های آسمانی</span></h2>${lessonCards('m1-p8-lesson2', 'پیام‌های آسمانی')}</section>`,

'm1-p8-lesson3': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson3-title">پایه هشتم - فارسی</span></h2>${lessonCards('m1-p8-lesson3', 'فارسی')}</section>`,

'm1-p8-lesson4': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson4-title">پایه هشتم - ریاضی</span></h2>${lessonCards('m1-p8-lesson4', 'ریاضی')}</section>`,

'm1-p8-lesson5': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson5-title">پایه هشتم - علوم</span></h2>${lessonCards('m1-p8-lesson5', 'علوم')}</section>`,

'm1-p8-lesson6': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson6-title">پایه هشتم - مطالعات اجتماعی</span></h2>${lessonCards('m1-p8-lesson6', 'مطالعات اجتماعی')}</section>`,

'm1-p8-lesson7': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson7-title">پایه هشتم - عربی</span></h2>${lessonCards('m1-p8-lesson7', 'عربی')}</section>`,

'm1-p8-lesson8': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson8-title">پایه هشتم - انگلیسی</span></h2>${lessonCards('m1-p8-lesson8', 'انگلیسی')}</section>`,


// ====== صفحات محتوا دروس پایه نهم ======
'm1-p9-lesson1': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson1-title">پایه نهم - قرآن</span></h2>${lessonCards('m1-p9-lesson1', 'قرآن')}</section>`,

'm1-p9-lesson2': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson2-title">پایه نهم - پیام‌های آسمانی</span></h2>${lessonCards('m1-p9-lesson2', 'پیام‌های آسمانی')}</section>`,

'm1-p9-lesson3': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson3-title">پایه نهم - فارسی</span></h2>${lessonCards('m1-p9-lesson3', 'فارسی')}</section>`,

'm1-p9-lesson4': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson4-title">پایه نهم - ریاضی</span></h2>${lessonCards('m1-p9-lesson4', 'ریاضی')}</section>`,

'm1-p9-lesson5': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson5-title">پایه نهم - علوم</span></h2>${lessonCards('m1-p9-lesson5', 'علوم')}</section>`,

'm1-p9-lesson6': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson6-title">پایه نهم - مطالعات اجتماعی</span></h2>${lessonCards('m1-p9-lesson6', 'مطالعات اجتماعی')}</section>`,

'm1-p9-lesson7': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson7-title">پایه نهم - عربی</span></h2>${lessonCards('m1-p9-lesson7', 'عربی')}</section>`,

'm1-p9-lesson8': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson8-title">پایه نهم - انگلیسی</span></h2>${lessonCards('m1-p9-lesson8', 'انگلیسی')}</section>`
});

;
/* js/main-views-06-upper-grades-and-theory.js */
/* Page-view templates extracted from main.js in their original order. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
window.__ATRAK_VIEWS_MODULE_PARTS.push({
'lms-theory-m2': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
                <span data-editable="m2-main-title">مقطع متوسطه دوم</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">لطفاً رشته تحصیلی مورد نظر خود را انتخاب کنید:</p>
            <div class="drilldown-grid">
                <div class="drilldown-card" onclick="navigateTo('m2-riazi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                    <h3 data-editable="m2-riazi-title" style="font-size:18px; font-weight:800;">رشته ریاضی</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس تخصصی رشته ریاضی فیزیک</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-tajrobi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <h3 data-editable="m2-tajrobi-title" style="font-size:18px; font-weight:800;">رشته تجربی</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس تخصصی رشته علوم تجربی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-ensani')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-ensani-title" style="font-size:18px; font-weight:800;">رشته انسانی</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس تخصصی رشته علوم انسانی</p>
                </div>
            </div>
        </section>
    `,

    // ====== رشته ریاضی ======
    'm2-riazi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                <span data-editable="m2-riazi-page-title">رشته ریاضی - انتخاب پایه</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">لطفاً پایه تحصیلی مورد نظر خود را انتخاب کنید:</p>
            <div class="drilldown-grid">
                <div class="drilldown-card" onclick="navigateTo('m2-p10-riazi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p10-riazi" style="font-size:18px; font-weight:800;">پایه دهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه دهم رشته ریاضی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-p11-riazi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p11-riazi" style="font-size:18px; font-weight:800;">پایه یازدهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه یازدهم رشته ریاضی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-p12-riazi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p12-riazi" style="font-size:18px; font-weight:800;">پایه دوازدهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه دوازدهم رشته ریاضی</p>
                </div>
            </div>
        </section>
    `,

    // ====== رشته تجربی ======
    'm2-tajrobi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                <span data-editable="m2-tajrobi-page-title">رشته تجربی - انتخاب پایه</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">لطفاً پایه تحصیلی مورد نظر خود را انتخاب کنید:</p>
            <div class="drilldown-grid">
                <div class="drilldown-card" onclick="navigateTo('m2-p10-tajrobi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p10-tajrobi" style="font-size:18px; font-weight:800;">پایه دهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه دهم رشته تجربی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-p11-tajrobi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p11-tajrobi" style="font-size:18px; font-weight:800;">پایه یازدهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه یازدهم رشته تجربی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-p12-tajrobi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p12-tajrobi" style="font-size:18px; font-weight:800;">پایه دوازدهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه دوازدهم رشته تجربی</p>
                </div>
            </div>
        </section>
    `,

    // ====== رشته انسانی ======
    'm2-ensani': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m2-ensani-page-title">رشته انسانی - انتخاب پایه</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">لطفاً پایه تحصیلی مورد نظر خود را انتخاب کنید:</p>
            <div class="drilldown-grid">
                <div class="drilldown-card" onclick="navigateTo('m2-p10-ensani')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p10-ensani" style="font-size:18px; font-weight:800;">پایه دهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه دهم رشته انسانی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-p11-ensani')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p11-ensani" style="font-size:18px; font-weight:800;">پایه یازدهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه یازدهم رشته انسانی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-p12-ensani')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p12-ensani" style="font-size:18px; font-weight:800;">پایه دوازدهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه دوازدهم رشته انسانی</p>
                </div>
            </div>
        </section>
    `,

    // ====== پایه دهم انسانی ======
    'm2-p10-ensani': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m2-p10-ensani-title">پایه دهم انسانی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('فارسی', 'm2-p10-ensani-farsi', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('علوم و فنون ادبی', 'm2-p10-ensani-uloom', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80', '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p10-ensani-din', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('عربی', 'm2-p10-ensani-arabi', 'https://images.unsplash.com/photo-1585149208996-5565c60e2b6c?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('ریاضی و آمار', 'm2-p10-ensani-riazi', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('جغرافیای ایران', 'm2-p10-ensani-joghrafia', 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تاریخ', 'm2-p10-ensani-tarikh', 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('جامعه شناسی', 'm2-p10-ensani-jame', 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>')}
                ${subjectCard('اقتصاد', 'm2-p10-ensani-eghtesad', 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('منطق', 'm2-p10-ensani-mantegh', 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4M12 8h.01"></path>')}
                ${subjectCard('انگلیسی', 'm2-p10-ensani-english', 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
            </div>
        </section>
    `,

    // ====== پایه یازدهم انسانی ======
    'm2-p11-ensani': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m2-p11-ensani-title">پایه یازدهم انسانی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('فارسی', 'm2-p11-ensani-farsi', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('علوم و فنون ادبی', 'm2-p11-ensani-uloom', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80', '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p11-ensani-din', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('عربی', 'm2-p11-ensani-arabi', 'https://images.unsplash.com/photo-1585149208996-5565c60e2b6c?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('ریاضی و آمار', 'm2-p11-ensani-riazi', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('جغرافیای ایران', 'm2-p11-ensani-joghrafia', 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تاریخ', 'm2-p11-ensani-tarikh', 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('جامعه شناسی', 'm2-p11-ensani-jame', 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>')}
                ${subjectCard('اقتصاد', 'm2-p11-ensani-eghtesad', 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('منطق', 'm2-p11-ensani-mantegh', 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4M12 8h.01"></path>')}
                ${subjectCard('فلسفه', 'm2-p11-ensani-falsafe', 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('روان شناسی', 'm2-p11-ensani-ravan', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80', '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.78-8.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p11-ensani-english', 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
            </div>
        </section>
    `,

    // ====== پایه دوازدهم انسانی ======
    'm2-p12-ensani': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m2-p12-ensani-title">پایه دوازدهم انسانی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('فارسی', 'm2-p12-ensani-farsi', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('علوم و فنون ادبی', 'm2-p12-ensani-uloom', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80', '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p12-ensani-din', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('عربی', 'm2-p12-ensani-arabi', 'https://images.unsplash.com/photo-1585149208996-5565c60e2b6c?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('ریاضی و آمار', 'm2-p12-ensani-riazi', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('جغرافیای ایران', 'm2-p12-ensani-joghrafia', 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تاریخ', 'm2-p12-ensani-tarikh', 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('جامعه شناسی', 'm2-p12-ensani-jame', 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>')}
                ${subjectCard('اقتصاد', 'm2-p12-ensani-eghtesad', 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('منطق', 'm2-p12-ensani-mantegh', 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4M12 8h.01"></path>')}
                ${subjectCard('فلسفه', 'm2-p12-ensani-falsafe', 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('روان شناسی', 'm2-p12-ensani-ravan', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80', '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.78-8.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>')}
                ${subjectCard('سلامت و بهداشت', 'm2-p12-ensani-salamat', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p12-ensani-english', 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
            </div>
        </section>
    `,

    // ====== پایه دهم تجربی ======
    'm2-p10-tajrobi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                <span data-editable="m2-p10-tajrobi-title">پایه دهم تجربی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('فارسی', 'm2-p10-tajrobi-farsi', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p10-tajrobi-din', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('عربی', 'm2-p10-tajrobi-arabi', 'https://images.unsplash.com/photo-1585149208996-5565c60e2b6c?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('شیمی', 'm2-p10-tajrobi-shimi', 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('ریاضی', 'm2-p10-tajrobi-riazi', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('فیزیک', 'm2-p10-tajrobi-fizik', 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('زیست', 'm2-p10-tajrobi-zist', 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('آزمایشگاه', 'm2-p10-tajrobi-azmayesh', 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=600&q=80', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('جغرافیای ایران', 'm2-p10-tajrobi-joghrafia', 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تعلیمات ادیان الهی', 'm2-p10-tajrobi-adyan', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p10-tajrobi-english', 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
                ${subjectCard('تاریخ', 'm2-p10-tajrobi-tarikh', 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
            </div>
        </section>
    `,

    // ====== پایه یازدهم تجربی ======
    'm2-p11-tajrobi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                <span data-editable="m2-p11-tajrobi-title">پایه یازدهم تجربی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('فارسی', 'm2-p11-tajrobi-farsi', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p11-tajrobi-din', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('عربی', 'm2-p11-tajrobi-arabi', 'https://images.unsplash.com/photo-1585149208996-5565c60e2b6c?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('شیمی', 'm2-p11-tajrobi-shimi', 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('ریاضی', 'm2-p11-tajrobi-riazi', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('فیزیک', 'm2-p11-tajrobi-fizik', 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('زیست', 'm2-p11-tajrobi-zist', 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('آزمایشگاه', 'm2-p11-tajrobi-azmayesh', 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=600&q=80', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('جغرافیای ایران', 'm2-p11-tajrobi-joghrafia', 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تعلیمات ادیان الهی', 'm2-p11-tajrobi-adyan', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p11-tajrobi-english', 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
                ${subjectCard('تاریخ', 'm2-p11-tajrobi-tarikh', 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('زمین شناسی', 'm2-p11-tajrobi-zamin', 'https://images.unsplash.com/photo-1508614999368-9260051292e5?auto=format&fit=crop&w=600&q=80', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('انسان و محیط زیست', 'm2-p11-tajrobi-mohit', 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
            </div>
        </section>
    `,

    // ====== پایه دوازدهم تجربی ======
    'm2-p12-tajrobi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                <span data-editable="m2-p12-tajrobi-title">پایه دوازدهم تجربی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('فارسی', 'm2-p12-tajrobi-farsi', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p12-tajrobi-din', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('عربی', 'm2-p12-tajrobi-arabi', 'https://images.unsplash.com/photo-1585149208996-5565c60e2b6c?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('شیمی', 'm2-p12-tajrobi-shimi', 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('ریاضی', 'm2-p12-tajrobi-riazi', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('فیزیک', 'm2-p12-tajrobi-fizik', 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('زیست', 'm2-p12-tajrobi-zist', 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('آزمایشگاه', 'm2-p12-tajrobi-azmayesh', 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=600&q=80', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('جغرافیای ایران', 'm2-p12-tajrobi-joghrafia', 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تعلیمات ادیان الهی', 'm2-p12-tajrobi-adyan', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p12-tajrobi-english', 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
                ${subjectCard('تاریخ', 'm2-p12-tajrobi-tarikh', 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('زمین شناسی', 'm2-p12-tajrobi-zamin', 'https://images.unsplash.com/photo-1508614999368-9260051292e5?auto=format&fit=crop&w=600&q=80', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('انسان و محیط زیست', 'm2-p12-tajrobi-mohit', 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('سلامت و بهداشت', 'm2-p12-tajrobi-salamat', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
            </div>
        </section>
    `,

    // ====== پایه دهم ریاضی ======
    'm2-p10-riazi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                <span data-editable="m2-p10-riazi-title">پایه دهم ریاضی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('ریاضی', 'm2-p10-riazi-riazi', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('فیزیک', 'm2-p10-riazi-fizik', 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('شیمی', 'm2-p10-riazi-shimi', 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('آزمایشگاه', 'm2-p10-riazi-azmayesh', 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=600&q=80', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('هندسه', 'm2-p10-riazi-hendese', 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>')}
                ${subjectCard('فارسی', 'm2-p10-riazi-farsi', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p10-riazi-din', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p10-riazi-english', 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
                ${subjectCard('عربی', 'm2-p10-riazi-arabi', 'https://images.unsplash.com/photo-1585149208996-5565c60e2b6c?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('جغرافیا', 'm2-p10-riazi-joghrafia', 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
            </div>
        </section>
    `,

    // ====== پایه یازدهم ریاضی ======
    'm2-p11-riazi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                <span data-editable="m2-p11-riazi-title">پایه یازدهم ریاضی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('ریاضی', 'm2-p11-riazi-riazi', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('فیزیک', 'm2-p11-riazi-fizik', 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('شیمی', 'm2-p11-riazi-shimi', 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('آزمایشگاه', 'm2-p11-riazi-azmayesh', 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=600&q=80', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('هندسه', 'm2-p11-riazi-hendese', 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>')}
                ${subjectCard('فارسی', 'm2-p11-riazi-farsi', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p11-riazi-din', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p11-riazi-english', 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
                ${subjectCard('عربی', 'm2-p11-riazi-arabi', 'https://images.unsplash.com/photo-1585149208996-5565c60e2b6c?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('جغرافیا', 'm2-p11-riazi-joghrafia', 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('حسابان', 'm2-p11-riazi-hesaban', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('آمار و احتمال', 'm2-p11-riazi-amar', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('زمین شناسی', 'm2-p11-riazi-zamin', 'https://images.unsplash.com/photo-1508614999368-9260051292e5?auto=format&fit=crop&w=600&q=80', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تاریخ', 'm2-p11-riazi-tarikh', 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('انسان و محیط زیست', 'm2-p11-riazi-mohit', 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
            </div>
        </section>
    `,

    // ====== پایه دوازدهم ریاضی ======
    'm2-p12-riazi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                <span data-editable="m2-p12-riazi-title">پایه دوازدهم ریاضی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('ریاضی', 'm2-p12-riazi-riazi', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('فیزیک', 'm2-p12-riazi-fizik', 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('شیمی', 'm2-p12-riazi-shimi', 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('آزمایشگاه', 'm2-p12-riazi-azmayesh', 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=600&q=80', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('هندسه', 'm2-p12-riazi-hendese', 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>')}
                ${subjectCard('فارسی', 'm2-p12-riazi-farsi', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p12-riazi-din', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p12-riazi-english', 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=600&q=80', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
                ${subjectCard('عربی', 'm2-p12-riazi-arabi', 'https://images.unsplash.com/photo-1585149208996-5565c60e2b6c?auto=format&fit=crop&w=600&q=80', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('جغرافیا', 'm2-p12-riazi-joghrafia', 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('حسابان', 'm2-p12-riazi-hesaban', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('آمار و احتمال', 'm2-p12-riazi-amar', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('زمین شناسی', 'm2-p12-riazi-zamin', 'https://images.unsplash.com/photo-1508614999368-9260051292e5?auto=format&fit=crop&w=600&q=80', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تاریخ', 'm2-p12-riazi-tarikh', 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('انسان و محیط زیست', 'm2-p12-riazi-mohit', 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('ریاضیات گسسته', 'm2-p12-riazi-gosaste', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80', '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>')}
                ${subjectCard('هویت اجتماعی', 'm2-p12-riazi-hoviat', 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>')}
                ${subjectCard('سلامت و بهداشت', 'm2-p12-riazi-salamat', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
            </div>
        </section>
    `,

    // ====== سایر صفحات (همان قبلی) ======
    'lms-kardanesh': `
        <section class="glass-card fade-in-up" style="text-align:center; padding:40px 20px;">
            <h2 class="card-title" style="justify-content:center; margin-top:15px;">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                <span data-editable="kardanesh-title">شاخه کاردانش و مهارت‌آموزی</span>
            </h2>
            <p data-editable="kardanesh-sub" style="font-size:18px; color:#ef4444; font-weight:700; margin:20px 0;">این صفحه به‌زودی فعال می‌شود</p>
            <p data-editable="kardanesh-desc" style="font-size:14px; color:var(--text-muted);">پس از فعال‌شدن این بخش، اطلاعات دوره‌ها، منابع آموزشی و پروژه‌های مهارت‌آموزی در همین صفحه در دسترس خواهد بود.</p>
        </section>
    `
});

;
/* js/main-views-07-support-resources-and-certificates.js */
/* Page-view templates extracted from main.js in their original order. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
window.__ATRAK_VIEWS_MODULE_PARTS.push({
monitoring: `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                <span data-editable="mon-main-title">نظارت و ارزشیابی مستمر آموزشی</span>
            </h2>
            <p data-editable="mon-p1" style="font-size:15px; line-height:2; text-align:justify; margin-bottom:20px;">
                دانش‌آموزان متقاضی پس از ثبت‌نام در مقاطع مورد درخواست خود، توسط مشاور مدرسه انتخاب واحد شده و برنامه کلاس‌های آنلاین را از طریق بخش آموزش مجازی، با رمز عبور خودشان، می‌توانند دریافت کنند و از امکانات آموزش‌های مجازی مدرسه استفاده کنند.
            </p>
            <h3 style="color:var(--primary-purple); margin-bottom:14px; font-weight:800; display:flex; align-items:center; gap:6px;">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
                <span data-editable="mon-steps-title">مراحل نظارت مستمر آموزشی:</span>
            </h3>
            <div style="font-size:14.5px; line-height:2.1;" data-editable="mon-steps">
                <p><strong>۱-</strong> کنترل و پیگیری دانش‌آموزان جهت شرکت در کلاس‌های آنلاین.<br><em>توجه: در صورت عدم استفاده دانش‌آموز از کلاس آنلاین، می‌تواند از کلاس‌های آفلاین استفاده نماید.</em></p>
                <p><strong>۲-</strong> برنامه‌ریزی مطالعاتی توسط مشاور مدرسه جهت بهبود کیفیت مطالعه دانش‌آموز</p>
                <p><strong>۳-</strong> پیگیری مشاوره و پشتیبانی از روند مطالعات دانش‌آموزان بصورت تماس تلفنی یا آنلاین بصورت هفتگی و ماهانه</p>
                <p><strong>۴-</strong> ثبت گزارشات دریافت شده توسط مشاوره و پشتیبانی در پرونده مشاوره دانش‌آموز</p>
                <p><strong>۵-</strong> استفاده مستمر دانش‌آموزان از بانک سوالات مدرسه در تمام طول ترم</p>
                <p><strong>۶-</strong> استفاده دانش‌آموزان از جزوات و منابع آموزشی مدرسه در دروس تخصصی و عمومی</p>
                <p><strong>۷-</strong> برنامه‌ریزی و برگزاری آزمون میان‌ترم توسط مدرسه بصورت آنلاین<br><em>توجه: این آزمون میان‌ترم صرفاً جهت یادگیری بهتر دانش‌آموز در راستای شرکت در کلاس‌های آنلاین و کسب مهارت شرکت در آزمون‌های پایان‌ترم می‌باشد و نمره آن در نمره پایانی دانش‌آموز هیچ تاثیری ندارد.</em></p>
                <p><strong>۸-</strong> در پایان ترم دانش‌آموزان امکان رفع اشکال از دبیران مجرب این مدرسه را دارند.</p>
            </div>
            <div style="margin-top:25px; padding:15px; border-radius:12px; background:rgba(236,72,153,0.12); text-align:center; font-weight:800; color:var(--primary-purple); display:flex; align-items:center; justify-content:center; gap:8px;">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                <span data-editable="mon-center-title">مرکز مشاوره مدرسه آموزش از راه دور اترک</span>
            </div>
        </section>
    `,

    support: `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                <span data-editable="sup-main-title">مشاوره و پشتیبانی (پشتیبان آموزشی)</span>
            </h2>
            <div style="font-size:15px; line-height:2; text-align:justify;" data-editable="sup-p1">
                <p style="margin-bottom:12px;">شنیدم برای راحت‌تر درس خوندن دنبال یه مشاوره خوب می‌گردی تا راهو برات ساده‌تر کنه!</p>
                <p style="margin-bottom:12px;">خب...! جای خوبی اومدی. همراهم بیا تا برات بگم...!</p>
                <p style="margin-bottom:12px;">این روزا با پیشرفت تکنولوژی و زیاد شدن مشغله خانواده‌ها، پدر مادرها سرشون خیلی شلوغ شده و ترجیح میدن کارهای آموزشی بچه‌هاشون با بالاترین کیفیت و در کوتاه‌ترین زمان انجام بشه.</p>
                <p style="margin-bottom:12px;">خیلی از دانش‌آموزان وقتی تصمیم می‌گیرن تا در امتحاناتشون نمره خوبی بگیرن فکر می‌کنن صرفاً با مطالعه‌ی سخت می‌تونن موفق بشن. درسته! مطالعه نقش مهمی داره ولی برای موفقیت باید طبق یک برنامه دقیق و مشخص و البته مستمر عمل کرد. پس نیاز به یک مشاور و پشتیبان تحصیلی هست.</p>
                <p style="margin-bottom:12px;">معمولاً آینده تحصیلی و شغلی بچه‌ها، والدین و حتی خودشون رو تا حد زیادی درگیر می‌کنه. لذا برای پیشگیری از هر گونه پشیمانی در آینده و یا عدم موفقیت در مسیر تحصیلی دانش‌آموز، بهتره یه مشاور دلسوز، کاربلد و متخصص همراه هر دانش‌آموز باشه.</p>
                <p>وقتی با افراد موفق در زمینه‌های مختلف علمی صحبت می‌کنیم به موارد مشابهی بر می‌خوریم؛ یکی از اون‌ها کمک گرفتن از افراد متخصص هست. کمتر کسی پیدا می‌شه که بدون استفاده از تجربیات افراد دیگر بتونه تصمیمات مهم رو در مواضع مهم بگیره. پس انتخاب یک مشاور تحصیلی خوب و مناسب می‌تونه نقش خیلی مهمی در موفقیت دانش‌آموزان ایفا کنه.</p>
            </div>
        </section>
        <section class="glass-card fade-in-up">
            <div class="grid-2col">
                <div class="img-frame-container" id="frame-sup-adv"><img src="${defaultImages.srvSupport}" class="zoom-img" alt="مشاوره آنلاین" id="img-sup-adv" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-sup-adv')">آپلود تصویر (فقط مدیریت)</div></div>
                <div>
                    <h3 style="color:var(--primary-purple); margin-bottom:14px; font-weight:800; display:flex; align-items:center; gap:6px;"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polygon points="12 8 16 12 12 16 12 8"></polygon></svg><span data-editable="sup-adv-title">مزایای مشاور آنلاین</span></h3>
                    <div style="font-size:14.5px; line-height:2;" data-editable="sup-adv-list">
                        <p><strong>۱-</strong> بدون محدودیت زمانی و مکانی در هر جای دنیا که هستید می‌تونید در سریع‌ترین زمان ممکن با مشاور شخصی خودتون ارتباط برقرار کنید.</p>
                        <p><strong>۲-</strong> برای استفاده از مشاوره آنلاین می‌تونید بدون صرف هزینه و وقت در مسیر رفت و آمد، به صورت غیرحضوری با مشاور و پشتیبان تحصیلی ارتباط گرفته و از زمانتون به نحو احسن استفاده کنید.</p>
                        <p><strong>۳-</strong> شما می‌تونید با صرف هزینه کمتر از مشاوره حضوری و البته با کیفیت بالا از خونتون برنامه دقیق درسی رو دریافت کنید.</p>
                        <p><strong>۴-</strong> هر زمان اراده کردی مشاور آنلاین می‌تونه بهت مشاوره بده و راهگشا باشه.</p>
                        <p style="margin-top:10px;"><em>و در نهایت همه ما می‌دونیم که همیشه برای رسیدن به موفقیت، پیگیری و استمرار لازمه و مشاوره آنلاین مدرسه اترک علاوه بر ارائه برنامه درسی، با پیگیری مستمر از دانش‌آموزان پشتیبانی می‌کنه.</em></p>
                    </div>
                </div>
            </div>
        </section>
        <section class="glass-card fade-in-up">
            <div class="grid-2col">
                <div>
                    <h3 style="color:var(--primary-purple); margin-bottom:14px; font-weight:800; display:flex; align-items:center; gap:6px;"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg><span data-editable="sup-ops-title">عملکرد مشاوره و پشتیبان تحصیلی مدرسه اترک چجوریه؟</span></h3>
                    <div style="font-size:14.5px; line-height:2; text-align:justify;" data-editable="sup-ops-desc"><p>بعد از ثبت‌نام، مشاور از طریق اینستاگرام یا تلگرام با دانش‌آموز ارتباط برقرار می‌کنه و طبق برنامه شخصی وی، برنامه درسی و نکات مهم رو به دانش‌آموز متذکر میشه. بله درست متوجه شدید! مشاوره به صورت کاملاً فردی و مختص با شرایط هر دانش‌آموز انجام میشه و در واقع برنامه درسی ارائه شده فقط و فقط خاص آن دانش‌آموز هست. بعد از ارائه برنامه درسی، مشاور به دانش‌آموز کمک می‌کنه تا خودش بتونه مدیر زمان خودش باشه و مطالعه دروس و سایر کارهاش رو درست اولویت‌بندی کنه. در نتیجه دانش‌آموز می‌تونه به یک برنامه دقیق و مناسب، بدون هدر رفت زمان و یا صرف انرژی زیاد دست پیدا کنه.</p></div>
                </div>
                <div class="img-frame-container" id="frame-sup-ops"><img src="${defaultImages.classroom}" class="zoom-img" alt="عملکرد مشاور" id="img-sup-ops" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-sup-ops')">آپلود عکس (مدیریت)</div></div>
            </div>
        </section>
        <section class="glass-card fade-in-up">
            <div class="img-frame-container" style="max-width:550px; margin:0 auto 20px; aspect-ratio:16/9;" id="frame-sup-mid"><img src="${defaultImages.slide2}" class="zoom-img" alt="نقش مشاور" id="img-sup-mid" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-sup-mid')">آپلود عکس سایز متوسط (مدیریت)</div></div>
            <h3 style="text-align:center; color:var(--primary-purple); margin-bottom:14px; font-weight:800; display:flex; align-items:center; justify-content:center; gap:6px;"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg><span data-editable="sup-conclusion-title">مشاوره و پشتیبانی باید چیکار کنه؟!</span></h3>
            <div style="font-size:15px; line-height:2; text-align:justify; max-width:900px; margin:0 auto;" data-editable="sup-conclusion">
                <p style="margin-bottom:12px;">قطعاً این ضرب‌المثل شنیدید که میگن ماهی دستش نده، ماهیگیری یادش بده!</p>
                <p style="margin-bottom:12px;">دقیقاً عملکرد یک مشاور خوب هم به همین صورت هست که در ابتدا طبق برنامه و شرایط خاص دانش‌آموز برنامه درسی رو برای دانش‌آموز تنظیم می‌کنه و بعد از پیگیری‌های مستمر در جهت اجرایی کردن برنامه، طرز تهیه و تنظیم یک برنامه دقیق با مدیریت زمان و اولویت‌بندی امور را به دانش‌آموز یاد میده و رفته‌رفته خود شخص توانایی کامل برنامه‌ریزی و کنترل و مدیریت زمان برای رسیدن به اهدافش را بدست میاره، و هر زمان که تمایل داشت می‌تونه با مشاور تماس و از اون مشورت بگیره. یک مشاور خوب به مرور زمان در طی مسیر راه را به دانش‌آموز نشان میده.</p>
                <p style="margin-bottom:12px;">دوستان من! یادتون نره شما باید در تمامی مراحل زندگیتون خودتون تصمیم بگیرید. البته تصمیم‌های مهم و درست، و مشاور خوب صرفاً یک راهنما و روشنگر برای روشن شدن مسیرتون هست که البته نقش بسیار مهمی در رسیدن شما به اهدافتون داره.</p>
                <p style="font-weight:700; color:var(--accent-pink); text-align:center;">پس به امید رسیدن به آرزوهاتون، با مشاوره آنلاین مدرسه آموزش از راه دور اترک همراه باشید.</p>
            </div>
        </section>
    `,



    'contact-us': `
        <section class="glass-card fade-in-up atrak-contact-page" dir="rtl">
            <div class="online-school-header">
                <div class="online-school-header-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.1 5.18 2 2 0 0 1 5.08 3h3a2 2 0 0 1 2 1.72c.12.92.35 1.81.69 2.66a2 2 0 0 1-.45 2.11L9.05 10.8a16 16 0 0 0 4.15 4.15l1.31-1.27a2 2 0 0 1 2.11-.45c.85.34 1.74.57 2.66.69A2 2 0 0 1 22 16.92Z"></path></svg>
                </div>
                <div>
                    <h1>تماس با ما</h1>
                    <p>برای راهنمایی درباره ثبت‌نام و خدمات آموزشی با مدرسه اترک در ارتباط باشید.</p>
                </div>
            </div>
            <div class="contact-us-grid">
                <a class="contact-us-card" href="tel:09905117017">
                    <span class="contact-us-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.1 5.18 2 2 0 0 1 5.08 3h3a2 2 0 0 1 2 1.72c.12.92.35 1.81.69 2.66a2 2 0 0 1-.45 2.11L9.05 10.8a16 16 0 0 0 4.15 4.15l1.31-1.27a2 2 0 0 1 2.11-.45c.85.34 1.74.57 2.66.69A2 2 0 0 1 22 16.92Z"></path></svg></span>
                    <span><strong>تماس با مدرسه</strong><small>۰۹۹۰۵۱۱۷۰۱۷</small></span>
                    <span class="contact-us-arrow" aria-hidden="true">←</span>
                </a>
                <a class="contact-us-card" href="tel:09397069089">
                    <span class="contact-us-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.1 5.18 2 2 0 0 1 5.08 3h3a2 2 0 0 1 2 1.72c.12.92.35 1.81.69 2.66a2 2 0 0 1-.45 2.11L9.05 10.8a16 16 0 0 0 4.15 4.15l1.31-1.27a2 2 0 0 1 2.11-.45c.85.34 1.74.57 2.66.69A2 2 0 0 1 22 16.92Z"></path></svg></span>
                    <span><strong>شماره تماس دوم</strong><small>۰۹۳۹۷۰۶۹۰۸۹</small></span>
                    <span class="contact-us-arrow" aria-hidden="true">←</span>
                </a>
                <div class="contact-us-card contact-us-address">
                    <span class="contact-us-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"></path><circle cx="12" cy="10" r="2.5"></circle></svg></span>
                    <span><strong>نشانی مدرسه</strong><small>بجنورد، صد متر بالاتر از میدان شهید به سمت هفده شهریور، سمت راست خیابان، طبقه دوم</small></span>
                </div>
            </div>
            <div class="contact-us-actions" style="display:flex !important; flex-wrap:wrap !important; align-items:stretch !important; justify-content:flex-start !important; gap:12px !important; width:100% !important; max-width:100% !important; margin-top:22px !important; overflow:visible !important;">
                <button class="contact-us-primary" type="button" onclick="navigateTo('school')" style="box-sizing:border-box !important; appearance:none !important; -webkit-appearance:none !important; display:inline-flex !important; flex:1 1 155px !important; min-width:145px !important; max-width:100% !important; min-height:50px !important; height:auto !important; margin:0 !important; padding:11px 13px !important; align-items:center !important; justify-content:center !important; gap:8px !important; border:1px solid rgba(255,255,255,.34) !important; border-radius:20px !important; font-family:Vazirmatn, AtrakOfflineArabic, Tahoma, sans-serif !important; font-size:13px !important; font-weight:700 !important; line-height:1.6 !important; letter-spacing:0 !important; text-align:center !important; direction:rtl !important; white-space:nowrap !important; color:#fff !important; background:linear-gradient(115deg,#9d35a8,#d04491) !important; box-shadow:0 3px 9px rgba(91,46,128,.12) !important; text-decoration:none !important; cursor:pointer !important; transition:box-shadow .18s ease !important; transform:none !important; filter:none !important;">آشنایی با مدرسه <span aria-hidden="true">←</span></button>
                <button class="contact-us-secondary" type="button" onclick="navigateTo('faq')" style="box-sizing:border-box !important; appearance:none !important; -webkit-appearance:none !important; display:inline-flex !important; flex:1 1 155px !important; min-width:145px !important; max-width:100% !important; min-height:50px !important; height:auto !important; margin:0 !important; padding:11px 13px !important; align-items:center !important; justify-content:center !important; gap:8px !important; border:1px solid rgba(133,74,163,.30) !important; border-radius:20px !important; font-family:Vazirmatn, AtrakOfflineArabic, Tahoma, sans-serif !important; font-size:13px !important; font-weight:700 !important; line-height:1.6 !important; letter-spacing:0 !important; text-align:center !important; direction:rtl !important; white-space:nowrap !important; color:#673477 !important; background:rgba(255,255,255,.96) !important; box-shadow:0 3px 9px rgba(91,46,128,.10) !important; text-decoration:none !important; cursor:pointer !important; transition:box-shadow .18s ease !important; transform:none !important; filter:none !important;">مشاهده سؤالات متداول</button>
            </div>
        </section>
    `,

    resources: `
        <section class="glass-card fade-in-up">
            <h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="res-main-title">منابع آموزشی</span></h2>
            <p data-editable="res-intro" style="font-size:15px; line-height:2; text-align:justify; margin-bottom:20px;">منابع آموزشی شامل کتاب‌های درسی و غیر درسی، خلاصه درس و نکات، نمونه سوالات، آزمون‌های آنلاین می‌باشد و دانش‌آموز مدرسه اترک، می‌توانند از طریق همین صفحه از آنها استفاده نمایند.</p>
            <div class="grid-2col" style="margin:20px 0;">
                <div style="font-size:14.5px; line-height:2;" data-editable="res-book-types">
                    <p style="margin-bottom:14px;"><strong>کتاب‌های درسی :</strong> به کتاب‌هایی اطلاق می‌شود که بر طبق برنامه درسی خاص و با هدف معینی که از طرف نهادهای ذیصلاح وزارت آموزش و پرورش مصوب و تهیه شده‌اند و در کلاس‌های درس از آنها استفاده می‌شود.</p>
                    <p><strong>کتاب‌های غیردرسی :</strong> به کتاب‌هایی اطلاق می‌شود که برای مهیا کردن زمینه‌ ایجاد انگیزه برای یادگیری، مکمل، جبران آموزش، افزایش سواد علمی و دانش و پرورش مهارت‌های عملی و افزایش یادگیرندگی برطبق برنامه‌های ویژه و هدف‌هایی تهیه و تنظیم شده و الزاما وابسته به برنامه‌های درسی دوره تحصیلی نیستند.</p>
                </div>
                <div class="img-frame-container" id="frame-res-books"><img src="${defaultImages.srvResources}" class="zoom-img" alt="کتاب‌ها و منابع" id="img-res-books" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-res-books')">آپلود عکس دلخواه (مدیریت)</div></div>
            </div>
            <h3 style="color:var(--primary-purple); margin:25px 0 12px; font-weight:800; display:flex; align-items:center; gap:6px;"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg><span data-editable="res-importance-title">کتاب‌های درسی در بخش آموزش، چه اهمیتی دارد؟</span></h3>
            <div style="font-size:14.5px; line-height:1.9; text-align:justify; color:var(--text-muted);" data-editable="res-importance">
                <p style="margin-bottom:12px;">در بخشی از یافته‌های یکی از محققین در رابطه با عوامل مرتبط با محتوای درس‌ها که سبب بی‌توجهی دانش‌آموزان به مطالب درسی می‌شود به این نتیجه رسید که از منظر دانش‌آموزان، انتزاعی بودن محتوای درسها، مشخص نبودن کاربرد و ضرورت و فایده دروس، عدم ارتباط مطالب درسی با اهداف و نیازهای دانش‌آموزان و زیاد بودن مطالب و حجم مفاهیم عنوان شده در درسهای مختلف به ترتیب رتبه‌های اول تا چهارم بی‌توجهی دانش‌آموزان به مطالب درسی را به خود اختصاص می‌دهند. این امر به خوبی وجود مشکلاتی را در سازماندهی و انتخاب محتوای کتاب‌ها نشان می‌دهد. یافته‌های این مطالعه نشان می‌دهد برای اینکه دانش‌آموزان توجه بیشتری به کتاب‌های درسی کنند لازم است مفاهیم و حجم مطالب درسی آنها کاسته و بر طبق نیاز روزمره دانش‌آموزان تهیه شود. کاربرد، ضرورت و فایده هر درس مشخص و محتوای کتاب‌های درسی به گونه‌ای مناسب سازماندهی گردد.</p>
                <p style="margin-bottom:12px;">در وضعیتی که محتواهای کتاب‌های درسی به شکلی خوب سازماندهی شوند و بتواند در مورد مطالب ارائه شده، دانش‌آموزان را به تفکر انتقادی و تحلیلی وادار کند می‌تواند باعث پرورش تفکر خلاق وی شود.</p>
                <p>از طرفی، گاهی موانع و مشکلاتی در طول یادگیری مطالب کتاب‌های درسی برای دانش‌آموزان ایجاد می‌شود. از جمله این مشکلات انتشار کتاب‌هایی با عنوان کتاب‌های کمک آموزشی است. نتایج یک پژوهش بیانگر این مطلب می‌باشد که نقش کتاب‌های کمک آموزشی در نظام تدوین و طراحی برنامه درسی دوره متوسطه بسیار کمرنگ و ضعیف است و آنها نقش گسترش سواد عمومی از قبیل اطلاعات تاریخی و جانبی دانش‌آموزان است. وی با بیان این مطلب که برنامه درسی دوره متوسطه باید زمینه یادگیری فراوانی برای مراجعه به کتاب‌های غیردرسی فراهم کند، به این باور رسیدند که در بیشتر کتاب‌های‌ کمک آموزشی، دانش‌آموز نقش فعالی ندارد و نویسنده کتاب به جای او می‌اندیشد و بر این استدلال کتاب‌های کمک آموزشی به پرورش خلاقیت و تفکر دانش‌آموزان کمکی نمی‌کند.</p>
            </div>
            <a href="http://www.chap.sch.ir/" target="_blank" rel="noopener noreferrer" aria-label="ورود به سایت چاپ وزارت آموزش و پرورش" class="laser-box-wrapper" style="margin-top: 30px;"><div class="laser-box-inner" style="justify-content: center; gap: 12px;"><svg class="topic-icon-svg" style="width:28px; height:28px; margin:0;" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg><span data-editable="res-chap-link">برای دسترسی رایگان به تمامی دروس آموزشی کلیک کنید</span></div></a>
        </section>
    `,
/* =========================================================
   مسیرهای جدید بخش مقاطع
========================================================= */

'maghta': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>مقاطع تحصیلی</h1>

        <p>
            مسیر آموزشی خود را انتخاب کنید و با محتوای اختصاصی هر مقطع آشنا شوید.
        </p>

    </div>


    <div class="maghta-main-grid">

        <!-- متوسطه اول -->
        <article class="maghta-card">

            <div class="maghta-card-image">

                <svg viewBox="0 0 160 160"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <rect x="30" y="92" width="100" height="12" rx="5"
                          stroke="currentColor" stroke-width="5"/>

                    <path d="M40 92L55 48L80 70L105 48L120 92"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"
                          stroke-linejoin="round"/>

                    <path d="M55 48L80 35L105 48"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <circle cx="80" cy="28" r="8"
                            stroke="currentColor"
                            stroke-width="5"/>

                </svg>

            </div>


            <h2>متوسطه اول</h2>

            <p>
                شروع یک مسیر تازه در دوره متوسطه؛
                آشنایی با درس‌های اصلی، مهارت‌های مطالعه،
                برنامه‌ریزی و تقویت پایه‌های علمی دانش‌آموز.
            </p>

            <div class="maghta-topics">
                پایه هفتم · پایه هشتم · پایه نهم
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m1')" type="button">
                ورود
            </button>

        </article>


        <!-- متوسطه دوم -->
        <article class="maghta-card">

            <div class="maghta-card-image">

                <svg viewBox="0 0 160 160"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <path d="M35 70L80 43L125 70L80 97L35 70Z"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linejoin="round"/>

                    <path d="M52 80V105C52 118 64 128 80 128C96 128 108 118 108 105V80"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"/>

                    <path d="M125 70V104"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"/>

                    <circle cx="125" cy="111" r="7"
                            stroke="currentColor"
                            stroke-width="5"/>

                </svg>

            </div>


            <h2>متوسطه دوم</h2>

            <p>
                ورود به مرحله‌ای تازه از تحصیل؛
                تقویت پایه‌های علمی، تعمیق آموخته‌ها
                و آماده‌شدن برای مسیر آموزشی آینده.
            </p>

            <div class="maghta-topics">
                پایه دهم · پایه یازدهم · پایه دوازدهم
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m2')" type="button">
                ورود
            </button>

        </article>


        <!-- کاردانش -->
        <article class="maghta-card">

            <div class="maghta-card-image">

                <svg viewBox="0 0 160 160"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <circle cx="80" cy="80" r="43"
                            stroke="currentColor"
                            stroke-width="6"/>

                    <path d="M80 37V23"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"/>

                    <path d="M80 137V123"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"/>

                    <path d="M37 80H23"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"/>

                    <path d="M137 80H123"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"/>

                    <circle cx="80" cy="80" r="14"
                            stroke="currentColor"
                            stroke-width="6"/>

                </svg>

            </div>


            <h2>کاردانش</h2>

            <p></p>

            <div class="maghta-topics">
                
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-kardanesh')" type="button">
                ورود
            </button>

        </article>

    </div>

</section>
`,


'maghta-m1': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>متوسطه اول</h1>

        <p>
            پایه تحصیلی موردنظر خود را انتخاب کنید.
        </p>

    </div>


    <div class="maghta-grade-grid">

        <article class="maghta-grade-card">

            <div class="maghta-grade-image">

                <svg viewBox="0 0 120 120"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <rect x="25" y="38" width="70" height="50"
                          rx="8"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M38 52H82"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <path d="M38 66H70"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <circle cx="82" cy="74" r="5"
                            fill="currentColor"/>

                </svg>

            </div>

            <h2>پایه هفتم</h2>

            <p>
                شروع دوره متوسطه اول؛
                تقویت پایه‌های درسی، آشنایی با فضای جدید مدرسه
                و شکل‌دادن عادت‌های درست مطالعه.
            </p>

            <div class="maghta-topics">
                قرآن · پیام‌های آسمانی · فارسی · ریاضی · علوم
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m1-p7')" type="button">
                ورود
            </button>

        </article>


        <article class="maghta-grade-card">

            <div class="maghta-grade-image">

                <svg viewBox="0 0 120 120"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <path d="M22 83H98"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <path d="M30 83V47H90V83"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M40 47V37H80V47"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M45 60H75"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <path d="M45 70H67"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                </svg>

            </div>

            <h2>پایه هشتم</h2>

            <p>
                مرحله‌ای برای عمیق‌تر کردن مفاهیم درسی،
                تقویت مهارت‌های یادگیری و آماده‌شدن
                برای سال پایانی متوسطه اول.
            </p>

            <div class="maghta-topics">
                فارسی · ریاضی · علوم · مطالعات اجتماعی · عربی · انگلیسی
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m1-p8')" type="button">
                ورود
            </button>

        </article>


        <article class="maghta-grade-card">

            <div class="maghta-grade-image">

                <svg viewBox="0 0 120 120"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <path d="M20 88H100"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <path d="M30 88V52L60 35L90 52V88"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linejoin="round"/>

                    <path d="M48 88V65H72V88"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <circle cx="60" cy="51" r="6"
                            stroke="currentColor"
                            stroke-width="4"/>

                </svg>

            </div>

            <h2>پایه نهم</h2>

            <p>
                سال پایانی متوسطه اول؛
                تمرکز بر جمع‌بندی آموخته‌ها،
                تقویت توانایی‌های تحصیلی و شناخت مسیر ادامه تحصیل.
            </p>

            <div class="maghta-topics">
                دروس اصلی · جمع‌بندی · شناخت مسیر تحصیلی
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m1-p9')" type="button">
                ورود
            </button>

        </article>

    </div>

</section>
`,


'maghta-m2': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>متوسطه دوم</h1>

        <p>
            پایه تحصیلی موردنظر خود را انتخاب کنید.
        </p>

    </div>


    <div class="maghta-grade-grid">

        <article class="maghta-grade-card">

            <div class="maghta-grade-image">

                <svg viewBox="0 0 120 120"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <path d="M20 82L60 35L100 82"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"
                          stroke-linejoin="round"/>

                    <path d="M34 68V92H86V68"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M48 92V74H72V92"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <circle cx="60" cy="51" r="6"
                            stroke="currentColor"
                            stroke-width="4"/>

                </svg>

            </div>

            <h2>پایه دهم</h2>

            <p>
                آغاز متوسطه دوم؛ ساختن پایه‌ای قوی
                برای درس‌های تخصصی و پیدا کردن مسیر آموزشی مناسب.
            </p>

            <div class="maghta-topics">
                دروس پایه · تقویت علمی · شناخت مسیر آموزشی
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m2-p10')" type="button">
                ورود
            </button>

        </article>


        <article class="maghta-grade-card">

            <div class="maghta-grade-image">

                <svg viewBox="0 0 120 120"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <rect x="25" y="30" width="70" height="62"
                          rx="8"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M40 47H80"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <path d="M40 62H80"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <path d="M40 77H67"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                </svg>

            </div>

            <h2>پایه یازدهم</h2>

            <p>
                سال تثبیت و تقویت آموخته‌ها؛
                تمرکز بیشتر بر مفاهیم تخصصی
                و آمادگی برای مرحله نهایی تحصیل.
            </p>

            <div class="maghta-topics">
                تعمیق مفاهیم · مهارت حل مسئله · آمادگی تحصیلی
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m2-p11')" type="button">
                ورود
            </button>

        </article>


        <article class="maghta-grade-card">

            <div class="maghta-grade-image">

                <svg viewBox="0 0 120 120"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <path d="M25 78L60 32L95 78"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linejoin="round"/>

                    <path d="M38 78V94H82V78"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M50 94V70H70V94"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M60 32V20"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                </svg>

            </div>

            <h2>پایه دوازدهم</h2>

            <p>
                مرحله پایانی متوسطه؛
                جمع‌بندی دانش، آمادگی برای آینده تحصیلی
                و ورود به مسیر تازه زندگی.
            </p>

            <div class="maghta-topics">
                جمع‌بندی · آمادگی آینده · مسیر تحصیلی
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m2-p12')" type="button">
                ورود
            </button>

        </article>

    </div>

</section>
`,


'maghta-kardanesh': `
<section class="maghta-page">
    <div class="maghta-page-header">
        <h1 data-editable="kardanesh-page-title">کاردانش و مهارت‌آموزی</h1>
        <p data-editable="kardanesh-page-subtitle">معرفی شاخه مهارتی و فنی</p>
    </div>

    <div class="glass-card">
        <h2 data-editable="kardanesh-intro-title">کاردانش و مهارت‌آموزی</h2>
        <p data-editable="kardanesh-intro-text" style="line-height:2;">
            این بخش برای معرفی مسیرهای مهارتی، فنی و کاربردی کاردانش در مدرسه اترک طراحی شده است.
        </p>
    </div>

    <div class="maghta-main-grid">
        <article class="maghta-card">
            <div class="maghta-card-image"><svg viewBox="0 0 160 160" fill="none"><circle cx="80" cy="80" r="42" stroke="currentColor" stroke-width="6"></circle><path d="M55 80h50M80 55v50" stroke="currentColor" stroke-width="6" stroke-linecap="round"></path></svg></div>
            <h2 data-editable="kardanesh-skill-title">مهارت‌های فنی</h2>
            <p data-editable="kardanesh-skill-text">معرفی مهارت‌های کاربردی و فنی قابل ارائه در این بخش.</p>
        </article>
        <article class="maghta-card">
            <div class="maghta-card-image"><svg viewBox="0 0 160 160" fill="none"><rect x="42" y="35" width="76" height="90" rx="8" stroke="currentColor" stroke-width="6"></rect><path d="M58 58h44M58 80h44M58 102h30" stroke="currentColor" stroke-width="6" stroke-linecap="round"></path></svg></div>
            <h2 data-editable="kardanesh-resource-title">منابع مهارتی</h2>
            <p data-editable="kardanesh-resource-text">این قسمت برای معرفی منابع، فایل‌ها و مطالب مرتبط با مهارت‌آموزی آماده شده است.</p>
        </article>
        <article class="maghta-card">
            <div class="maghta-card-image"><svg viewBox="0 0 160 160" fill="none"><path d="M35 105h90M48 105V65h20v40M72 105V48h20v57M96 105V58h20v47" stroke="currentColor" stroke-width="6" stroke-linejoin="round"></path></svg></div>
            <h2 data-editable="kardanesh-path-title">مسیر مهارت‌آموزی</h2>
            <p data-editable="kardanesh-path-text">توضیح مسیر یادگیری، تمرین و توسعه مهارت‌ها در مدرسه.</p>
        </article>
    </div>
</section>
`,


/* =========================================================
   صفحات اختصاصی پایه‌ها
========================================================= */

'maghta-m1-p7': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>پایه هفتم</h1>

        <p>
            صفحه اختصاصی پایه هفتم در بخش جدید مقاطع.
        </p>

    </div>

    <div class="glass-card">

        <h2>پایه هفتم</h2>

        <p class="grade-coming-soon" style="line-height:2;">این بخش به‌زودی فعال می‌شود.</p>

    </div>

</section>
`,


'maghta-m1-p8': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>پایه هشتم</h1>

        <p>
            صفحه اختصاصی پایه هشتم در بخش جدید مقاطع.
        </p>

    </div>

    <div class="glass-card">

        <h2>پایه هشتم</h2>

        <p class="grade-coming-soon" style="line-height:2;">این بخش به‌زودی فعال می‌شود.</p>

    </div>

</section>
`,


'maghta-m1-p9': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>پایه نهم</h1>

        <p>
            صفحه اختصاصی پایه نهم در بخش جدید مقاطع.
        </p>

    </div>

    <div class="glass-card">

        <h2>پایه نهم</h2>

        <p class="grade-coming-soon" style="line-height:2;">این بخش به‌زودی فعال می‌شود.</p>

    </div>

</section>
`,


'maghta-m2-p10': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>پایه دهم</h1>

        <p>
            صفحه اختصاصی پایه دهم در بخش جدید مقاطع.
        </p>

    </div>

    <div class="glass-card">

        <h2>پایه دهم</h2>

        <p class="grade-coming-soon" style="line-height:2;">این بخش به‌زودی فعال می‌شود.</p>

    </div>

</section>
`,


'maghta-m2-p11': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>پایه یازدهم</h1>

        <p>
            صفحه اختصاصی پایه یازدهم در بخش جدید مقاطع.
        </p>

    </div>

    <div class="glass-card">

        <h2>پایه یازدهم</h2>

        <p class="grade-coming-soon" style="line-height:2;">این بخش به‌زودی فعال می‌شود.</p>

    </div>

</section>
`,


'maghta-m2-p12': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>پایه دوازدهم</h1>

        <p>
            صفحه اختصاصی پایه دوازدهم در بخش جدید مقاطع.
        </p>

    </div>

    <div class="glass-card">

        <h2>پایه دوازدهم</h2>

        <p class="grade-coming-soon" style="line-height:2;">این بخش به‌زودی فعال می‌شود.</p>

    </div>

</section>
`,
    certificate: `
        <section class="glass-card fade-in-up">
            <h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"></path></svg><span data-editable="cert-main-title">صدور مدرک رسمی از وزارت آموزش و پرورش</span></h2>
            <p data-editable="cert-desc" style="font-size:16px; line-height:2.1; text-align:justify; font-weight:700; color:var(--primary-purple); margin-bottom:25px;">با تحصیل در مدرسه آموزش از راه دور اترک موفق به اخذ مدرک تحصیلی نظام جدید (دیپلم) و نظام قدیم (دیپلم و پیش دانشگاهی) وزارت آموزش و پرورش شوید.</p>
            <div class="drilldown-grid" style="grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));">
                <div class="img-frame-container" style="aspect-ratio:16/10;" id="frame-cert-1"><img src="${defaultImages.srvCert}" class="zoom-img" alt="مدرک ۱" id="img-cert-1" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-cert-1')">آپلود نمونه مدرک دیپلم</div></div>
                <div class="img-frame-container" style="aspect-ratio:16/10;" id="frame-cert-2"><img src="${defaultImages.slide1}" class="zoom-img" alt="مدرک ۲" id="img-cert-2" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-cert-2')">آپلود تاییدیه آموزش و پرورش</div></div>
                <div class="img-frame-container" style="aspect-ratio:16/10;" id="frame-cert-3"><img src="${defaultImages.slide2}" class="zoom-img" alt="مدرک ۳" id="img-cert-3" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-cert-3')">آپلود گواهی مهارت و فارغ‌التحصیلی</div></div>
            </div>
            <div style="margin-top:25px; padding:10px 15px; border-radius:10px; background:rgba(255,255,255,0.15); border:1px solid rgba(255,255,255,0.25); text-align:center;"><span style="font-size:11px; opacity:0.75; letter-spacing:1px;" data-editable="cert-small-atrak">اترک</span></div>
        </section>
    `
});

;
/* js/main-views-bootstrap.js */
/* Build the original views object after all template chunks have loaded. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) {
  throw new Error('ATRAK views modules were not loaded in index.html order.');
}
/* ATRAK footer full-page information views — standalone routes, not modal dialogs. */
(function () {
  'use strict';
  if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
  function infoPage(title, kicker, lead, sections) {
    return `<section class="atrak-footer-page" dir="rtl">
      <header class="atrak-footer-page-hero">
        <span class="atrak-footer-page-kicker">${kicker}</span>
        <h1>${title}</h1>
        <p>${lead}</p>
      </header>
      <div class="atrak-footer-page-sections">
        ${sections.map(function (item, index) { return `<article class="atrak-footer-page-section">
          <span class="atrak-footer-page-number">${String(index + 1).padStart(2, '0')}</span>
          <div><h2>${item.title}</h2><div class="atrak-footer-page-copy">${item.body}</div></div>
        </article>`; }).join('')}
      </div>
      <div class="atrak-footer-page-bottom"><span>آموزش از راه دور اترک · همراه یادگیری و پیشرفت</span><button type="button" onclick="navigateTo('home')">بازگشت به صفحه اصلی <span aria-hidden="true">←</span></button></div>
    </section>`;
  }
  window.__ATRAK_VIEWS_MODULE_PARTS.push({
    'footer-terms': infoPage('شرایط استفاده از وب‌سایت', 'راهنمای استفاده از خدمات اترک', 'برای استفاده امن، درست و مؤثر از امکانات و محتوای وب‌سایت آموزش از راه دور اترک، لطفاً موارد زیر را مطالعه کنید.', [
      { title: 'استفاده مسئولانه از وب‌سایت', body: '<p>کاربران متعهد می‌شوند از بخش‌ها، ابزارها و محتوای وب‌سایت در چارچوب قوانین و با هدف‌های آموزشی و اطلاع‌رسانی استفاده کنند. هرگونه استفاده‌ای که باعث اختلال در عملکرد سایت، آسیب به اطلاعات یا نقض حقوق دیگران شود، قابل قبول نیست.</p>' },
      { title: 'حساب کاربری و اطلاعات ورود', body: '<p>در بخش‌هایی که ورود به حساب کاربری لازم است، اطلاعات ورود و رمز عبور را محرمانه نگه دارید و آن‌ها را در اختیار دیگران قرار ندهید. مسئولیت فعالیت‌هایی که از طریق حساب شما انجام می‌شود، تا زمان اطلاع‌رسانی و بررسی موضوع بر عهده صاحب حساب خواهد بود.</p>' },
      { title: 'دقت اطلاعات و اطلاعیه‌ها', body: '<p>اطلاعات، شرایط و اطلاعیه‌های آموزشی ممکن است در طول زمان به‌روزرسانی شوند. برای تصمیم‌های مهم، به‌ویژه در زمینه ثبت‌نام و شرایط تحصیلی، جزئیات را از طریق راه‌های ارتباطی رسمی مدرسه تأیید کنید.</p>' },
      { title: 'پایداری و به‌روزرسانی خدمات', body: '<p>برای حفظ امنیت، پایداری و کیفیت خدمات، ممکن است برخی بخش‌ها به‌روزرسانی یا برای مدت محدود از دسترس خارج شوند. تلاش می‌شود این تغییرات با کمترین اختلال انجام شود.</p>' }
    ]),
    'footer-privacy': infoPage('حریم خصوصی کاربران', 'شفافیت در استفاده از اطلاعات', 'حفظ حریم خصوصی کاربران برای اترک اهمیت دارد. لطفاً پیش از واردکردن اطلاعات در فرم‌ها و ابزارهای سایت، نکات زیر را در نظر داشته باشید.', [
      { title: 'اطلاعاتی که خودتان وارد می‌کنید', body: '<p>ممکن است اطلاعاتی که در فرم‌ها، درخواست‌های مشاوره یا گفت‌وگوهای سایت وارد می‌کنید، برای ارائه خدمات، پاسخ‌گویی و پیگیری درخواست شما پردازش شود. فقط اطلاعات لازم برای همان درخواست را ارسال کنید.</p>' },
      { title: 'گفت‌وگو با هوش مصنوعی اترک', body: '<p>پیام‌هایی که برای دریافت پاسخ به هوش مصنوعی اترک می‌فرستید، برای پردازش به سرویس هوش مصنوعی متصل به سایت ارسال می‌شوند. از نوشتن کد ملی، رمز عبور، اطلاعات بانکی، نشانی دقیق منزل یا اطلاعات خصوصی خود و دیگران خودداری کنید.</p>' },
      { title: 'امنیت اطلاعات', body: '<p>از ارسال اطلاعات حساس در پیام‌رسان‌ها یا فرم‌هایی که برای آن اطلاعات ضرورت ندارند خودداری کنید. در صورت مشاهده مورد مشکوک یا نگرانی درباره اطلاعات خود، از طریق شماره‌های رسمی مدرسه موضوع را اطلاع دهید.</p>' },
      { title: 'درخواست راهنمایی درباره حریم خصوصی', body: '<p>برای پرسش درباره اطلاعاتی که در اختیار مدرسه قرار داده‌اید یا دریافت راهنمایی در این زمینه، با مدرسه آموزش از راه دور اترک از طریق شماره‌های تماس درج‌شده در فوتر سایت ارتباط بگیرید.</p><p class="atrak-footer-page-note">این صفحه توضیح عمومی درباره استفاده از سایت است؛ جزئیات مدت نگهداری، حذف و دسترسی به داده‌ها باید مطابق سیاست مصوب و رویه اجرایی مدرسه تکمیل و اعلام شود.</p>' }
    ]),
    'footer-registration': infoPage('شرایط و راهنمای ثبت‌نام', 'مسیر آشنایی و پذیرش', 'برای اطلاع از مقاطع قابل ارائه، شرایط پذیرش و مدارک موردنیاز، از راهنمای زیر استفاده کنید و جزئیات نهایی را از مدرسه بپرسید.', [
      { title: 'شروع فرایند ثبت‌نام', body: '<p>برای آگاهی از شرایط ثبت‌نام، مقاطع تحصیلی، مدارک موردنیاز و مراحل پذیرش، با مدرسه اترک تماس بگیرید یا درخواست مشاوره ثبت کنید. شرایط ممکن است با توجه به پایه، رشته و وضعیت تحصیلی متقاضی متفاوت باشد.</p>' },
      { title: 'آماده‌سازی و ارسال اطلاعات', body: '<p>اطلاعات و مدارک ارائه‌شده باید صحیح، خوانا و متعلق به متقاضی یا سرپرست قانونی او باشد. مدارک هویتی و تحصیلی را فقط از مسیرهایی ارسال کنید که مدرسه به‌صورت رسمی معرفی می‌کند.</p>' },
      { title: 'بررسی و اعلام نتیجه', body: '<p>ارسال پیام، تکمیل فرم یا برقراری تماس به‌تنهایی به معنی ثبت‌نام قطعی نیست. نهایی‌شدن پذیرش پس از بررسی شرایط و مدارک توسط مدرسه و اعلام نتیجه از مسیر رسمی انجام می‌شود.</p>' },
      { title: 'دریافت مشاوره', body: '<p>اگر درباره انتخاب مقطع، مدارک یا مراحل ثبت‌نام سؤال دارید، از بخش «مشاوره و پشتیبانی تحصیلی» کمک بگیرید یا با شماره‌های تماس رسمی اترک ارتباط برقرار کنید.</p><p><a class="atrak-footer-inline-link" href="?page=support" onclick="event.preventDefault();navigateTo(\'support\');">مشاهده بخش مشاوره و پشتیبانی ←</a></p>' }
    ]),
    'footer-content-rights': infoPage('حقوق محتوای آموزشی', 'احترام به حقوق پدیدآورندگان', 'محتوای آموزشی و رسانه‌ای منتشرشده در وب‌سایت اترک برای استفاده و یادگیری کاربران فراهم شده است. لطفاً حقوق پدیدآورندگان و صاحبان محتوا را رعایت کنید.', [
      { title: 'مالکیت محتوا', body: '<p>متن‌ها، تصاویر، ویدئوها، طراحی‌ها، فایل‌ها و دیگر محتوای منتشرشده در وب‌سایت ممکن است متعلق به مدرسه اترک یا اشخاص و مجموعه‌های دارای حق نشر باشند.</p>' },
      { title: 'استفاده شخصی و آموزشی', body: '<p>استفاده شخصی و آموزشی از محتوا باید با رعایت حقوق پدیدآورندگان، ذکر منبع در موارد لازم و حفظ نشانه‌های مالکیت انجام شود. دسترسی به یک محتوا در سایت به معنی انتقال مالکیت آن نیست.</p>' },
      { title: 'بازنشر و استفاده تجاری', body: '<p>بازنشر عمومی، فروش، انتشار دوباره، حذف نشان مالکیت یا استفاده تجاری از محتوا بدون دریافت اجازه صاحب حق مجاز نیست؛ مگر آنکه مجوز یا شرایط استفاده همان محتوا صراحتاً اجازه داده باشد.</p>' },
      { title: 'درخواست اجازه استفاده', body: '<p>برای دریافت اجازه بازنشر یا استفاده از محتوای آموزشی اترک، پیش از انتشار با مدرسه از طریق راه‌های ارتباطی رسمی هماهنگ کنید.</p>' }
    ]),
    'footer-trust': infoPage('اطلاعات اعتبار و نظارت', 'معرفی شفاف اطلاعات مجموعه', 'در این صفحه، اطلاعاتی را که در نسخه فعلی وب‌سایت اترک درج شده است از مدارک یا نشان‌هایی که در فایل‌های سایت موجود نیستند تفکیک می‌کنیم.', [
      { title: 'اطلاعات معرفی‌شده در وب‌سایت', body: '<p>در نسخه فعلی وب‌سایت، عبارت «تحت نظارت رسمی وزارت آموزش و پرورش» درج شده و نام، شماره‌های تماس و نشانی مدرسه نیز در بخش فوتر در دسترس کاربران قرار دارد.</p>' },
      { title: 'مدارک و استعلام‌ها', body: '<p>در فایل‌های فعلی سایت، شماره مجوز یا تصویر مستقلی از مجوز قابل استعلام و نیز نماد اعتماد الکترونیکی پیدا نشد؛ بنابراین در این صفحه شماره یا نشان تأییدنشده‌ای نمایش داده نمی‌شود.</p>' },
      { title: 'دریافت اطلاعات مستند', body: '<p>برای دریافت اطلاعات مستند درباره مجوزها، وضعیت فعالیت یا مدارک قابل استعلام، می‌توانید مستقیماً از مدرسه درخواست اطلاعات و مدرک رسمی کنید.</p>' }
    ]),
    'report-problem': `<section class="atrak-footer-page atrak-footer-report-page atrak-report-compact-page" dir="rtl">
      <header class="atrak-report-compact-heading">
        <span class="atrak-support-eyebrow"><i aria-hidden="true"></i> پشتیبانی فنی اترک</span>
        <h1>ثبت و پیگیری گزارش خطا</h1>
        <p>مشکل فنی سایت را ثبت کنید یا با کد پیگیری، آخرین وضعیت گزارش قبلی را ببینید.</p>
        <a href="?page=support-center" onclick="event.preventDefault();navigateTo('support-center');return false;">سایر راه‌های ارتباط با اترک <span aria-hidden="true">←</span></a>
      </header>
      <div class="atrak-footer-report-contact" aria-hidden="true"></div>
      <div class="atrak-report-compact-bottom"><button type="button" onclick="navigateTo('support-center')">بازگشت به مرکز پشتیبانی <span aria-hidden="true">←</span></button></div>
    </section>`
  });
})();

const views = Object.assign({}, ...window.__ATRAK_VIEWS_MODULE_PARTS);
views.store = `
<section class="atrak-store-page" dir="rtl" aria-labelledby="atrakStoreTitle">
  <header class="atrak-store-hero">
    <span class="atrak-store-kicker" data-editable="store-kicker">فروشگاه و سامانهٔ عضویت اترک</span>
    <h1 class="atrak-store-title" id="atrakStoreTitle" data-editable="store-title">اشتراک‌های اترک</h1>
    <p class="atrak-store-lead" data-editable="store-lead">پنج ردهٔ عضویت با الهام از عنصرهای جدول تناوبی؛ برای انتخابی روشن، منظم و متناسب با پایهٔ تحصیلی شما.</p>
    <div class="atrak-store-meta" aria-label="خلاصهٔ سامانهٔ عضویت">
      <span data-editable="store-meta-count"><b>۰۵</b> ردهٔ عضویت</span>
      <span data-editable="store-meta-symbols">نمادهای استاندارد شیمیایی</span>
      <span data-editable="store-meta-direction">نمایش فارسی و راست‌چین</span>
    </div>
  </header>

  <section class="atrak-store-grade-panel" aria-label="انتخاب پایه تحصیلی">
    <div class="atrak-store-grade-copy">
      <strong data-editable="store-grade-title">انتخاب پایه تحصیلی</strong>
      <span data-editable="store-grade-subtitle">اشتراک‌های موردنظر را بر اساس پایهٔ تحصیلی مشاهده کنید.</span>
    </div>
    <div class="atrak-store-grade-options" role="group" aria-label="پایه تحصیلی">
      <button type="button" class="atrak-store-grade-button is-active" data-store-grade="7" aria-pressed="true" onclick="setAtrakStoreGrade('7')">هفتم</button>
      <button type="button" class="atrak-store-grade-button" data-store-grade="8" aria-pressed="false" onclick="setAtrakStoreGrade('8')">هشتم</button>
      <button type="button" class="atrak-store-grade-button" data-store-grade="9" aria-pressed="false" onclick="setAtrakStoreGrade('9')">نهم</button>
      <button type="button" class="atrak-store-grade-button" data-store-grade="10" aria-pressed="false" onclick="setAtrakStoreGrade('10')">دهم</button>
      <button type="button" class="atrak-store-grade-button" data-store-grade="11" aria-pressed="false" onclick="setAtrakStoreGrade('11')">یازدهم</button>
      <button type="button" class="atrak-store-grade-button" data-store-grade="12" aria-pressed="false" onclick="setAtrakStoreGrade('12')">دوازدهم</button>
    </div>
  </section>
  <p class="atrak-store-selected-grade">پایهٔ انتخاب‌شده: <strong data-store-selected-grade>هفتم</strong></p>

  <section class="atrak-store-period-panel" aria-label="انتخاب مدت اشتراک">
    <div class="atrak-store-period-copy">
      <strong>مدت اعتبار اشتراک</strong>
      <span>قیمت بر اساس پایه و مدت انتخابی به‌صورت خودکار محاسبه می‌شود.</span>
    </div>
    <div class="atrak-store-period-options" role="group" aria-label="مدت اشتراک">
      <button type="button" class="atrak-store-period-button is-active" data-store-period="1" aria-pressed="true" onclick="setAtrakStorePeriod('1')"><strong>یک‌ماهه</strong><small>بدون تخفیف</small></button>
      <button type="button" class="atrak-store-period-button" data-store-period="3" aria-pressed="false" onclick="setAtrakStorePeriod('3')"><strong>سه‌ماهه</strong><small>۱۰٪ تخفیف</small></button>
      <button type="button" class="atrak-store-period-button" data-store-period="6" aria-pressed="false" onclick="setAtrakStorePeriod('6')"><strong>شش‌ماهه</strong><small>۱۵٪ تخفیف</small></button>
      <button type="button" class="atrak-store-period-button" data-store-period="12" aria-pressed="false" onclick="setAtrakStorePeriod('12')"><strong>یک‌ساله</strong><small>۲۰٪ تخفیف</small></button>
    </div>
  </section>

  <div class="atrak-store-section-head">
    <div>
      <h2 data-editable="store-tiers-title">انتخاب اشتراک</h2>
      <p data-editable="store-tiers-subtitle">پنج سطح عضویت؛ هر سطح با امکانات مشخص و متناسب با پایهٔ انتخابی</p>
    </div>
    <span class="atrak-store-section-index" data-editable="store-tiers-index">۰۱ — ۰۵</span>
  </div>

  <div class="atrak-store-tier-grid" aria-label="سطوح اشتراک اترک">
<article class="atrak-store-tier" data-element="carbon" data-symbol="C">
      <div class="atrak-membership-card-head"><div class="atrak-membership-brand"><strong data-editable="store-neon-brand">مدرسه اترک</strong><span data-editable="store-neon-brand-sub">عضویت آموزشی</span></div><span class="atrak-membership-plan" data-editable="store-neon-plan">پایه</span></div>
      <div class="atrak-membership-card-index" data-editable="store-neon-order">C · ۰۱ / ۰۵</div>
      <div class="atrak-membership-card-main"><span class="atrak-membership-overline" data-editable="store-neon-overline">ردهٔ عضویت</span><h3 data-editable="store-neon-title">کربن</h3><p class="atrak-store-tier-description" data-editable="store-neon-description">شروعی ساده و کاربردی با منابع ضروری و منتخب پایهٔ تحصیلی.</p></div>
      <div class="atrak-membership-features"><span class="atrak-membership-features-title">امکانات اشتراک</span><ul><li data-editable="store-neon-feature-1">جزوه‌ها و خلاصه‌درس‌های پایه</li><li data-editable="store-neon-feature-2">نمونه‌سؤال‌های منتخب</li><li data-editable="store-neon-feature-3">دسترسی به منابع پایهٔ انتخاب‌شده</li></ul></div>
<div class="atrak-membership-price"><div class="atrak-membership-price-copy"><span class="atrak-membership-price-label">قیمت اشتراک</span><strong data-store-price="carbon">۱۵۹٬۰۰۰ تومان</strong></div><span class="atrak-membership-price-period" data-store-period-label>یک‌ماهه</span><span class="atrak-membership-price-discount" data-store-discount-label>بدون تخفیف</span></div>
      <div class="atrak-membership-card-foot"><span data-store-grade-label>پایه هفتم</span><span data-editable="store-neon-footer">سطح پایه</span></div>
    </article>
<article class="atrak-store-tier" data-element="hydrogen" data-symbol="H">
      <div class="atrak-membership-card-head"><div class="atrak-membership-brand"><strong data-editable="store-carbon-brand">مدرسه اترک</strong><span data-editable="store-carbon-brand-sub">عضویت آموزشی</span></div><span class="atrak-membership-plan" data-editable="store-carbon-plan">پلاس</span></div>
      <div class="atrak-membership-card-index" data-editable="store-carbon-order">H · ۰۲ / ۰۵</div>
      <div class="atrak-membership-card-main"><span class="atrak-membership-overline" data-editable="store-carbon-overline">ردهٔ عضویت</span><h3 data-editable="store-carbon-title">هیدروژن</h3><p class="atrak-store-tier-description" data-editable="store-carbon-description">گسترش یادگیری با تمرین و منابع تکمیلی بیشتر.</p></div>
      <div class="atrak-membership-features"><span class="atrak-membership-features-title">امکانات اشتراک</span><ul><li data-editable="store-carbon-feature-1">تمام امکانات اشتراک پایه</li><li data-editable="store-carbon-feature-2">بانک سؤال گسترده‌تر</li><li data-editable="store-carbon-feature-3">پاسخ‌نامه‌های تشریحی</li></ul></div>
<div class="atrak-membership-price"><div class="atrak-membership-price-copy"><span class="atrak-membership-price-label">قیمت اشتراک</span><strong data-store-price="neon">۹۹٬۰۰۰ تومان</strong></div><span class="atrak-membership-price-period" data-store-period-label>یک‌ماهه</span><span class="atrak-membership-price-discount" data-store-discount-label>بدون تخفیف</span></div>
      <div class="atrak-membership-card-foot"><span data-store-grade-label>پایه هفتم</span><span data-editable="store-carbon-footer">سطح پلاس</span></div>
    </article>
<article class="atrak-store-tier" data-element="neon" data-symbol="Ne">
      <div class="atrak-membership-card-head"><div class="atrak-membership-brand"><strong data-editable="store-silver-brand">مدرسه اترک</strong><span data-editable="store-silver-brand-sub">عضویت آموزشی</span></div><span class="atrak-membership-plan" data-editable="store-silver-plan">پرو</span></div>
      <div class="atrak-membership-card-index" data-editable="store-silver-order">Ne · ۰۳ / ۰۵</div>
      <div class="atrak-membership-card-main"><span class="atrak-membership-overline" data-editable="store-silver-overline">ردهٔ عضویت</span><h3 data-editable="store-silver-title">نئون</h3><p class="atrak-store-tier-description" data-editable="store-silver-description">آمادگی هدفمند با بانک سؤال و آزمون‌های مبحثی.</p></div>
      <div class="atrak-membership-features"><span class="atrak-membership-features-title">امکانات اشتراک</span><ul><li data-editable="store-silver-feature-1">تمام امکانات اشتراک پلاس</li><li data-editable="store-silver-feature-2">آزمون‌های جامع و دوره‌ای</li><li data-editable="store-silver-feature-3">بسته‌های مرور و جمع‌بندی</li></ul></div>
<div class="atrak-membership-price"><div class="atrak-membership-price-copy"><span class="atrak-membership-price-label">قیمت اشتراک</span><strong data-store-price="silver">۲۴۹٬۰۰۰ تومان</strong></div><span class="atrak-membership-price-period" data-store-period-label>یک‌ماهه</span><span class="atrak-membership-price-discount" data-store-discount-label>بدون تخفیف</span></div>
      <div class="atrak-membership-card-foot"><span data-store-grade-label>پایه هفتم</span><span data-editable="store-silver-footer">سطح پرو</span></div>
    </article>
<article class="atrak-store-tier" data-element="gold" data-symbol="Au">
      <div class="atrak-membership-card-head"><div class="atrak-membership-brand"><strong data-editable="store-gold-brand">مدرسه اترک</strong><span data-editable="store-gold-brand-sub">عضویت آموزشی</span></div><span class="atrak-membership-plan" data-editable="store-gold-plan">مکس</span></div>
      <div class="atrak-membership-card-index" data-editable="store-gold-order">Au · ۰۴ / ۰۵</div>
      <div class="atrak-membership-card-main"><span class="atrak-membership-overline" data-editable="store-gold-overline">ردهٔ عضویت</span><h3 data-editable="store-gold-title">طلا</h3><p class="atrak-store-tier-description" data-editable="store-gold-description">یادگیری گسترده با دوره‌ها و بسته‌های تخصصی منتخب.</p></div>
      <div class="atrak-membership-features"><span class="atrak-membership-features-title">امکانات اشتراک</span><ul><li data-editable="store-gold-feature-1">تمام امکانات اشتراک پرو</li><li data-editable="store-gold-feature-2">دسترسی به دوره‌های آموزشی منتخب</li><li data-editable="store-gold-feature-3">منابع تکمیلی و تخصصی</li></ul></div>
<div class="atrak-membership-price"><div class="atrak-membership-price-copy"><span class="atrak-membership-price-label">قیمت اشتراک</span><strong data-store-price="platinum">۳۶۹٬۰۰۰ تومان</strong></div><span class="atrak-membership-price-period" data-store-period-label>یک‌ماهه</span><span class="atrak-membership-price-discount" data-store-discount-label>بدون تخفیف</span></div>
      <div class="atrak-membership-card-foot"><span data-store-grade-label>پایه هفتم</span><span data-editable="store-gold-footer">سطح مکس</span></div>
    </article>
<article class="atrak-store-tier" data-element="uranium" data-symbol="U">
      <div class="atrak-membership-card-head"><div class="atrak-membership-brand"><strong data-editable="store-uranium-brand">مدرسه اترک</strong><span data-editable="store-uranium-brand-sub">عضویت آموزشی</span></div><span class="atrak-membership-plan" data-editable="store-uranium-plan">اولترا</span></div>
      <div class="atrak-membership-card-index" data-editable="store-uranium-order">U · ۰۵ / ۰۵</div>
      <div class="atrak-membership-card-main"><span class="atrak-membership-overline" data-editable="store-uranium-overline">ردهٔ عضویت</span><h3 data-editable="store-uranium-title">اورانیوم</h3><p class="atrak-store-tier-description" data-editable="store-uranium-description">بالاترین سطح دسترسی به مجموعهٔ منابع و خدمات اترک.</p></div>
      <div class="atrak-membership-features"><span class="atrak-membership-features-title">امکانات اشتراک</span><ul><li data-editable="store-uranium-feature-1">تمام امکانات اشتراک مکس</li><li data-editable="store-uranium-feature-2">دسترسی گسترده به آرشیو منابع مشمول</li><li data-editable="store-uranium-feature-3">پشتیبانی با اولویت</li></ul></div>
<div class="atrak-membership-price"><div class="atrak-membership-price-copy"><span class="atrak-membership-price-label">قیمت اشتراک</span><strong data-store-price="uranium">۵۲۹٬۰۰۰ تومان</strong></div><span class="atrak-membership-price-period" data-store-period-label>یک‌ماهه</span><span class="atrak-membership-price-discount" data-store-discount-label>بدون تخفیف</span></div>
      <div class="atrak-membership-card-foot"><span data-store-grade-label>پایه هفتم</span><span data-editable="store-uranium-footer">سطح اولترا</span></div>
    </article>
</div>

  <div class="atrak-store-bottom">
    <div class="atrak-store-bottom-copy"><strong data-editable="store-bottom-title">برای انتخاب اشتراک راهنمایی می‌خواهید؟</strong><span data-editable="store-bottom-description">برای دریافت اطلاعات و راهنمایی دربارهٔ شرایط عضویت با بخش پشتیبانی اترک در ارتباط باشید.</span></div>
    <a class="atrak-store-support-link" href="?page=support-center" onclick="event.preventDefault();navigateTo('support-center');return false;"><span data-editable="store-support-link">ارتباط با پشتیبانی</span> <span aria-hidden="true">←</span></a>
  </div>
</section>`;

views['support-center'] = `
<section class="atrak-support-hub" dir="rtl" aria-labelledby="atrakSupportHubTitle">
  <header class="atrak-support-hub-head">
    <span class="atrak-support-eyebrow"><i aria-hidden="true"></i><span data-editable="support-hub-kicker">مرکز ارتباط اترک</span></span>
    <div class="atrak-support-hub-title-row">
      <div>
        <h1 id="atrakSupportHubTitle" data-editable="support-hub-title">پشتیبانی اترک</h1>
        <p data-editable="support-hub-intro">برای دریافت راهنمایی، گفت‌وگو با پشتیبان یا گزارش مشکل فنی، مسیر مناسب را انتخاب کنید.</p>
      </div>
      <span class="atrak-support-hub-mark" aria-hidden="true">A</span>
    </div>
  </header>

  <section class="atrak-support-hub-section" aria-labelledby="atrakSupportDirectTitle">
    <div class="atrak-support-section-heading"><div><span>۰۱</span><h2 id="atrakSupportDirectTitle" data-editable="support-hub-direct-title">ارتباط مستقیم</h2></div><p data-editable="support-hub-direct-desc">تماس تلفنی یا مراجعه به مدرسه</p></div>
    <div class="atrak-support-method-grid atrak-support-direct-grid">
      <a class="atrak-support-method is-phone" href="tel:+989905117017">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L9.1 10.8a16 16 0 0 0 4.2 4.2l1.3-1.3a2 2 0 0 1 2.1-.5c.9.4 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></svg></span>
        <span class="atrak-support-method-copy"><small data-editable="support-hub-phone1-label">تماس با اترک</small><strong dir="ltr">۰۹۹۰۵۱۱۷۰۱۷</strong><em>تماس تلفنی</em></span><b aria-hidden="true">←</b>
      </a>
      <a class="atrak-support-method is-phone" href="tel:+989397069089">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L9.1 10.8a16 16 0 0 0 4.2 4.2l1.3-1.3a2 2 0 0 1 2.1-.5c.9.4 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></svg></span>
        <span class="atrak-support-method-copy"><small data-editable="support-hub-phone2-label">شماره تماس دوم</small><strong dir="ltr">۰۹۳۹۷۰۶۹۰۸۹</strong><em>تماس تلفنی</em></span><b aria-hidden="true">←</b>
      </a>
      <a class="atrak-support-method is-location" href="?page=contact-us" onclick="event.preventDefault();navigateTo('contact-us');return false;">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg></span>
        <span class="atrak-support-method-copy"><small>مراجعه حضوری</small><strong>نشانی مدرسه اترک</strong><em>بجنورد، صد متر بالاتر از میدان شهید به سمت هفده‌شهریور، سمت راست خیابان، طبقه دوم</em></span><b aria-hidden="true">←</b>
      </a>
    </div>
  </section>

  <section class="atrak-support-hub-section" aria-labelledby="atrakSupportOnlineTitle">
    <div class="atrak-support-section-heading"><div><span>۰۲</span><h2 id="atrakSupportOnlineTitle" data-editable="support-hub-online-title">راه‌های ارتباط آنلاین</h2></div><p data-editable="support-hub-online-desc">گفت‌وگو و دریافت راهنمایی در بسترهای اترک</p></div>
    <div class="atrak-support-method-grid atrak-support-online-grid">
      <button class="atrak-support-method is-chat" type="button" onclick="if(typeof toggleChatModal==='function'){toggleChatModal();}else{navigateTo('contact-us');}">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/></svg></span>
        <span class="atrak-support-method-copy"><small>گفت‌وگوی آنلاین</small><strong>چت با پشتیبانی</strong><em>ارسال پیام در سایت</em></span><b aria-hidden="true">←</b>
      </button>
      <button class="atrak-support-method is-consult" type="button" onclick="if(typeof toggleConsultationModal==='function'){toggleConsultationModal();}else{navigateTo('support');}">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M20 8v6m-3-3h6"/></svg></span>
        <span class="atrak-support-method-copy"><small>راهنمایی آموزشی</small><strong>درخواست مشاوره</strong><em>ثبت درخواست مشاوره تحصیلی</em></span><b aria-hidden="true">←</b>
      </button>
      <button class="atrak-support-method is-ai" type="button" onclick="if(window.atrakAiOpen){window.atrakAiOpen();}else{navigateTo('faq');}">
        <span class="atrak-support-method-icon atrak-support-ai-mark" aria-hidden="true">AI</span>
        <span class="atrak-support-method-copy"><small>راهنمای هوشمند</small><strong>هوش مصنوعی اترک</strong><em>پاسخ‌گویی به پرسش‌های سایت</em></span><b aria-hidden="true">←</b>
      </button>
      <a class="atrak-support-method is-telegram" href="https://t.me/atrak_rahdor" target="_blank" rel="noopener noreferrer">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m21.5 3.5-3.2 16.1c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.6.6-1.2.6l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.2L5.5 13.2.6 11.7c-1.1-.3-1.1-1.1.2-1.6L19.9 2.7c.9-.3 1.8.2 1.6.8Z"/></svg></span>
        <span class="atrak-support-method-copy"><small>شبکه اجتماعی</small><strong>تلگرام اترک</strong><em>@atrak_rahdor</em></span><b aria-hidden="true">↗</b>
      </a>
      <a class="atrak-support-method is-instagram" href="https://instagram.com/atrak_rahdor" target="_blank" rel="noopener noreferrer">
        <span class="atrak-support-method-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg></span>
        <span class="atrak-support-method-copy"><small>شبکه اجتماعی</small><strong>اینستاگرام اترک</strong><em>@atrak_rahdor</em></span><b aria-hidden="true">↗</b>
      </a>
    </div>
  </section>

  <section class="atrak-support-report-panel" aria-labelledby="atrakSupportReportTitle">
    <div class="atrak-support-report-copy"><span class="atrak-support-report-kicker">پشتیبانی فنی</span><h2 id="atrakSupportReportTitle" data-editable="support-hub-report-title">گزارش و پیگیری مشکل سایت</h2><p data-editable="support-hub-report-desc">برای ثبت خطا، اختلال ورود، مشکل نمایش یا پیگیری درخواست قبلی از سامانه گزارش فنی استفاده کنید.</p></div>
    <div class="atrak-support-report-actions">
      <a href="?page=report-problem" onclick="event.preventDefault();navigateTo('report-problem');return false;" class="atrak-support-report-button is-primary"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8 6 6M16 8l2-2M9 3h6M12 3v3"/><rect x="7" y="7" width="10" height="14" rx="5"/><path d="M3 12h4m10 0h4M4 18h4m8 0h4"/></svg>ثبت گزارش خطا</a>
      <button type="button" class="atrak-support-report-button is-secondary" onclick="window.openAtrakIssueLookup()"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7.2"/><path d="m16.2 16.2 5 5"/></svg>پیگیری گزارش ثبت‌شده</button>
    </div>
  </section>

  <footer class="atrak-support-hub-footer"><span>برای اطلاعات بیشتر درباره نشانی و راه‌های تماس مدرسه</span><button type="button" onclick="navigateTo('contact-us')">مشاهده صفحه تماس با ما <b aria-hidden="true">←</b></button></footer>
</section>`;

window.openAtrakIssueLookup = function() {
    if (typeof window.navigateTo === 'function') window.navigateTo('report-problem');
    window.setTimeout(function() {
        var field = document.querySelector('#atrakIssueLookupForm [name="ticket_code"]');
        var form = document.getElementById('atrakIssueLookupForm');
        if (form) form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (field) field.focus({ preventScroll: true });
    }, 420);
};

window.setAtrakStoreGrade = function(grade) {
    var names = {'7':'هفتم','8':'هشتم','9':'نهم','10':'دهم','11':'یازدهم','12':'دوازدهم'};
    var value = String(grade);
    var root = document.querySelector('.atrak-store-page');
    if (!root || !Object.prototype.hasOwnProperty.call(names, value)) return;
    root.setAttribute('data-selected-grade', value);
    root.querySelectorAll('[data-store-grade]').forEach(function(button) {
        var active = button.getAttribute('data-store-grade') === value;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    var selected = root.querySelector('[data-store-selected-grade]');
    if (selected) selected.textContent = names[value];
    root.querySelectorAll('[data-store-grade-label]').forEach(function(label) {
        label.textContent = 'پایه ' + names[value];
    });
    try { sessionStorage.setItem('atrakStoreSelectedGrade', value); } catch (error) {}
    if (typeof window.updateAtrakStorePrices === 'function') window.updateAtrakStorePrices();
};


window.ATRAK_STORE_PRICES = {
  '7':  {carbon:99000,  neon:159000, silver:249000, platinum:369000, uranium:529000},
  '8':  {carbon:109000, neon:169000, silver:269000, platinum:399000, uranium:569000},
  '9':  {carbon:119000, neon:189000, silver:289000, platinum:429000, uranium:619000},
  '10': {carbon:129000, neon:199000, silver:309000, platinum:459000, uranium:659000},
  '11': {carbon:139000, neon:219000, silver:339000, platinum:499000, uranium:719000},
  '12': {carbon:149000, neon:239000, silver:369000, platinum:549000, uranium:789000}
};
window.ATRAK_STORE_PERIODS = {
  '1':  {months:1,  discount:0,  label:'یک‌ماهه',  caption:'بدون تخفیف'},
  '3':  {months:3,  discount:.10,label:'سه‌ماهه', caption:'۱۰٪ تخفیف'},
  '6':  {months:6,  discount:.15,label:'شش‌ماهه', caption:'۱۵٪ تخفیف'},
  '12': {months:12, discount:.20,label:'یک‌ساله', caption:'۲۰٪ تخفیف'}
};
window.updateAtrakStorePrices = function() {
  var root = document.querySelector('.atrak-store-page');
  if (!root) return;
  var grade = root.getAttribute('data-selected-grade') || '7';
  var periodKey = root.getAttribute('data-selected-period') || '1';
  var period = window.ATRAK_STORE_PERIODS[periodKey] || window.ATRAK_STORE_PERIODS['1'];
  var gradePrices = window.ATRAK_STORE_PRICES[grade] || window.ATRAK_STORE_PRICES['7'];
  var formatter = new Intl.NumberFormat('fa-IR');
  root.querySelectorAll('[data-store-price]').forEach(function(node) {
    var tier = node.getAttribute('data-store-price');
    var monthly = gradePrices[tier];
    if (typeof monthly !== 'number') return;
    var rawAmount = monthly * period.months * (1 - period.discount);
    var amount = period.months === 1 ? rawAmount : Math.round(rawAmount / 10000) * 10000;
    node.textContent = formatter.format(amount) + ' تومان';
  });
  root.querySelectorAll('[data-store-period-label]').forEach(function(node) {
    node.textContent = period.label;
  });
  root.querySelectorAll('[data-store-discount-label]').forEach(function(node) {
    node.textContent = period.caption;
  });
  root.querySelectorAll('[data-store-period]').forEach(function(button) {
    var active = button.getAttribute('data-store-period') === periodKey;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
};
window.setAtrakStorePeriod = function(periodKey) {
  var root = document.querySelector('.atrak-store-page');
  var value = String(periodKey);
  if (!root || !Object.prototype.hasOwnProperty.call(window.ATRAK_STORE_PERIODS, value)) return;
  root.setAttribute('data-selected-period', value);
  try { sessionStorage.setItem('atrakStoreSelectedPeriod', value); } catch (error) {}
  window.updateAtrakStorePrices();
};

delete window.__ATRAK_VIEWS_MODULE_PARTS;

/* Offline public-page index for the Atrak instant assistant.
   Only explicitly approved public pages are indexed; private LMS/lesson views are excluded. */
(function buildAtrakPublicAIIndex() {
    'use strict';
    const labels = {
        home: 'صفحهٔ اصلی', school: 'معرفی مدرسهٔ اترک', faq: 'سؤالات متداول',
        'contact-us': 'تماس با ما و اطلاعات ارتباطی', 'online-school': 'مدرسهٔ آنلاین',
        'distance-history': 'تاریخچهٔ آموزش از راه دور', 'virtual-edu': 'آموزش مجازی',
        monitoring: 'نظارت مستمر آموزشی', support: 'مشاوره و پشتیبانی و پشتیبانی آموزشی',
        'support-center': 'مرکز ارتباط و پشتیبانی اترک',
        resources: 'منابع آموزشی',
        store: 'فروشگاه اشتراک‌های اترک',
        certificate: 'صدور مدرک',
        'news-archive': 'آرشیو اخبار و اطلاعیه‌ها', 'news-detail': 'جزئیات خبر',
        'report-problem': 'گزارش مشکل فنی', services: 'خدمات آموزشی اترک',
        maghta: 'مقاطع و مسیرهای تحصیلی', honors: 'افتخارآفرینان اترک',
        'maghta-m1': 'متوسطهٔ اول', 'maghta-m2': 'متوسطهٔ دوم', 'maghta-kardanesh': 'شاخهٔ کاردانش',
        'maghta-m1-p7': 'پایهٔ هفتم', 'maghta-m1-p8': 'پایهٔ هشتم', 'maghta-m1-p9': 'پایهٔ نهم',
        'maghta-m2-p10': 'پایهٔ دهم', 'maghta-m2-p11': 'پایهٔ یازدهم', 'maghta-m2-p12': 'پایهٔ دوازدهم',
        'lms-portal': 'سامانهٔ محتوای دانش‌آموزی', 'lms-theory': 'دروس نظری سامانه',
        'lms-theory-m1': 'دروس نظری متوسطهٔ اول', 'lms-theory-m2': 'دروس نظری متوسطهٔ دوم',
        'lms-kardanesh': 'محتوای آموزشی کاردانش',
        'm1-p7': 'درس‌های پایهٔ هفتم', 'm1-p8': 'درس‌های پایهٔ هشتم', 'm1-p9': 'درس‌های پایهٔ نهم',
        'm1-p7-lesson1': 'درس اول پایهٔ هفتم', 'm1-p7-lesson2': 'درس دوم پایهٔ هفتم',
        'm1-p7-lesson3': 'درس سوم پایهٔ هفتم', 'm1-p7-lesson4': 'درس چهارم پایهٔ هفتم',
        'm1-p7-lesson5': 'درس پنجم پایهٔ هفتم', 'm1-p7-lesson6': 'درس ششم پایهٔ هفتم',
        'm1-p7-lesson7': 'درس هفتم پایهٔ هفتم', 'm1-p7-lesson8': 'درس هشتم پایهٔ هفتم',
        'm1-p8-lesson1': 'درس اول پایهٔ هشتم', 'm1-p8-lesson2': 'درس دوم پایهٔ هشتم',
        'm1-p8-lesson3': 'درس سوم پایهٔ هشتم', 'm1-p8-lesson4': 'درس چهارم پایهٔ هشتم',
        'm1-p8-lesson5': 'درس پنجم پایهٔ هشتم', 'm1-p8-lesson6': 'درس ششم پایهٔ هشتم',
        'm1-p8-lesson7': 'درس هفتم پایهٔ هشتم', 'm1-p8-lesson8': 'درس هشتم پایهٔ هشتم',
        'm1-p9-lesson1': 'درس اول پایهٔ نهم', 'm1-p9-lesson2': 'درس دوم پایهٔ نهم',
        'm1-p9-lesson3': 'درس سوم پایهٔ نهم', 'm1-p9-lesson4': 'درس چهارم پایهٔ نهم',
        'm1-p9-lesson5': 'درس پنجم پایهٔ نهم', 'm1-p9-lesson6': 'درس ششم پایهٔ نهم',
        'm1-p9-lesson7': 'درس هفتم پایهٔ نهم', 'm1-p9-lesson8': 'درس هشتم پایهٔ نهم',
        'm2-riazi': 'رشتهٔ ریاضی', 'm2-tajrobi': 'رشتهٔ علوم تجربی', 'm2-ensani': 'رشتهٔ علوم انسانی',
        'm2-p10-riazi': 'پایهٔ دهم رشتهٔ ریاضی', 'm2-p11-riazi': 'پایهٔ یازدهم رشتهٔ ریاضی', 'm2-p12-riazi': 'پایهٔ دوازدهم رشتهٔ ریاضی',
        'm2-p10-tajrobi': 'پایهٔ دهم رشتهٔ تجربی', 'm2-p11-tajrobi': 'پایهٔ یازدهم رشتهٔ تجربی', 'm2-p12-tajrobi': 'پایهٔ دوازدهم رشتهٔ تجربی',
        'm2-p10-ensani': 'پایهٔ دهم رشتهٔ انسانی', 'm2-p11-ensani': 'پایهٔ یازدهم رشتهٔ انسانی', 'm2-p12-ensani': 'پایهٔ دوازدهم رشتهٔ انسانی',
        'footer-terms': 'شرایط استفاده از سایت', 'footer-privacy': 'حریم خصوصی کاربران',
        'footer-registration': 'راهنمای ثبت‌نام', 'footer-content-rights': 'حقوق محتوای آموزشی', 'footer-trust': 'اعتبار و نظارت'
    };
    const entries = [];
    Object.keys(labels).forEach(function (key) {
        const html = views && views[key];
        if (typeof html !== 'string' || !html.trim()) return;
        const holder = document.createElement('div');
        holder.innerHTML = html;
        holder.querySelectorAll('script,style,noscript,svg,button,input,textarea,select').forEach(function (node) { node.remove(); });
        const titleNode = holder.querySelector('h1,h2,h3');
        const title = titleNode ? (titleNode.textContent || '').replace(/\s+/g, ' ').trim() : labels[key];
        const text = (holder.innerText || holder.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 16000);
        const faqs = Array.from(holder.querySelectorAll('.faq-item')).map(function (item) {
            const questionNode = item.querySelector('.faq-question');
            const answerNode = item.querySelector('.faq-answer');
            return {
                question: (questionNode ? questionNode.textContent : '').replace(/\s+/g, ' ').trim(),
                answer: (answerNode ? answerNode.textContent : '').replace(/\s+/g, ' ').trim()
            };
        }).filter(function (item) { return item.question && item.answer; }).slice(0, 30);
        const requiresLogin = key === 'lms-portal' || key === 'lms-theory' || key === 'lms-theory-m1' || key === 'lms-theory-m2' || key === 'lms-kardanesh' || /^m1-p[789]/.test(key) || /^m2-/.test(key);
        entries.push({ key: key, label: labels[key], title: title, text: text, faqs: faqs, requiresLogin: requiresLogin });
    });
    window.AtrakPublicPages = entries;
})();

;
/* js/main-flow-02-search-and-dynamic-init.js */
/* Non-function search, dynamic-widget and theme initialization in original order. */

/* =========================================
   حرکت خودکار تور افقی خدمات
   ========================================= */


/* =========================================================
   جستجوی عمومی سایت
   فقط جستجوی عنوان
   بدون دسترسی به سامانه محتوا
   ========================================================= */

var siteSearchIndex = [];


/* ---------- عناوین صفحات عمومی ---------- */

const publicSearchPages = {

    home: 'صفحه اصلی',

    school: 'مدرسه آموزش از راه دور اترک',

    faq: 'سؤالات متداول',

    services: 'خدمات ما',

    'virtual-edu': 'آموزش مجازی',

    monitoring: 'نظارت مستمر',

    support: 'مشاوره و پشتیبانی',

    resources: 'منابع آموزشی',

    store: 'فروشگاه اشتراک‌های اترک',

    certificate: 'صدور مدرک',

    'online-school': 'مدرسه آنلاین و آموزش مجازی',

    'distance-history': 'تاریخچه آموزش از راه دور',

    'news-archive': 'آرشیو اخبار',

    'report-problem': 'گزارش مشکل فنی و ارتباط با تیم فنی',
    'support-center': 'مرکز ارتباط و پشتیبانی اترک',
    'footer-terms': 'شرایط استفاده از سایت',
    'footer-privacy': 'حریم خصوصی کاربران',
    'footer-registration': 'شرایط ثبت‌نام',
    'footer-content-rights': 'حقوق محتوای آموزشی',
    'footer-trust': 'اعتبار و نظارت',

    maghta: 'مقاطع تحصیلی'



};


/* ---------- صفحات سامانه محتوا
   هر چیزی که اینجا باشد در جستجوی عمومی نمایش داده نمی‌شود ---------- */

const blockedSearchPages = [

    'lms-portal',
    'lms-theory',
    'lms-theory-m1',
    'lms-theory-m2',
    'lms-kardanesh',

    'm1-p7',
    'm1-p8',
    'm1-p9',

    'm2-riazi',
    'm2-tajrobi',
    'm2-ensani',

    'lesson-videos',
    'lesson-video-chapter',

    'content'

];


/* ---------- نرمال‌سازی فارسی ---------- */


/* main function preloaded: normalizeSearchText */



/* ---------- ساخت فهرست جستجو ---------- */


/* main function preloaded: buildSiteSearchIndex */



/* ---------- باز کردن جستجو ---------- */


/* main function preloaded: toggleSiteSearch */



/* ---------- بستن جستجو ---------- */


/* main function preloaded: closeSiteSearch */



/* ---------- انجام جستجو
   فقط عنوان ---------- */


/* main function preloaded: performSiteSearch */



/* ---------- جلوگیری از HTML ناخواسته ---------- */


/* main function preloaded: escapeSearchHtml */



/* ---------- بستن نتایج با کلیک بیرون ---------- */

document.addEventListener('click', function(event) {

    const box =
        document.getElementById('siteSearchBox');

    const results =
        document.getElementById('siteSearchResults');


    if (!box || !results) return;


    if (!box.contains(event.target)) {

        results.style.display = 'none';

    }

});


/* ---------- آماده‌سازی ---------- */

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
        buildSiteSearchIndex();
    }, { once: true });
} else {
    buildSiteSearchIndex();
}


/* =========================================================
   سیستم کامل عناصر قابل افزودن توسط مدیریت سایت اترک
   کادر + تصویر + جدول + آیکون + متن
   ========================================================= */
const ATRAK_DYNAMIC_STORAGE_KEY = 'atrak_dynamic_elements_v1';
let atrakDynamicSelectedId = null;
let atrakDynamicDrag = null;
let atrakDynamicResize = null;
let atrakDynamicTableEditing = null;


/* main function preloaded: getAtrakDynamicElements */



/* main function preloaded: saveAtrakDynamicElements */



/* main function preloaded: getAtrakDynamicView */



/* main function preloaded: createAtrakDynamicId */



/* main function preloaded: escDyn */



/* main function preloaded: dynIsAutoColor */



/* main function preloaded: safeDynColor */



/* main function preloaded: clampDyn */



/* main function preloaded: normalizeDynamicItem */



/* main function preloaded: openDynamicElementMenu */


/* main function preloaded: closeDynamicElementMenu */


/* main function preloaded: startDynamicCreate */



/* main function preloaded: ensureDynamicLayer */



/* main function preloaded: dynamicDefaultPosition */



/* main function preloaded: addDynamicElement */


/* main function preloaded: updateDynamicElement */


/* main function preloaded: removeDynamicElement */


/* main function preloaded: editDynamicElement */



/* main function preloaded: openDynamicForm */


/* main function preloaded: closeDynamicFormModal */


/* main function preloaded: saveDynamicForm */



/* main function preloaded: openDynamicImageForm */


/* main function preloaded: closeDynamicImageModal */


/* main function preloaded: compressDynamicImage */


/* main function preloaded: saveDynamicImage */



/* main function preloaded: openDynamicTableForm */


/* main function preloaded: closeDynamicTableModal */


/* main function preloaded: buildDynamicTableEditor */



/* main function preloaded: saveDynamicTable */



/* main function preloaded: openDynamicIconPicker */


/* main function preloaded: closeDynamicIconModal */


/* main function preloaded: selectDynamicIcon */


/* main function preloaded: changeDynamicIconColor */



/* main function preloaded: renderDynamicTableHTML */



/* main function preloaded: dynamicNavigate */



/* main function preloaded: renderAtrakDynamicElements */



/* main function preloaded: selectDynamicItem */


/* main function preloaded: beginDynamicDrag */


/* main function preloaded: moveDynamicDrag */


/* main function preloaded: endDynamicDrag */


/* main function preloaded: beginDynamicResize */


/* main function preloaded: moveDynamicResize */


/* main function preloaded: endDynamicResize */


let atrakDynamicResizeRenderTimer = null;
window.addEventListener('resize', function(){
    clearTimeout(atrakDynamicResizeRenderTimer);
    atrakDynamicResizeRenderTimer = setTimeout(function(){
        renderAtrakDynamicElements();
    }, 120);
});

document.addEventListener('dblclick',function(e){
    if(!state.isAdmin)return;
    const cell=e.target.closest('.atrak-dynamic-table td');if(!cell)return;
    const wrapper=e.target.closest('.atrak-dynamic-item');const id=wrapper?.dataset.id;if(!id)return;
    const item=getAtrakDynamicElements().find(x=>x.id===id);if(!item)return;
    const index=[...wrapper.querySelectorAll('td')].indexOf(cell);if(index<0)return;
    const value=prompt('متن این سلول:',item.cells?.[index]?.text||'');
    if(value!==null){const cells=[...(item.cells||[])];cells[index]={...(cells[index]||{}),text:value};updateDynamicElement(id,{cells});}
});

document.addEventListener('click',function(e){
    if(!state.isAdmin)return;
    if(e.target.closest('.atrak-dynamic-item')||e.target.closest('#atrakDynamicElementMenu')||e.target.closest('#atrakDynamicFormModal')||e.target.closest('#atrakDynamicImageModal')||e.target.closest('#atrakDynamicTableModal')||e.target.closest('#atrakDynamicIconModal'))return;
    atrakDynamicSelectedId=null;document.querySelectorAll('.atrak-dynamic-item.admin-selected').forEach(x=>x.classList.remove('admin-selected'));
});

        window.addEventListener('DOMContentLoaded', async () => {
            // ابتدا نسخه محلی برای نمایش سریع سایت اجرا می‌شود.
            applyTheme(state.theme);
            renderCurrentView();
            loadSavedEdits();
            loadSavedImages();
            restoreIcons();
            initCarousel();
            generate100IconsList();
            renderAtrakDynamicElements();

            // سپس Cloud به عنوان منبع اصلی داده‌های مشترک بارگذاری می‌شود.
            await loadStateFromCloud();

            // تمام داده‌های دریافت‌شده از Cloud دوباره روی DOM اعمال می‌شوند.
            state.theme = localStorage.getItem('atrak_theme') || state.theme;
            applyTheme(state.theme);
            renderCurrentView();
            loadSavedImages();
            loadSavedEdits();
            restoreIcons();
            initCarousel();
            generate100IconsList();
            renderAtrakDynamicElements();

            if (typeof renderAtrakNews === 'function') {
                try { renderAtrakNews(); } catch (e) { console.warn('بازسازی اخبار انجام نشد:', e); }
            }

            // اتصال لحظه‌ای برای تمام کاربران سایت
            startAtrakRealtime();
        });

        window.addEventListener('beforeunload', () => {
            saveAllEdits(false, false);
        });

        
/* main function preloaded: toggleTheme */


        
/* main function preloaded: applyTheme */

/* =========================================================
   فهرست مطالب خودکار صفحات
========================================================= */


/* main function preloaded: generatePageTableOfContents */


   
/* main function preloaded: renderCurrentView */


/* main function preloaded: restoreIcons */



/* main function preloaded: saveIconState */






/* main function preloaded: navigateTo */



/* main function preloaded: navGoBack */



/* main function preloaded: navGoForward */


      
/* main function preloaded: rememberView */


        
/* main function preloaded: updateNavHistoryButtons */


      
/* main function preloaded: updateBreadcrumbs */


        /* =========================================================
   سیستم سوالات اختصاصی هر درس
========================================================= */


/*
   اطلاعات سوالات هر درس

   هر درس کلید مخصوص خودش را دارد.

   مثال:

   m1-p7-lesson4 = ریاضی هفتم
   m1-p8-lesson4 = ریاضی هشتم

   بنابراین اطلاعات این دو هیچ وقت با هم قاطی نمی‌شوند.
*/

;
/* js/main-flow-03-course-and-admin-init.js */
/* Original course data and registration of content/admin event handlers. */
const lessonQuestionsData = {

    /* =========================
       پایه هفتم
    ========================= */

    'm1-p7-lesson1': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson2': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson3': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson4': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson5': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson6': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson7': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson8': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },


    /* =========================
       پایه هشتم
    ========================= */

    'm1-p8-lesson1': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson2': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson3': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson4': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson5': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson6': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson7': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson8': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },


    /* =========================
       پایه نهم
    ========================= */

    'm1-p9-lesson1': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson2': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson3': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson4': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson5': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson6': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson7': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson8': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    }

};


/* =========================================================
   ساخت کارت‌های داخل هر درس
========================================================= */


/* main function preloaded: lessonCards */





/* main function preloaded: openLessonQuestions */



/* =========================================================
   نمایش سوالات یک دسته
========================================================= */


/* main function preloaded: showQuestionList */



/* main function preloaded: subjectCard */




/* main function preloaded: deleteIcon */




/* main function preloaded: showLessonContent */








/* =========================================================
   سیستم جدید سوالات:
   ابتدا انتخاب درس
   سپس نمایش محتوای همان درس
   ========================================================= */

/* =========================================================
   انتخاب درس‌های داخل بخش سوالات
   نسخه جدید
   ========================================================= */




/* =========================================================
   باز کردن یک درس داخلی
   ========================================================= */


/* main function preloaded: openQuestionChapter */



/* =========================================================
   باز کردن یک درس داخلی
   ========================================================= */





/* =========================================================
   جزوه‌های هر درس
   ========================================================= */


/* main function preloaded: openLessonNotes */





/* main function preloaded: openLessonVideos */



/* main function preloaded: openLessonVideosBack */



/* main function preloaded: openLessonVideoChapter */




/* main function preloaded: lessonContentPage */



        document.addEventListener('DOMContentLoaded', function () {
            // داده‌های قدیمی که هویت حساب را اعتبارسنجی نمی‌کردند، دیگر برای نمایش نام استفاده نمی‌شوند.
            try {
                localStorage.removeItem('atrak_student_login_v1');
                localStorage.removeItem('atrak_student_last_username_v1');
                sessionStorage.removeItem('atrak_student_login_v3');
            } catch (e) {}
            updateStudentLoginButton();
            if (typeof restoreStudentAuthSession === 'function') {
                window.__atrakStudentRestorePromise = restoreStudentAuthSession();
            }
        });

        
        window.addEventListener('DOMContentLoaded', function () {
            restoreSupabaseAdminSession();
        });

window.addEventListener('storage', function (event) {
            if (event.key === STUDENT_LOGIN_STORAGE_KEY || event.key === 'atrak-student-auth-v1') {
                updateStudentLoginButton();
                const input = document.getElementById('studentUsernameInput');
                if (input) input.value = '';
            }
        });

        
/* main function preloaded: promptAdminLogin */


       
/* main function preloaded: supabaseAdminSignIn */


        
/* main function preloaded: checkAdminCode */


        
/* main function preloaded: supabaseAdminSignOut */


        
/* main function preloaded: restoreSupabaseAdminSession */


      
/* main function preloaded: preserveDynamicPositionsDuringAdminToggle */



/* main function preloaded: restoreDynamicPositionsAfterAdminToggle */


      
/* main function preloaded: toggleAdmin */


        /* =========================================================
   فعال کردن ویرایش تمام متن‌های سایت در حالت مدیریت
   ========================================================= */


/* main function preloaded: enableAdminEditableFields */


        
/* main function preloaded: disableAdminEditableFields */


       
/* main function preloaded: applyColorToActiveElement */


        // ===============================
// تغییر اندازه متن در حالت مدیریت
// ===============================


/* main function preloaded: getActiveTextSize */




/* main function preloaded: updateFontSizeInput */




/* main function preloaded: setActiveTextSize */




/* main function preloaded: changeActiveTextSize */


      
/* main function preloaded: applyColorToSelectedIcon */



/* main function preloaded: applyIconColorToAll */


    
/* main function preloaded: getIconStorageKey */



/* main function preloaded: getLegacyIconStorageKey */


    
/* main function preloaded: saveAllEdits */





      
/* main function preloaded: loadSavedEdits */



/* main function preloaded: loadSavedImages */


        
/* main function preloaded: generate100IconsList */


/* main function preloaded: openIconPicker */




        
/* main function preloaded: selectIconForTarget */



/* main function preloaded: atrakIsVideoSrc */


// نمایش تصویر یا ویدیو در همان المانی که id دارد (در صورت نیاز img را به video تبدیل می‌کند)

/* main function preloaded: atrakApplyMedia */


// آپلود فایل در Supabase Storage و برگرداندن لینک عمومی

/* main function preloaded: atrakUploadMedia */


// کم‌حجم کردن عکس قبل از آپلود (گیف و ویدیو دست نمی‌خورند)

/* main function preloaded: atrakCompressImage */



/* main function preloaded: triggerImageUpload */


        /* =========================================================
           ورود دانش آموز و دسترسی دائمی به سامانه محتوا
           ذخیره محلی برای همان مرورگر/دستگاه
           ========================================================= */
        /*
           نام دانش‌آموز فقط روی همین مرورگر/دستگاه ذخیره می‌شود.
           هیچ‌کدام از این کلیدها وارد Supabase یا state مشترک سایت نمی‌شوند.
        */
      /* =========================================================
   ورود دانش آموز - نسخه ایزوله و امن
   هر مرورگر فقط نشست فعال خودش را نگه می دارد.
   نام بعد از خروج کاملاً پاک می شود.
   ========================================================= */

;
/* js/main-flow-04-student-lms-chat-init.js */
/* Original student, LMS, chat, carousel and final startup statements. */
const STUDENT_LOGIN_STORAGE_KEY = 'atrak_student_profile_v1';

/* ---------------------------------------------------------
   دریافت نشست فعال دانش آموز
   --------------------------------------------------------- */

/* main function preloaded: getStudentSession */



/* ---------------------------------------------------------
   آیا دانش آموز وارد شده است؟
   --------------------------------------------------------- */

/* main function preloaded: isStudentLoggedIn */



/* ---------------------------------------------------------
   به‌روزرسانی کادر ورود در هدر
   فقط نشست فعال اجازه نمایش نام را دارد.
   --------------------------------------------------------- */

/* main function preloaded: updateStudentLoginButton */



/* ---------------------------------------------------------
   باز کردن پنجره ورود
   --------------------------------------------------------- */

/* main function preloaded: promptStudentLogin */



/* ---------------------------------------------------------
   ورود دانش آموز
   --------------------------------------------------------- */

/* main function preloaded: loginStudent */



/* ---------------------------------------------------------
   پیام دسترسی سامانه محتوا
   --------------------------------------------------------- */

/* main function preloaded: showStudentLmsAccessNotice */



/* ---------------------------------------------------------
   خروج کامل دانش آموز
   --------------------------------------------------------- */

/* main function preloaded: logoutStudent */

        
/* main function preloaded: isStudentProtectedView */


        
/* main function preloaded: openLmsModal */


        


        
/* main function preloaded: openModal */


        
/* main function preloaded: closeModal */


        
/* main function preloaded: toggleChatModal */


      

    // تنظیمات بازوی بله مدرسه اترک
   // توجه: توکن ربات دیگر اینجا (سمت کاربر) قرار داده نمی‌شود.
   // ارسال پیام به بله از طریق Supabase Edge Function انجام می‌شود تا توکن لو نرود.
const BALE_EDGE_FUNCTION_URL = "https://ynbtegberxjesxvjevoi.supabase.co/functions/v1/super-handler";
if (!localStorage.getItem('chat_session_id')) {
    localStorage.setItem('chat_session_id', 'user_' + Math.floor(1000 + Math.random() * 9000));
}
const currentSessionId = localStorage.getItem('chat_session_id');

// یک کلاینت واقعی Supabase مخصوص چت (فقط یک‌بار ساخته می‌شود)
let atrakChatSupabaseClient = null;

/* main function preloaded: getAtrakChatClient */



/* main function preloaded: handleChatEnter */



/* main function preloaded: sendChatMessage */



/* main function preloaded: appendChatMessage */

// بررسی دوره‌ای پاسخ‌هایی که از بله (توسط ادمین) ارسال شده‌اند
let atrakLastSeenReplyId = 0;

/* main function preloaded: pollForBaleReplies */


setInterval(pollForBaleReplies, 4000);

        
/* main function preloaded: toggleFaq */


        
/* main function preloaded: initCarousel */


        
/* main function preloaded: moveCarousel */


        
/* main function preloaded: setSlide */


        
/* main function preloaded: updateCarouselPosition */

        (function(){
    function updateAtrakMobileHeaderOffsets(){
        if(!window.matchMedia('(max-width:700px)').matches) return;
        const main = document.querySelector('.top-navbar');
        const second = document.getElementById('atrakSecondNavbar');
        if(main){
            document.documentElement.style.setProperty(
                '--atrak-mobile-main-header-h',
                Math.ceil(main.getBoundingClientRect().height) + 'px'
            );
        }
        if(second){
            document.documentElement.style.setProperty(
                '--atrak-mobile-second-header-h',
                Math.ceil(second.getBoundingClientRect().height) + 'px'
            );
        }
    }
    window.addEventListener('load', updateAtrakMobileHeaderOffsets);
    window.addEventListener('resize', updateAtrakMobileHeaderOffsets);
    setTimeout(updateAtrakMobileHeaderOffsets, 150);
    setTimeout(updateAtrakMobileHeaderOffsets, 600);
})();
document.addEventListener("DOMContentLoaded", () => {

    const elements = document.querySelectorAll(".slide-up-stagger");

    elements.forEach((element, index) => {
        element.style.setProperty(
            "--stagger-delay",
            `${index * 100}ms`
        );
    });

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("show");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.12
        }
    );

    elements.forEach((element) => {
        observer.observe(element);
    });

});

;
/* js/questions-functions-01-question-bank-admin-core.js */
/*
 * Automatically split from js/questions.js.
 * Top-level function declarations are preloaded to preserve classic-script hoisting.
 * Keep these files in the order defined by index.html.
 */

function getAllQuestionsData() {
    try {
        const data = window.__atrakQuestionsCloudCache || {};
        return data && typeof data === 'object'
            ? data
            : {};
    } catch (error) {
        console.error('خطا در خواندن سوالات:', error);
        return {};
    }
}

function saveAllQuestionsData(data) {
    try {
        window.__atrakQuestionsCloudCache = data || {};
        return true;
    } catch (error) {
        console.error('خطا در ذخیره موقت سوالات:', error);
        return false;
    }
}

function getLessonQuestions(lessonId) {

    const allData =
        getAllQuestionsData();

    if (!allData[lessonId]) {

        allData[lessonId] = {

            textbook: [],

            'first-term': [],

            'second-term': []

        };

    }

    if (!Array.isArray(allData[lessonId].textbook)) {
        allData[lessonId].textbook = [];
    }

    if (!Array.isArray(allData[lessonId]['first-term'])) {
        allData[lessonId]['first-term'] = [];
    }

    if (!Array.isArray(allData[lessonId]['second-term'])) {
        allData[lessonId]['second-term'] = [];
    }

    return allData[lessonId];
}

async function saveLessonQuestions(
    lessonId,
    lessonQuestions
) {
    const allData = getAllQuestionsData();

    allData[String(lessonId)] = lessonQuestions;
    saveAllQuestionsData(allData);

    // منبع اصلی ذخیره، Cloud است؛ localStorage استفاده نمی‌شود.
    if (typeof saveQuestionsLessonToCloud === 'function') {
        await saveQuestionsLessonToCloud(
            lessonId,
            lessonQuestions
        );
    } else {
        throw new Error('تابع ذخیره Cloud سوالات بارگذاری نشده است.');
    }

    return true;
}

function getQuestionCategoryTitle(category) {

    if (category === 'textbook') {
        return 'سوالات متن کتاب';
    }

    if (category === 'first-term') {
        return 'نوبت اول';
    }

    if (category === 'second-term') {
        return 'نوبت دوم';
    }

    return 'سوالات';
}

function escapeQuestionHTML(value) {

    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function openQuestionAdminPanel() {

    /* =====================================================
       بررسی حالت مدیریت
    ===================================================== */

    if (
        typeof state !== 'undefined' &&
        !state.isAdmin
    ) {

        alert(
            'ابتدا وارد حالت مدیریت شوید.'
        );

        return;

    }


    /* =====================================================
       دریافت درس فعلی
    ===================================================== */

    let lessonId =
        window.currentLessonId || '';


    let lessonName =
        window.currentLessonName || '';


    /* =====================================================
       اگر متغیرهای window خالی بودند،
       از state.currentView کمک می‌گیریم
    ===================================================== */

    if (
        !lessonId &&
        typeof state !== 'undefined' &&
        state.currentView
    ) {

        lessonId =
            state.currentView;

    }


    /* =====================================================
       تلاش برای پیدا کردن نام درس از صفحه
    ===================================================== */

    if (!lessonName) {

        const titleElement =
            document.querySelector(
                '[data-editable$="-title"]'
            );


        if (
            titleElement &&
            titleElement.textContent.trim()
        ) {

            lessonName =
                titleElement.textContent.trim();

        }

    }


    /* =====================================================
       اگر هنوز نام درس پیدا نشده
    ===================================================== */

    if (!lessonName) {

        lessonName =
            'درس فعلی';

    }


    /* =====================================================
       بررسی نهایی
    ===================================================== */

    if (!lessonId) {

        alert(
            'شناسه درس فعلی پیدا نشد. ابتدا وارد یک درس شوید.'
        );

        return;

    }


    /* =====================================================
       باز کردن پنل مدیریت
    ===================================================== */

    showQuestionAdminPanel(
        lessonId,
        lessonName
    );

}

async function showQuestionAdminPanel(
    lessonId,
    lessonName
) {

    let modal =
        document.getElementById(
            'questionAdminModal'
        );


    if (!modal) {

        modal =
            document.createElement('div');

        modal.id =
            'questionAdminModal';

        modal.className =
            'modal-overlay';

        document.body.appendChild(
            modal
        );
    }


    // نسخه جدید و قدیمی ذخیره‌سازی را هر دو بخوان؛ سپس cache مشترک مدیر را تازه کن.
    try {
        let cloudQuestions = null;
        if (typeof window.atrakLoadQuestionRecord === 'function') {
            cloudQuestions = await window.atrakLoadQuestionRecord(lessonId);
        } else if (typeof loadQuestionsLessonFromCloud === 'function') {
            cloudQuestions = await loadQuestionsLessonFromCloud(lessonId);
        }

        if (cloudQuestions && typeof cloudQuestions === 'object') {
            window.__atrakQuestionsCloudCache = window.__atrakQuestionsCloudCache || {};
            window.__atrakQuestionsCloudCache[String(lessonId)] = cloudQuestions;
        }
    } catch (error) {
        console.error('دریافت سوالات این درس از Cloud ناموفق بود:', error);
        alert('دریافت سوالات از سرور انجام نشد. اتصال اینترنت و Supabase را بررسی کنید.\n\n' + error.message);
        return;
    }

    const questions =
        getLessonQuestions(
            lessonId
        );


    modal.innerHTML = `

        <div class="modal-box"
             style="
                width:min(850px,95vw);
                max-height:90vh;
                overflow-y:auto;
                text-align:right;
             ">

            <div style="
                display:flex;
                justify-content:space-between;
                align-items:center;
                gap:10px;
                margin-bottom:20px;
                flex-wrap:wrap;
            ">

                <div>

                    <h3 style="
                        font-size:20px;
                        color:var(--primary-purple);
                        margin-bottom:6px;
                    ">
                        📝 مدیریت سوالات
                    </h3>

                    <div style="
                        font-size:13px;
                        color:var(--text-muted);
                    ">
                        درس: ${escapeQuestionHTML(lessonName)}
                    </div>

                    <div style="
                        font-size:11px;
                        color:var(--text-muted);
                        margin-top:4px;
                    ">
                        شناسه درس: ${escapeQuestionHTML(lessonId)}
                    </div>

                </div>

                <button
                    class="btn-primary"
                    style="
                        background:#6b7280;
                        padding:8px 16px;
                    "
                    onclick="closeQuestionAdminPanel()" type="button">
                    بستن
                </button>

            </div>


            <!-- =====================================
                 انتخاب بخش
            ====================================== -->

            <div style="
                display:grid;
                grid-template-columns:
                repeat(3,1fr);
                gap:10px;
                margin-bottom:20px;
            ">

                <button
                    id="qaTabTextbook"
                    class="btn-primary"
                    onclick="
                        renderQuestionAdminCategory(
                            '${escapeQuestionHTML(lessonId)}',
                            '${escapeQuestionHTML(lessonName)}',
                            'textbook'
                        )
                    " type="button">
                    📖 سوالات متن کتاب
                </button>


                <button
                    id="qaTabFirst"
                    class="btn-primary"
                    style="background:#2563eb;"
                    onclick="
                        renderQuestionAdminCategory(
                            '${escapeQuestionHTML(lessonId)}',
                            '${escapeQuestionHTML(lessonName)}',
                            'first-term'
                        )
                    " type="button">
                    📅 نوبت اول
                </button>


                <button
                    id="qaTabSecond"
                    class="btn-primary"
                    style="background:#059669;"
                    onclick="
                        renderQuestionAdminCategory(
                            '${escapeQuestionHTML(lessonId)}',
                            '${escapeQuestionHTML(lessonName)}',
                            'second-term'
                        )
                    " type="button">
                    📅 نوبت دوم
                </button>

            </div>


            <div id="questionAdminContent"></div>

        </div>

    `;


    modal.style.display =
        'flex';


    renderQuestionAdminCategory(
        lessonId,
        lessonName,
        'textbook'
    );
}

function closeQuestionAdminPanel() {

    const modal =
        document.getElementById(
            'questionAdminModal'
        );

    if (modal) {

        modal.style.display =
            'none';
    }
}

function renderQuestionAdminCategory(
    lessonId,
    lessonName,
    category
) {

    const container =
        document.getElementById(
            'questionAdminContent'
        );


    if (!container) {
        return;
    }


    /* =====================================================
       یکسان‌سازی نام دسته سوال
    ===================================================== */

    let safeCategory =
        String(category || '').trim();


    if (
        safeCategory === 'firstTerm' ||
        safeCategory === 'first-term' ||
        safeCategory === 'first_term'
    ) {

        safeCategory = 'first-term';

    }


    else if (
        safeCategory === 'secondTerm' ||
        safeCategory === 'second-term' ||
        safeCategory === 'second_term'
    ) {

        safeCategory = 'second-term';

    }


    else {

        safeCategory = 'textbook';

    }


    /* =====================================================
       دریافت سوالات درس
    ===================================================== */

    const lessonQuestions =
        getLessonQuestions(
            lessonId
        ) || {};


    /* =====================================================
       پیدا کردن آرایه صحیح سوالات
    ===================================================== */

    let list = [];


    if (safeCategory === 'textbook') {

        if (
            Array.isArray(
                lessonQuestions.textbook
            )
        ) {

            list =
                lessonQuestions.textbook;

        }

    }


    else if (safeCategory === 'first-term') {

        /*
           ابتدا ساختار جدید
        */

        if (
            Array.isArray(
                lessonQuestions['first-term']
            )
        ) {

            list =
                lessonQuestions['first-term'];

        }

        /*
           سپس ساختار قدیمی
        */

        else if (
            Array.isArray(
                lessonQuestions.firstTerm
            )
        ) {

            list =
                lessonQuestions.firstTerm;

        }

    }


    else if (safeCategory === 'second-term') {

        /*
           ابتدا ساختار جدید
        */

        if (
            Array.isArray(
                lessonQuestions['second-term']
            )
        ) {

            list =
                lessonQuestions['second-term'];

        }

        /*
           سپس ساختار قدیمی
        */

        else if (
            Array.isArray(
                lessonQuestions.secondTerm
            )
        ) {

            list =
                lessonQuestions.secondTerm;

        }

    }


    /* =====================================================
       عنوان بخش
    ===================================================== */

    let title = 'سوالات';


    if (safeCategory === 'textbook') {

        title =
            'سوالات متن کتاب';

    }

    else if (safeCategory === 'first-term') {

        title =
            'سوالات نوبت اول';

    }

    else if (safeCategory === 'second-term') {

        title =
            'سوالات نوبت دوم';

    }


    /* =====================================================
       ساخت صفحه مدیریت
    ===================================================== */

    container.innerHTML = `

        <div
            style="
                background:rgba(236,72,153,.07);
                border:1px solid var(--card-border);
                border-radius:16px;
                padding:18px;
            "
        >

            <!-- =========================================
                 سربرگ
            ========================================== -->

            <div
                style="
                    display:flex;
                    justify-content:space-between;
                    align-items:center;
                    gap:10px;
                    margin-bottom:18px;
                    flex-wrap:wrap;
                "
            >

                <div>

                    <h4
                        style="
                            font-size:18px;
                            color:var(--text-color);
                            margin:0;
                        "
                    >
                        ${title}
                    </h4>


                    <div
                        style="
                            font-size:12px;
                            color:var(--text-muted);
                            margin-top:5px;
                        "
                    >
                        تعداد سوالات:
                        ${list.length}
                    </div>

                </div>


                <!-- =====================================
                     افزودن سوال
                ====================================== -->

                <button
                    class="btn-primary"
                    type="button"
                    style="
                        background:#059669;
                        padding:9px 18px;
                    "
                    onclick="
                        openQuestionEditor(
                            '${escapeQuestionHTML(lessonId)}',
                            '${escapeQuestionHTML(lessonName)}',
                            '${safeCategory}',
                            null
                        )
                    "
                >

                    ➕ افزودن سوال

                </button>

            </div>


            <!-- =========================================
                 لیست سوالات
            ========================================== -->

            <div id="questionAdminList">

                ${
                    list.length === 0

                    ?

                    `
                    <div
                        style="
                            text-align:center;
                            padding:35px 15px;
                            color:var(--text-muted);
                            background:rgba(255,255,255,.15);
                            border-radius:14px;
                        "
                    >

                        <div
                            style="
                                font-size:38px;
                                margin-bottom:10px;
                            "
                        >
                            📝
                        </div>


                        هنوز سوالی در این بخش ثبت نشده است.


                        <br>


                        <span
                            style="
                                font-size:12px;
                                margin-top:8px;
                                display:inline-block;
                            "
                        >
                            برای افزودن سوال روی
                            «افزودن سوال» بزنید.
                        </span>

                    </div>
                    `

                    :

                    list.map(
                        (item, index) => {

                            const questionText =
                                typeof item === 'string'
                                    ? item
                                    : (
                                        item.question ||
                                        item.text ||
                                        ''
                                    );


                            const answerText =
                                typeof item === 'string'
                                    ? ''
                                    : (
                                        item.answer ||
                                        ''
                                    );


                            const questionId =
                                typeof item === 'object' &&
                                item.id
                                    ? item.id
                                    : index;


                            return `

                                <div
                                    style="
                                        background:var(--card-bg);
                                        border:1px solid var(--card-border);
                                        border-radius:14px;
                                        padding:15px;
                                        margin-bottom:12px;
                                    "
                                >

                                    <div
                                        style="
                                            display:flex;
                                            justify-content:space-between;
                                            gap:10px;
                                            align-items:flex-start;
                                        "
                                    >

                                        <!-- شماره -->

                                        <div
                                            style="
                                                font-weight:800;
                                                color:var(--accent-pink);
                                                min-width:30px;
                                            "
                                        >
                                            ${index + 1}.
                                        </div>


                                        <!-- متن سوال -->

                                        <div
                                            style="
                                                flex:1;
                                                min-width:0;
                                            "
                                        >

                                            <div
                                                style="
                                                    font-weight:700;
                                                    line-height:1.9;
                                                    color:var(--text-color);
                                                    white-space:pre-wrap;
                                                "
                                            >
                                                ${escapeQuestionHTML(
                                                    questionText
                                                )}
                                            </div>


                                            ${
                                                answerText
                                                    ?

                                                    `
                                                    <div
                                                        style="
                                                            margin-top:8px;
                                                            padding:10px;
                                                            background:rgba(16,185,129,.08);
                                                            border-radius:10px;
                                                            font-size:13px;
                                                            line-height:1.9;
                                                            color:var(--text-muted);
                                                            white-space:pre-wrap;
                                                        "
                                                    >

                                                        <strong>
                                                            پاسخ:
                                                        </strong>

                                                        ${escapeQuestionHTML(
                                                            answerText
                                                        )}

                                                    </div>
                                                    `

                                                    :

                                                    ''
                                            }

                                        </div>


                                        <!-- دکمه‌ها -->

                                        <div
                                            style="
                                                display:flex;
                                                gap:6px;
                                                flex-wrap:wrap;
                                            "
                                        >

                                            <!-- ویرایش -->

                                            <button
                                                type="button"
                                                style="
                                                    border:none;
                                                    border-radius:8px;
                                                    padding:7px 10px;
                                                    cursor:pointer;
                                                    background:#2563eb;
                                                    color:white;
                                                "
                                                onclick="
                                                    openQuestionEditor(
                                                        '${escapeQuestionHTML(lessonId)}',
                                                        '${escapeQuestionHTML(lessonName)}',
                                                        '${safeCategory}',
                                                        '${escapeQuestionHTML(String(questionId))}'
                                                    )
                                                "
                                            >
                                                ✏️
                                            </button>


                                            <!-- حذف -->

                                            <button
                                                type="button"
                                                style="
                                                    border:none;
                                                    border-radius:8px;
                                                    padding:7px 10px;
                                                    cursor:pointer;
                                                    background:#dc2626;
                                                    color:white;
                                                "
                                                onclick="
                                                    deleteQuestion(
                                                        '${escapeQuestionHTML(lessonId)}',
                                                        '${safeCategory}',
                                                        '${escapeQuestionHTML(String(questionId))}',
                                                        '${escapeQuestionHTML(lessonName)}'
                                                    )
                                                "
                                            >
                                                🗑️
                                            </button>

                                        </div>

                                    </div>

                                </div>

                            `;

                        }
                    ).join('')
                }

            </div>

        </div>

    `;
}

function openQuestionEditor(
    lessonId,
    lessonName,
    category,
    questionId
) {

    const lessonQuestions =
        getLessonQuestions(
            lessonId
        );


    const list =
        lessonQuestions[category] || [];


    let existing = null;


    if (questionId) {

        existing =
            list.find(
                item =>
                    item.id === questionId
            );
    }


    let modal =
        document.getElementById(
            'questionEditorModal'
        );


    if (!modal) {

        modal =
            document.createElement('div');

        modal.id =
            'questionEditorModal';

        modal.className =
            'modal-overlay';

        document.body.appendChild(
            modal
        );
    }


    const title =
        existing
            ? 'ویرایش سوال'
            : 'افزودن سوال جدید';


    modal.innerHTML = `

        <div class="modal-box"
             style="
                width:min(650px,95vw);
                text-align:right;
             ">

            <h3 style="
                font-size:19px;
                color:var(--primary-purple);
                margin-bottom:6px;
            ">
                ${title}
            </h3>


            <p style="
                font-size:13px;
                color:var(--text-muted);
                margin-bottom:18px;
            ">
                ${escapeQuestionHTML(lessonName)}
                —
                ${getQuestionCategoryTitle(category)}
            </p>


            <label style="
                display:block;
                font-weight:700;
                margin-bottom:8px;
            ">
                متن سوال
            </label>


            <textarea
                id="questionEditorText"
                placeholder="متن سوال را وارد کنید..."
                style="
                    width:100%;
                    min-height:130px;
                    resize:vertical;
                    padding:13px;
                    border:2px solid var(--card-border);
                    border-radius:12px;
                    background:rgba(255,255,255,.6);
                    color:var(--text-color);
                    font-family:inherit;
                    font-size:14px;
                    line-height:2;
                    outline:none;
                "
            >${existing ? escapeQuestionHTML(existing.question) : ''}</textarea>


            <label style="
                display:block;
                font-weight:700;
                margin-top:18px;
                margin-bottom:8px;
            ">
                پاسخ سوال
                <span style="
                    font-size:11px;
                    color:var(--text-muted);
                    font-weight:400;
                ">
                    (اختیاری)
                </span>
            </label>


            <textarea
                id="questionEditorAnswer"
                placeholder="پاسخ سوال را وارد کنید..."
                style="
                    width:100%;
                    min-height:110px;
                    resize:vertical;
                    padding:13px;
                    border:2px solid var(--card-border);
                    border-radius:12px;
                    background:rgba(255,255,255,.6);
                    color:var(--text-color);
                    font-family:inherit;
                    font-size:14px;
                    line-height:2;
                    outline:none;
                "
            >${existing ? escapeQuestionHTML(existing.answer || '') : ''}</textarea>


            <div style="
                display:flex;
                justify-content:center;
                gap:10px;
                margin-top:20px;
                flex-wrap:wrap;
            ">

                <button
                    class="btn-primary"
                    onclick="
                        saveQuestionFromEditor(
                            '${escapeQuestionHTML(lessonId)}',
                            '${escapeQuestionHTML(lessonName)}',
                            '${category}',
                            '${questionId || ''}'
                        )
                    " type="button">
                    💾 ذخیره سوال
                </button>


                <button
                    class="btn-primary"
                    style="background:#6b7280;"
                    onclick="
                        closeQuestionEditor()
                    " type="button">
                    انصراف
                </button>

            </div>

        </div>

    `;


    modal.style.display =
        'flex';


    setTimeout(
        () => {

            const textarea =
                document.getElementById(
                    'questionEditorText'
                );

            if (textarea) {
                textarea.focus();
            }

        },
        50
    );
}

async function saveQuestionFromEditor(
    lessonId,
    lessonName,
    category,
    questionId
) {

    /* =====================================================
       بررسی ورودی سوال
    ===================================================== */

    const questionInput =
        document.getElementById(
            'questionEditorText'
        );


    const answerInput =
        document.getElementById(
            'questionEditorAnswer'
        );


    if (!questionInput) {

        alert(
            'خطا: کادر متن سوال پیدا نشد.'
        );

        return;

    }


    const question =
        questionInput.value.trim();


    const answer =
        answerInput
            ? answerInput.value.trim()
            : '';


    if (!question) {

        alert(
            'لطفاً متن سوال را وارد کنید.'
        );

        questionInput.focus();

        return;

    }


    /* =====================================================
       یکسان‌سازی دسته سوال
    ===================================================== */

    let safeCategory =
        String(category || '').trim();


    if (
        safeCategory === 'firstTerm' ||
        safeCategory === 'first-term' ||
        safeCategory === 'first_term'
    ) {

        safeCategory =
            'first-term';

    }


    else if (
        safeCategory === 'secondTerm' ||
        safeCategory === 'second-term' ||
        safeCategory === 'second_term'
    ) {

        safeCategory =
            'second-term';

    }


    else {

        safeCategory =
            'textbook';

    }


    /* =====================================================
       دریافت اطلاعات فعلی درس
    ===================================================== */

    const lessonQuestions =
        getLessonQuestions(
            lessonId
        );


    if (
        !lessonQuestions ||
        typeof lessonQuestions !== 'object'
    ) {

        alert(
            'اطلاعات سوالات این درس پیدا نشد.'
        );

        return;

    }


    /* =====================================================
       اطمینان از وجود هر سه دسته
    ===================================================== */

    if (
        !Array.isArray(
            lessonQuestions.textbook
        )
    ) {

        lessonQuestions.textbook = [];

    }


    if (
        !Array.isArray(
            lessonQuestions['first-term']
        )
    ) {

        lessonQuestions['first-term'] = [];

    }


    if (
        !Array.isArray(
            lessonQuestions['second-term']
        )
    ) {

        lessonQuestions['second-term'] = [];

    }


    /* =====================================================
       انتخاب لیست صحیح
    ===================================================== */

    const list =
        lessonQuestions[
            safeCategory
        ];


    /* =====================================================
       ویرایش سوال موجود
    ===================================================== */

    if (questionId) {

        const index =
            list.findIndex(
                item =>
                    String(item.id) ===
                    String(questionId)
            );


        if (index !== -1) {

            const oldQuestion =
                list[index];


            list[index] = {

                ...oldQuestion,

                question:
                    question,

                answer:
                    answer

            };

        }


        else {

            /*
               اگر شناسه پیدا نشد،
               سوال را به عنوان سوال جدید اضافه می‌کنیم.
            */

            list.push({

                id:
                    'q_' +
                    Date.now() +
                    '_' +
                    Math.random()
                        .toString(36)
                        .slice(2, 8),

                question:
                    question,

                answer:
                    answer,

                createdAt:
                    new Date().toISOString()

            });

        }

    }


    /* =====================================================
       افزودن سوال جدید
    ===================================================== */

    else {

        list.push({

            id:
                'q_' +
                Date.now() +
                '_' +
                Math.random()
                    .toString(36)
                    .slice(2, 8),

            question:
                question,

            answer:
                answer,

            createdAt:
                new Date().toISOString()

        });

    }


    /* =====================================================
       ذخیره دائمی
    ===================================================== */

    let saved = false;

    try {
        saved = await saveLessonQuestions(
            lessonId,
            lessonQuestions
        );
    } catch (error) {
        console.error('ذخیره سوال ناموفق بود:', error);
        alert(
            'ذخیره سوال در سرور انجام نشد.\n\n' +
            (error && error.message ? error.message : error)
        );
        return;
    }

    if (!saved) {
        alert('ذخیره سوال انجام نشد.');
        return;
    }


    /* =====================================================
       بستن پنجره
    ===================================================== */

    closeQuestionEditor();


    /* =====================================================
       نمایش مجدد همان دسته
    ===================================================== */

    renderQuestionAdminCategory(
        lessonId,
        lessonName,
        safeCategory
    );


    /* =====================================================
       پیام موفقیت
    ===================================================== */

    alert(

        questionId

            ? 'سوال با موفقیت ویرایش شد.'

            : 'سوال با موفقیت اضافه شد.'

    );

}

async function deleteQuestion(
    lessonId,
    category,
    questionId,
    lessonName
) {

    const confirmed =
        confirm(
            'آیا مطمئن هستید که می‌خواهید این سوال حذف شود؟'
        );


    if (!confirmed) {
        return;
    }


    const lessonQuestions =
        getLessonQuestions(
            lessonId
        );


    const list =
        lessonQuestions[category] || [];


    lessonQuestions[category] =
        list.filter(
            item =>
                item.id !== questionId
        );


    try {
        const saved = await saveLessonQuestions(
            lessonId,
            lessonQuestions
        );

        if (saved) {
                renderQuestionAdminCategory(
                lessonId,
                lessonName,
                category
            );
        }
    } catch (error) {
        console.error('حذف سوال ناموفق بود:', error);
        alert('حذف سوال در سرور انجام نشد.\n\n' + (error && error.message ? error.message : error));
    }
}

function closeQuestionEditor() {

    const modal =
        document.getElementById(
            'questionEditorModal'
        );


    if (modal) {

        modal.style.display =
            'none';
    }
}

;
/* js/questions-functions-02-category-and-chapter-functions.js */
/*
 * Automatically split from js/questions.js.
 * Top-level function declarations are preloaded to preserve classic-script hoisting.
 * Keep these files in the order defined by index.html.
 */

function getQuestionChapterSettings() {
    try {
        return JSON.parse(
            localStorage.getItem('atrak_question_chapter_settings') || '{}'
        );
    } catch (e) {
        return {};
    }
}

function saveQuestionChapterSettings(settings) {
    localStorage.setItem(
        'atrak_question_chapter_settings',
        JSON.stringify(settings)
    );
}

function getQuestionChapterText(
    lessonId,
    category,
    chapterId,
    defaultTitle
) {
    const settings = getQuestionChapterSettings();

    const key = `${lessonId}__${category}__${chapterId}`;

    return {
        title:
            settings[key]?.title ||
            defaultTitle,

        description:
            settings[key]?.description ||
            'برای مشاهده سوالات وارد شوید'
    };
}

function editQuestionChapterText(
    lessonId,
    lessonName,
    category,
    chapterId,
    defaultTitle
) {
    if (!state.isAdmin) {
        return;
    }

    const current = getQuestionChapterText(
        lessonId,
        category,
        chapterId,
        defaultTitle
    );

    const newTitle = prompt(
        'عنوان این بخش را وارد کنید:',
        current.title
    );

    if (newTitle === null) {
        return;
    }

    const newDescription = prompt(
        'توضیح زیر عنوان را وارد کنید:',
        current.description
    );

    if (newDescription === null) {
        return;
    }

    const settings = getQuestionChapterSettings();

    const key = `${lessonId}__${category}__${chapterId}`;

    settings[key] = {
        title:
            newTitle.trim() ||
            defaultTitle,

        description:
            newDescription.trim() ||
            'برای مشاهده سوالات وارد شوید'
    };

    saveQuestionChapterSettings(settings);

    openQuestionCategory(
        lessonId,
        lessonName,
        category
    );
}

function openQuestionCategory(
    lessonId,
    lessonName,
    category
) {

    const container =
        document.getElementById(
            'mainAppContent'
        );

    if (!container) {
        return;
    }


    /* =====================================================
       یکسان‌سازی دسته سوالات
    ===================================================== */

    let safeCategory =
        String(category || '').trim();


    if (
        safeCategory === 'firstTerm' ||
        safeCategory === 'first_term' ||
        safeCategory === 'first-term'
    ) {

        safeCategory = 'first-term';

    }

    else if (
        safeCategory === 'secondTerm' ||
        safeCategory === 'second_term' ||
        safeCategory === 'second-term'
    ) {

        safeCategory = 'second-term';

    }

    else {

        safeCategory = 'textbook';

    }


    /* =====================================================
       عنوان دسته
    ===================================================== */

    let categoryTitle =
        'سوالات متن کتاب';


    if (
        safeCategory === 'first-term'
    ) {

        categoryTitle =
            'سوالات نوبت اول';

    }

    else if (
        safeCategory === 'second-term'
    ) {

        categoryTitle =
            'سوالات نوبت دوم';

    }


    /* =====================================================
       ذخیره وضعیت
    ===================================================== */

    state.currentView =
        'question-chapters';

    window.currentLessonId =
        lessonId;

    window.currentLessonName =
        lessonName;

    window.currentQuestionCategory =
        safeCategory;


    /* =====================================================
       تشخیص پایه و کتاب
    ===================================================== */

    const lessonKey =
        String(lessonId || '').trim();


    let grade = '';
    let subject = '';


    if (lessonKey.includes('m1-p7-')) {
    grade = 'هفتم';

} else if (lessonKey.includes('m1-p8-')) {
    grade = 'هشتم';

} else if (lessonKey.includes('m1-p9-')) {
    grade = 'نهم';

} else if (lessonKey.includes('m2-p10-')) {
    grade = 'دهم';

} else if (lessonKey.includes('m2-p11-')) {
    grade = 'یازدهم';

} else if (lessonKey.includes('m2-p12-')) {
    grade = 'دوازدهم';
}



    /* -----------------------------------------------------
       تشخیص شماره کتاب
    ----------------------------------------------------- */

    const subjectMatch =
        lessonKey.match(
            /lesson(\d+)/
        );


    if (
        subjectMatch
    ) {

        const subjectNumber =
            Number(
                subjectMatch[1]
            );


        const subjects = {

            1: 'قرآن',

            2: 'پیام‌های آسمانی',

            3: 'فارسی',

            4: 'ریاضی',

            5: 'علوم',

            6: 'مطالعات اجتماعی',

            7: 'عربی',

            8: 'انگلیسی'

        };


        subject =
            subjects[
                subjectNumber
            ] || lessonName;

    }

    else {

        subject =
            lessonName;

    }


    /* =====================================================
       تعداد درس‌های هر کتاب بر اساس پایه
    ===================================================== */

    const lessonCounts = window.lessonCounts = {

    /* =====================================================
       متوسطه اول
    ===================================================== */

    /* ---------- پایه هفتم ---------- */
    'm1-p7-lesson1': 12, // قرآن
    'm1-p7-lesson2': 15, // پیام‌های آسمانی
    'm1-p7-lesson3': 17, // فارسی
    'm1-p7-lesson4': 9,  // ریاضی
    'm1-p7-lesson5': 15, // علوم
    'm1-p7-lesson6': 24, // مطالعات اجتماعی
    'm1-p7-lesson7': 20, // عربی
    'm1-p7-lesson8': 8,  // انگلیسی

    /* ---------- پایه هشتم ---------- */
    'm1-p8-lesson1': 12, // قرآن
    'm1-p8-lesson2': 15, // پیام‌های آسمانی
    'm1-p8-lesson3': 17, // فارسی
    'm1-p8-lesson4': 9,  // ریاضی
    'm1-p8-lesson5': 15, // علوم
    'm1-p8-lesson6': 24, // مطالعات اجتماعی
    'm1-p8-lesson7': 10, // عربی
    'm1-p8-lesson8': 7,  // انگلیسی

    /* ---------- پایه نهم ---------- */
    'm1-p9-lesson1': 11, // قرآن
    'm1-p9-lesson2': 12, // پیام‌های آسمانی
    'm1-p9-lesson3': 17, // فارسی
    'm1-p9-lesson4': 8,  // ریاضی
    'm1-p9-lesson5': 15, // علوم
    'm1-p9-lesson6': 24, // مطالعات اجتماعی
    'm1-p9-lesson7': 10, // عربی
    'm1-p9-lesson8': 6,  // انگلیسی


    /* =====================================================
       متوسطه دوم - رشته ریاضی
    ===================================================== */

    /* ---------- دهم ریاضی ---------- */
    'm2-p10-riazi-riazi': 7,
    'm2-p10-riazi-fizik': 5,
    'm2-p10-riazi-shimi': 3,
    'm2-p10-riazi-hendese': 4,
    'm2-p10-riazi-azmayesh': 12,
    'm2-p10-riazi-farsi': 20,
    'm2-p10-riazi-din': 12,
    'm2-p10-riazi-english': 4,
    'm2-p10-riazi-arabi': 8,
    'm2-p10-riazi-joghrafia': 10,

    /* ---------- یازدهم ریاضی ---------- */
    'm2-p11-riazi-hesaban': 5,
    'm2-p11-riazi-hendese': 3,
    'm2-p11-riazi-amar': 4,
    'm2-p11-riazi-fizik': 4,
    'm2-p11-riazi-shimi': 3,
    'm2-p11-riazi-azmayesh': 3,
    'm2-p11-riazi-zamin': 7,
    'm2-p11-riazi-din': 12,
    'm2-p11-riazi-arabi': 7,
    'm2-p11-riazi-farsi': 20,
    'm2-p11-riazi-tarikh': 26,
    'm2-p11-riazi-english': 3,
    'm2-p11-riazi-mohit': 7,

    /* ---------- دوازدهم ریاضی ---------- */
    'm2-p12-riazi-hesaban': 5,
    'm2-p12-riazi-hendese': 3,
    'm2-p12-riazi-gosaste': 3,
    'm2-p12-riazi-shimi': 4,
    'm2-p12-riazi-fizik': 6,
    'm2-p12-riazi-din': 12,
    'm2-p12-riazi-english': 3,
    'm2-p12-riazi-arabi': 4,
    'm2-p12-riazi-farsi': 20,
    'm2-p12-riazi-hoviat': 10,
    'm2-p12-riazi-salamat': 14,


    /* =====================================================
       متوسطه دوم - رشته تجربی
    ===================================================== */

    /* ---------- دهم تجربی ---------- */
    'm2-p10-tajrobi-riazi': 7,
    'm2-p10-tajrobi-fizik': 4,
    'm2-p10-tajrobi-shimi': 3,
    'm2-p10-tajrobi-zist': 7,
    'm2-p10-tajrobi-azmayesh': 12,
    'm2-p10-tajrobi-farsi': 20,
    'm2-p10-tajrobi-din': 12,
    'm2-p10-tajrobi-english': 4,
    'm2-p10-tajrobi-arabi': 8,
    'm2-p10-tajrobi-joghrafia': 10,

    /* ---------- یازدهم تجربی ---------- */
    'm2-p11-tajrobi-zist': 9,
    'm2-p11-tajrobi-riazi': 7,
    'm2-p11-tajrobi-fizik': 3,
    'm2-p11-tajrobi-shimi': 3,
    'm2-p11-tajrobi-azmayesh': 3,
    'm2-p11-tajrobi-zamin': 7,
    'm2-p11-tajrobi-din': 12,
    'm2-p11-tajrobi-farsi': 20,
    'm2-p11-tajrobi-arabi': 7,
    'm2-p11-tajrobi-english': 7,
    'm2-p11-tajrobi-tarikh': 26,
    'm2-p11-tajrobi-mohit': 7,

    /* ---------- دوازدهم تجربی ---------- */
    'm2-p12-tajrobi-zist': 12,
    'm2-p12-tajrobi-riazi': 7,
    'm2-p12-tajrobi-fizik': 4,
    'm2-p12-tajrobi-shimi': 4,
    'm2-p12-tajrobi-din': 10,
    'm2-p12-tajrobi-english': 3,
    'm2-p12-tajrobi-arabi': 4,
    'm2-p12-tajrobi-farsi': 20,
    'm2-p12-tajrobi-hoviat': 10,
    'm2-p12-tajrobi-salamat': 14,


    /* =====================================================
       متوسطه دوم - رشته انسانی
    ===================================================== */

    /* ---------- دهم انسانی ---------- */
    'm2-p10-ensani-din': 12,
    'm2-p10-ensani-riazi': 4,
    'm2-p10-ensani-jame': 16,
    'm2-p10-ensani-mantegh': 10,
    'm2-p10-ensani-eghtesad': 14,
    'm2-p10-ensani-fonoon': 12,
    'm2-p10-ensani-farsi': 20,
    'm2-p10-ensani-english': 4,
    'm2-p10-ensani-arabi': 8,
    'm2-p10-ensani-tarikh': 16,
    'm2-p10-ensani-joghrafia': 10,

    /* ---------- یازدهم انسانی ---------- */
    'm2-p11-ensani-falsafe': 11,
    'm2-p11-ensani-jame': 15,
    'm2-p11-ensani-ravanshenasi': 8,
    'm2-p11-ensani-fonoon': 12,
    'm2-p11-ensani-farsi': 20,
    'm2-p11-ensani-din': 18,
    'm2-p11-ensani-tarikh': 16,
    'm2-p11-ensani-joghrafia': 11,
    'm2-p11-ensani-riazi': 3,
    'm2-p11-ensani-english': 3,
    'm2-p11-ensani-arabi': 7,
    'm2-p11-ensani-mohit': 7,

    /* ---------- دوازدهم انسانی ---------- */
    'm2-p12-ensani-falsafe': 12,
    'm2-p12-ensani-jame': 10,
    'm2-p12-ensani-fonoon': 12,
    'm2-p12-ensani-din': 13,
    'm2-p12-ensani-tarikh': 12,
    'm2-p12-ensani-joghrafia': 6,
    'm2-p12-ensani-riazi': 3,
    'm2-p12-ensani-farsi': 20,
    'm2-p12-ensani-arabi': 5,
    'm2-p12-ensani-english': 3,
    'm2-p12-ensani-salamat': 14

};


    let lessonCount =
        lessonCounts[lessonKey];


    /* =====================================================
       اگر کتاب ناشناخته بود
    ===================================================== */

    if (
        !lessonCount
    ) {

        lessonCount = 0;

    }


    /* =====================================================
       ساخت لیست درس‌ها
    ===================================================== */

    let chapters = [];


    /* =====================================================
       فارسی:
       ستایش + 17 درس + نیایش
    ===================================================== */

    if (
        subject === 'فارسی'
    ) {

        chapters.push({

            id: 'setayesh',

            title:
                `سوالات ستایش ${grade} همراه با جواب`

        });


        for (
            let i = 1;
            i <= 18;
            i++
        ) {

            chapters.push({

                id: i,

                title:
                    `سوالات درس ${i} فارسی ${grade} همراه با جواب`

            });

        }


        chapters.push({

            id: 'niayesh',

            title:
                `سوالات نیایش ${grade} همراه با جواب`

        });

    }


    /* =====================================================
       تمام کتاب‌های معمولی
    ===================================================== */

    else {

        for (
            let i = 1;
            i <= lessonCount;
            i++
        ) {

            chapters.push({

                id: i,

                title:
                    `سوالات درس ${i} ${subject} ${grade} همراه با جواب`

            });

        }

    }


    /* =====================================================
       اگر هیچ درسی پیدا نشد
    ===================================================== */

    if (
        chapters.length === 0
    ) {

        chapters.push({

            id: 'main',

            title:
                `سوالات ${lessonName} همراه با جواب`

        });

    }


    /* =====================================================
       ساخت کارت‌ها
    ===================================================== */

    let cardsHTML = '';


    chapters.forEach(
        (
            chapter,
            index
        ) => {

            const chapterText = getQuestionChapterText(
    lessonId,
    safeCategory,
    chapter.id,
    chapter.title
);


        const chapterId =
            `${lessonId}__questions__${safeCategory}__chapter_${chapter.id}`;


        cardsHTML += `

            <div
                class="drilldown-card"

                onclick="
    openQuestionChapter(
        '${escapeQuestionHTML(chapterId)}',
        '${escapeQuestionHTML(chapterText.title)}',
        '${escapeQuestionHTML(safeCategory)}',
        '${escapeQuestionHTML(lessonId)}',
        '${escapeQuestionHTML(lessonName)}'
        
    )
"

                style="
                    cursor:pointer;
                    min-height:150px;
                    display:flex;
                    flex-direction:column;
                    justify-content:center;
                    align-items:center;
                    text-align:center;
                    transition:
                        transform .2s ease,
                        box-shadow .2s ease;
                "
            >

                <div
                    style="
                        width:58px;
                        height:58px;
                        border-radius:50%;
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        margin-bottom:12px;
                        background:
                            rgba(236,72,153,.10);
                        color:var(--accent-pink);
                        font-size:25px;
                        font-weight:900;
                    "
                >
                    ${index + 1}
                </div>


                <h3
                    style="
                        margin:0;
                        font-size:17px;
                        font-weight:900;
                        color:var(--text-color);
                        line-height:1.8;
                    "
                >
                    ${escapeQuestionHTML(
                        chapter.title
                    )}
                </h3>


                <p
                    style="
                        margin-top:7px;
                        font-size:12px;
                        color:var(--text-muted);
                    "
                >
                   ${escapeQuestionHTML(chapterText.description)}
                </p>

            </div>

        `;

    });


    /* =====================================================
       نمایش صفحه
    ===================================================== */

    container.innerHTML = `

        <section
            class="glass-card fade-in-up"
            style="
                padding:25px;
            "
        >


            <button
                type="button"

                onclick="
                    openLessonQuestions(
                        '${escapeQuestionHTML(lessonId)}',
                        '${escapeQuestionHTML(lessonName)}'
                    )
                "

                style="
                    border:none;
                    padding:10px 18px;
                    border-radius:10px;
                    cursor:pointer;
                    background:var(--primary);
                    color:white;
                    font-weight:800;
                    font-family:inherit;
                    margin-bottom:20px;
                "
            >

                ← بازگشت

            </button>


            <div
                style="
                    text-align:center;
                    margin-bottom:28px;
                "
            >

                <div
                    style="
                        width:72px;
                        height:72px;
                        margin:0 auto 15px;
                        border-radius:50%;
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        background:
                            rgba(236,72,153,.10);
                        font-size:34px;
                    "
                >
                    📚
                </div>


                <h2
                    style="
                        margin:0;
                        font-size:24px;
                        font-weight:900;
                        color:var(--text-color);
                    "
                >

                    ${escapeQuestionHTML(
                        categoryTitle
                    )}

                </h2>


                <p
                    style="
                        margin-top:8px;
                        color:var(--text-muted);
                        font-size:14px;
                    "
                >

                    ${escapeQuestionHTML(
                        lessonName
                    )}

                </p>


                <p
                    style="
                        margin-top:6px;
                        color:var(--text-muted);
                        font-size:12px;
                    "
                >

                    درس مورد نظر خود را انتخاب کنید

                </p>

            </div>


            <div
                style="
                    display:grid;
                    grid-template-columns:
                        repeat(
                            auto-fit,
                            minmax(220px,1fr)
                        );
                    gap:18px;
                "
            >

                ${cardsHTML}

            </div>


        </section>

    `;


    /* =====================================================
       رفتن به ابتدای صفحه
    ===================================================== */

    window.scrollTo({

        top:0,

        behavior:'smooth'

    });

}

function openQuestionCategories(
    lessonId,
    lessonName
) {

    /* =====================================================
       اگر فقط اسم درس ارسال شده باشد
       مثل:
       openQuestionCategories('علوم')
       ===================================================== */

    if (
        lessonName === undefined ||
        lessonName === null ||
        lessonName === ''
    ) {

        lessonName = lessonId;

        const name =
            String(lessonName || '').trim();

        if (name.includes('علوم')) {
            lessonId = 'm1-p7-lesson5';
        }

        else if (name.includes('ریاضی')) {
            lessonId = 'm1-p7-lesson4';
        }

        else if (name.includes('فارسی')) {
            lessonId = 'm1-p7-lesson3';
        }

        else if (
            name.includes('پیام‌های آسمانی') ||
            name.includes('پیام های آسمانی')
        ) {
            lessonId = 'm1-p7-lesson2';
        }

        else if (name.includes('مطالعات اجتماعی')) {
            lessonId = 'm1-p7-lesson6';
        }

        else if (name.includes('عربی')) {
            lessonId = 'm1-p7-lesson7';
        }

        else if (name.includes('قرآن')) {
            lessonId = 'm1-p7-lesson1';
        }

        else {
            lessonId = '';
        }

    }


    const container =
        document.getElementById(
            'mainAppContent'
        );

    if (!container) {
        return;
    }


    /* =====================================================
       ذخیره مسیر
    ===================================================== */

    state.currentView =
        'question-categories';

    window.currentLessonId =
        lessonId;

    window.currentLessonName =
        lessonName;


    /* =====================================================
       نمایش صفحه
    ===================================================== */

    container.innerHTML = `

        <section
            class="glass-card fade-in-up"
        >

            <h2
                class="card-title"
                style="
                    justify-content:center;
                    text-align:center;
                "
            >

                سوالات درس
                ${escapeQuestionHTML(
                    lessonName
                )}

            </h2>


            <p
                style="
                    text-align:center;
                    color:var(--text-muted);
                    font-size:14px;
                    margin-bottom:25px;
                "
            >
                یکی از بخش‌های زیر را انتخاب کنید
            </p>


            <div
                class="drilldown-grid"
                style="
                    grid-template-columns:
                        repeat(
                            auto-fit,
                            minmax(230px,1fr)
                        );
                    gap:20px;
                "
            >


                <!-- =================================
                     سوالات متن کتاب
                ================================== -->

                <div
                    class="drilldown-card"

                    onclick="
                        openQuestionCategory(
                            '${escapeQuestionHTML(lessonId)}',
                            '${escapeQuestionHTML(lessonName)}',
                            'textbook'
                        )
                    "
                >

                    <svg
                        class="topic-icon-svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    >

                        <path
                            d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"
                        ></path>

                        <path
                            d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
                        ></path>

                    </svg>


                    <h3
                        style="
                            font-size:18px;
                            font-weight:800;
                        "
                    >
                        سوالات متن کتاب
                    </h3>


                    <p
                        style="
                            font-size:13px;
                            color:var(--text-muted);
                            margin-top:8px;
                        "
                    >
                        سوالات و پاسخ‌های متن کتاب
                    </p>

                </div>


                <!-- =================================
                     نوبت اول
                ================================== -->

                <div
                    class="drilldown-card"

                    onclick="
                        openQuestionCategory(
                            '${escapeQuestionHTML(lessonId)}',
                            '${escapeQuestionHTML(lessonName)}',
                            'first-term'
                        )
                    "
                >

                    <svg
                        class="topic-icon-svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    >

                        <rect
                            x="3"
                            y="4"
                            width="18"
                            height="18"
                            rx="2"
                        ></rect>

                        <line
                            x1="16"
                            y1="2"
                            x2="16"
                            y2="6"
                        ></line>

                        <line
                            x1="8"
                            y1="2"
                            x2="8"
                            y2="6"
                        ></line>

                        <line
                            x1="3"
                            y1="10"
                            x2="21"
                            y2="10"
                        ></line>

                    </svg>


                    <h3
                        style="
                            font-size:18px;
                            font-weight:800;
                        "
                    >
                        نوبت اول
                    </h3>


                    <p
                        style="
                            font-size:13px;
                            color:var(--text-muted);
                            margin-top:8px;
                        "
                    >
                        نمونه سوالات امتحان نوبت اول
                    </p>

                </div>


                <!-- =================================
                     نوبت دوم
                ================================== -->

                <div
                    class="drilldown-card"

                    onclick="
                        openQuestionCategory(
                            '${escapeQuestionHTML(lessonId)}',
                            '${escapeQuestionHTML(lessonName)}',
                            'second-term'
                        )
                    "
                >

                    <svg
                        class="topic-icon-svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    >

                        <path
                            d="M12 2v20"
                        ></path>

                        <path
                            d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"
                        ></path>

                    </svg>


                    <h3
                        style="
                            font-size:18px;
                            font-weight:800;
                        "
                    >
                        نوبت دوم
                    </h3>


                    <p
                        style="
                            font-size:13px;
                            color:var(--text-muted);
                            margin-top:8px;
                        "
                    >
                        نمونه سوالات امتحان نوبت دوم
                    </p>

                </div>


            </div>


            ${
                state.isAdmin
                ?
                `

                <div
                    style="
                        text-align:center;
                        margin-top:25px;
                    "
                >

                    <button
                        class="btn-primary"

                        style="
                            background:#7c3aed;
                        "

                        onclick="
                            openQuestionAdminPanel()
                        "
                     type="button">

                        📝 مدیریت سوالات این درس

                    </button>

                </div>

                `
                :
                ''
            }


        </section>

    `;


    updateBreadcrumbs();


    window.scrollTo({
        top:0,
        behavior:'smooth'
    });

}

function restoreQuestionStateAfterReload() {

    if (
        window.currentLessonId &&
        window.currentLessonName &&
        window.currentQuestionCategory
    ) {

        openQuestionCategory(
            window.currentLessonId,
            window.currentLessonName,
            window.currentQuestionCategory
        );
    }
}

;
/* js/questions-functions-03-legacy-question-utilities.js */
/*
 * Automatically split from js/questions.js.
 * Top-level function declarations are preloaded to preserve classic-script hoisting.
 * Keep these files in the order defined by index.html.
 */

function finalGetM1Questions() {

    try {

        const saved =
            localStorage.getItem(
                FINAL_M1_QUESTIONS_KEY
            );

        if (!saved) {
            return {};
        }

        const parsed =
            JSON.parse(saved);

        if (
            !parsed ||
            typeof parsed !== 'object'
        ) {
            return {};
        }

        return parsed;

    } catch (error) {

        console.error(
            'خطا در خواندن سوالات:',
            error
        );

        return {};
    }
}

function finalSaveM1Questions(data) {

    try {

        localStorage.setItem(
            FINAL_M1_QUESTIONS_KEY,
            JSON.stringify(data)
        );

        return true;

    } catch (error) {

        console.error(
            'خطا در ذخیره سوالات:',
            error
        );

        alert(
            'ذخیره سوالات انجام نشد.'
        );

        return false;
    }
}

function finalM1QuestionKey(
    lessonKey,
    category
) {

    return (
        String(lessonKey) +
        '__' +
        String(category)
    );
}

function finalGetLessonQuestions(
    lessonKey,
    category
) {

    const saved =
        finalGetM1Questions();

    const key =
        finalM1QuestionKey(
            lessonKey,
            category
        );

    if (
        Object.prototype.hasOwnProperty.call(
            saved,
            key
        )
    ) {

        return Array.isArray(saved[key])
            ? saved[key]
            : [];
    }


    /*
       اگر قبلاً اطلاعات اولیه
       در lessonQuestionsData وجود داشته
       از آن استفاده می‌کنیم.
    */

    try {

        if (
            typeof lessonQuestionsData !==
            'undefined' &&

            lessonQuestionsData[lessonKey] &&

            Array.isArray(
                lessonQuestionsData[lessonKey][category]
            )
        ) {

            return lessonQuestionsData[
                lessonKey
            ][category];

        }

    } catch (error) {

        console.log(
            'اطلاعات اولیه سوالات موجود نیست.'
        );
    }


    return [];
}

function finalSaveLessonQuestions(
    lessonKey,
    category,
    questions
) {

    const saved =
        finalGetM1Questions();

    const key =
        finalM1QuestionKey(
            lessonKey,
            category
        );

    saved[key] =
        Array.isArray(questions)
            ? questions
            : [];

    return finalSaveM1Questions(
        saved
    );
}

function finalQuestionCategoryTitle(
    category
) {

    if (category === 'textbook') {

        return 'سوالات متن کتاب';

    }

    if (category === 'firstTerm') {

        return 'سوالات نوبت اول';

    }

    if (category === 'secondTerm') {

        return 'سوالات نوبت دوم';

    }

    return 'سوالات';
}

function finalEscapeHTML(text) {

    return String(text || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function finalCreateQuestionRow(
    text,
    index
) {

    return `

        <div
            class="final-m1-question-row"

            style="
                padding:18px;

                margin-bottom:14px;

                border:
                    1px solid
                    var(--card-border);

                border-radius:14px;

                background:
                    var(--card-bg);
            "
        >

            <div
                style="
                    display:flex;

                    justify-content:space-between;

                    align-items:center;

                    gap:10px;

                    margin-bottom:10px;
                "
            >

                <strong>
                    سوال ${index + 1}
                </strong>


                <button
                    type="button"

                    onclick="
                        finalDeleteQuestionRow(this)
                    "

                    style="
                        border:none;

                        padding:7px 12px;

                        border-radius:8px;

                        cursor:pointer;

                        background:#dc2626;
                        color:white;

                        font-family:inherit;
                        font-weight:800;
                    "
                >

                    🗑 حذف

                </button>

            </div>


            <textarea
                class="final-m1-question-input" aria-label="متن سوال"

                placeholder="متن سوال را بنویسید..."

                style="
                    width:100%;

                    min-height:95px;

                    resize:vertical;

                    box-sizing:border-box;

                    padding:12px;

                    border-radius:10px;

                    border:
                        1px solid
                        var(--card-border);

                    background:
                        var(--input-bg,
                        var(--card-bg));

                    color:
                        var(--text-color);

                    font-family:inherit;

                    font-size:15px;

                    line-height:1.9;
                "
            >${finalEscapeHTML(text)}</textarea>

        </div>

    `;
}

function finalUpdateQuestionNumbers() {

    const rows =
        document.querySelectorAll(
            '.final-m1-question-row'
        );


    rows.forEach(
        (row, index) => {

            const title =
                row.querySelector(
                    'strong'
                );

            if (title) {

                title.textContent =
                    'سوال ' +
                    (index + 1);

            }

        }
    );

}

function finalRestoreM1Questions() {

    const saved =
        finalGetM1Questions();


    if (
        !saved ||
        typeof saved !== 'object'
    ) {

        return;
    }


    try {

        if (
            typeof lessonQuestionsData ===
            'undefined'
        ) {

            return;

        }


        Object.keys(saved)
            .forEach(
                storageKey => {

                    const parts =
                        storageKey.split(
                            '__'
                        );


                    if (
                        parts.length < 2
                    ) {

                        return;

                    }


                    const category =
                        parts.pop();


                    const lessonKey =
                        parts.join('__');


                    if (
                        !lessonQuestionsData[
                            lessonKey
                        ]
                    ) {

                        lessonQuestionsData[
                            lessonKey
                        ] = {

                            textbook: [],
                            firstTerm: [],
                            secondTerm: []

                        };

                    }


                    lessonQuestionsData[
                        lessonKey
                    ][category] =

                        Array.isArray(
                            saved[storageKey]
                        )

                        ? saved[storageKey]

                        : [];

                }
            );

    } catch (error) {

        console.error(
            'خطا در بازیابی سوالات:',
            error
        );

    }

}

;
/* js/questions-functions-04-video-and-navigation.js */
/*
 * Automatically split from js/questions.js.
 * Top-level function declarations are preloaded to preserve classic-script hoisting.
 * Keep these files in the order defined by index.html.
 */

function renderAtrakCoursesUnavailable(lessonId, lessonName, courseTitle, viewKey) {
    const container = document.getElementById('mainAppContent');
    if (!container) return;

    const safeLessonId = String(lessonId || '').trim();
    const safeLessonName = String(lessonName || '').trim() || 'دوره آموزشی';
    const safeCourseTitle = String(courseTitle || '').trim();
    const safeNameHTML = typeof escapeQuestionHTML === 'function'
        ? escapeQuestionHTML(safeLessonName)
        : safeLessonName.replace(/[&<>"']/g, function (ch) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
        });
    const safeCourseHTML = typeof escapeQuestionHTML === 'function'
        ? escapeQuestionHTML(safeCourseTitle)
        : safeCourseTitle.replace(/[&<>"']/g, function (ch) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
        });

    window.currentLessonId = safeLessonId;
    window.currentLessonName = safeLessonName;
    if (typeof state !== 'undefined' && state) state.currentView = viewKey || 'lesson-videos';
    try {
        if (typeof rememberView === 'function') rememberView(viewKey || 'lesson-videos');
    } catch (error) {}

    container.innerHTML = `
        <section class="glass-card fade-in-up atrak-courses-unavailable" dir="rtl" aria-live="polite"
            style="width:min(100%,760px);margin:clamp(20px,4vw,42px) auto;padding:clamp(24px,5vw,44px);text-align:center;box-sizing:border-box;">
            <button type="button" class="question-back-btn" onclick="openLessonVideosBack(window.currentLessonId, window.currentLessonName)" style="display:inline-flex;align-items:center;gap:8px;margin:0 0 28px auto;">
                <span aria-hidden="true">→</span> بازگشت
            </button>
            <div aria-hidden="true" style="width:64px;height:64px;margin:0 auto 20px;display:grid;place-items:center;border-radius:20px;background:var(--surface-secondary,rgba(127,127,127,.10));color:var(--primary-purple,#8554a2);">
                <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="9"></circle><path d="m10 8 6 4-6 4z"></path>
                </svg>
            </div>
            <div style="font-size:11px;letter-spacing:.12em;font-weight:800;color:var(--text-muted);margin-bottom:10px;">ATRAK LEARNING</div>
            <h2 style="margin:0 0 10px;font-size:clamp(21px,3vw,28px);font-weight:850;color:var(--text-primary,var(--text-color,inherit));">
                ${safeCourseHTML || ('دوره‌های آموزشی ' + safeNameHTML)}
            </h2>
            <div style="display:inline-flex;align-items:center;gap:8px;margin:8px 0 12px;padding:7px 12px;border-radius:999px;background:var(--surface-secondary,rgba(127,127,127,.10));color:var(--text-muted);font-size:12px;font-weight:700;">
                <span aria-hidden="true" style="width:7px;height:7px;border-radius:50%;background:#c59b54;"></span>
                در حال آماده‌سازی
            </div>
            <p style="margin:0 auto;max-width:470px;font-size:15px;line-height:2;color:var(--text-muted);font-weight:600;">
                این بخش هنوز فعال نشده است
            </p>
            <p style="margin:8px auto 0;max-width:470px;font-size:13px;line-height:1.9;color:var(--text-muted);opacity:.88;">
                محتوای این دوره در حال آماده‌سازی است و پس از فعال‌شدن، از همین قسمت در دسترس قرار می‌گیرد.
            </p>
        </section>
    `;
}

function openLessonVideos(lessonId, lessonName) {
    renderAtrakCoursesUnavailable(lessonId, lessonName, '', 'lesson-videos');
}
function openLessonVideosBack(
    lessonId,
    lessonName
) {

    const container =
        document.getElementById('mainAppContent');

    if (!container) {
        location.reload();
        return;
    }


    /* اگر صفحه قبلی ذخیره شده، همان را برگردان */

    if (
        window._lessonVideosPreviousHTML !== null
    ) {

        container.innerHTML =
            window._lessonVideosPreviousHTML;

        state.currentView =
            window._lessonVideosPreviousView ||
            'home';


        window._lessonVideosPreviousHTML =
            null;

        window._lessonVideosPreviousView =
            null;


        window.currentLessonId =
            String(lessonId || '').trim();

        window.currentLessonName =
            String(lessonName || '').trim();


        /* اگر مدیریت فعال بود، قابلیت‌های مدیریت دوباره فعال شوند */

        if (
            state.isAdmin &&
            typeof enableAdminEditableFields === 'function'
        ) {
            enableAdminEditableFields();
        }

        return;
    }


    location.reload();
}

function openLessonVideoChapter(chapterId, chapterTitle, parentLessonId, parentLessonName) {
    renderAtrakCoursesUnavailable(parentLessonId, parentLessonName, chapterTitle || '', 'lesson-video-chapter');
}
function updateCompactNavigation() {
    if (!pageNavigationBar) return;
    // نوار سوم در تمام اندازه‌ها و هنگام اسکرول، یکپارچه و با همهٔ عناصر قابل مشاهده می‌ماند.
    pageNavigationBar.classList.remove('header-hidden');
}

function secondNavMessage(type) {
    /* مسیرهای واقعی هدر دوم؛ این تابع برای سازگاری با کدهای قبلی باقی مانده است. */
    const routeMap = {
        school: 'school',
        history: 'distance-history',
        online: 'online-school',
        faq: 'faq'
    };

    const route = routeMap[type];
    if (route && views[route]) {
        navigateTo(route);
        return;
    }

    if (typeof showToast === 'function') {
        showToast('این بخش در دسترس نیست.');
    }
}

;
/* js/questions-flow-01-storage-and-admin-init.js */
/* Original question-system initialization before the two large self-contained routines. */
  window.addEventListener('load', function() {
    setTimeout(function() {
        restoreIcons();
        loadSavedEdits();
    }, 100);
});

/* =========================================================
   سیستم کامل مدیریت سوالات
   نسخه مستقل برای هر درس و هر نوبت
========================================================= */

const QUESTION_STORAGE_KEY = 'atrak_questions_v1';


/* =========================================================
   دریافت بانک سوالات
========================================================= */


/* questions function preloaded: getAllQuestionsData */



/* =========================================================
   ذخیره کل بانک سوالات
========================================================= */


/* questions function preloaded: saveAllQuestionsData */



/* =========================================================
   دریافت سوالات یک درس
========================================================= */


/* questions function preloaded: getLessonQuestions */



/* =========================================================
   ذخیره سوالات یک درس
========================================================= */


/* questions function preloaded: saveLessonQuestions */



/* =========================================================
   عنوان دسته سوال
========================================================= */


/* questions function preloaded: getQuestionCategoryTitle */



/* =========================================================
   HTML امن
========================================================= */


/* questions function preloaded: escapeQuestionHTML */



/* =========================================================
   باز کردن پنل مدیریت سوالات
========================================================= */


/* questions function preloaded: openQuestionAdminPanel */



/* =========================================================
   نمایش پنل مدیریت
========================================================= */


/* questions function preloaded: showQuestionAdminPanel */



/* =========================================================
   بستن پنل مدیریت سوالات
========================================================= */


/* questions function preloaded: closeQuestionAdminPanel */



/* =========================================================
   نمایش سوالات یک دسته در پنل
========================================================= */


/* questions function preloaded: renderQuestionAdminCategory */



/* =========================================================
   ویرایش / افزودن سوال
========================================================= */


/* questions function preloaded: openQuestionEditor */



/* =========================================================
   ذخیره سوال از ویرایشگر
========================================================= */

/* =========================================================
   ذخیره نهایی سوال
   سازگار با متن کتاب / نوبت اول / نوبت دوم
========================================================= */


/* questions function preloaded: saveQuestionFromEditor */



/* =========================================================
   حذف سوال
========================================================= */


/* questions function preloaded: deleteQuestion */



/* =========================================================
   بستن ویرایشگر
========================================================= */


/* questions function preloaded: closeQuestionEditor */



/* =========================================================
   نمایش سوالات برای کاربر
========================================================= */

/* =========================================================
   باز کردن بخش سوالات یک درس
   سپس نمایش 15 درس داخلی
   ========================================================= */

/* =========================================================
   باز کردن بخش سوالات یک درس
   نسخه نهایی و مقاوم در برابر تغییر شناسه
   ========================================================= */

/* =========================================================
   باز کردن بخش سوالات یک کتاب
   ساخت تعداد درس‌ها بر اساس پایه و کتاب
   ========================================================= */



/* questions function preloaded: getQuestionChapterSettings */



/* questions function preloaded: saveQuestionChapterSettings */



/* questions function preloaded: getQuestionChapterText */



/* questions function preloaded: editQuestionChapterText */



/* questions function preloaded: openQuestionCategory */



/* =========================================================
   باز کردن یک درس داخلی از بخش سوالات
   ========================================================= */




/* =========================================================
   صفحه سه دسته سوالات
========================================================= */

/* =========================================================
   صفحه سه دسته سوالات
   نسخه نهایی
   ========================================================= */


/* questions function preloaded: openQuestionCategories */



/* =========================================================
   باز کردن دوباره دسته سوالات بعد از F5
========================================================= */


/* questions function preloaded: restoreQuestionStateAfterReload */



/* =========================================================
   بستن مودال با کلیک بیرون
========================================================= */

document.addEventListener(
    'click',
    function(event) {

        const adminModal =
            document.getElementById(
                'questionAdminModal'
            );

        const editorModal =
            document.getElementById(
                'questionEditorModal'
            );


        if (
            adminModal &&
            event.target === adminModal
        ) {

            closeQuestionAdminPanel();

        }


        if (
            editorModal &&
            event.target === editorModal
        ) {

            closeQuestionEditor();

        }

    }
);
/* =========================================================
   سیستم نهایی مدیریت سوالات متوسطه اول
   نسخه مستقل و ذخیره دائمی
   ========================================================= */


/* =========================================================
   تنظیمات ذخیره‌سازی
   ========================================================= */

const FINAL_M1_QUESTIONS_KEY =
    'atrak_middle1_questions';


/* =========================================================
   دریافت کل سوالات ذخیره‌شده
   ========================================================= */


/* questions function preloaded: finalGetM1Questions */



/* =========================================================
   ذخیره کل سوالات
   ========================================================= */


/* questions function preloaded: finalSaveM1Questions */



/* =========================================================
   کلید اختصاصی هر درس و هر دسته
   ========================================================= */


/* questions function preloaded: finalM1QuestionKey */



/* =========================================================
   دریافت سوالات یک درس
   ========================================================= */


/* questions function preloaded: finalGetLessonQuestions */



/* =========================================================
   ذخیره سوالات یک درس و یک دسته
   ========================================================= */


/* questions function preloaded: finalSaveLessonQuestions */



/* =========================================================
   عنوان دسته
   ========================================================= */


/* questions function preloaded: finalQuestionCategoryTitle */



/* =========================================================
   امن کردن متن
   ========================================================= */


/* questions function preloaded: finalEscapeHTML */



/* =========================================================
   صفحه انتخاب سه دسته سوالات
   ========================================================= */

window.openLessonQuestions =
function(
    lessonKey,
    lessonName
) {

    const container =
        document.getElementById(
            'mainAppContent'
        );

    if (!container) {
        return;
    }


    const previousView =
        state.currentView;


    /*
       اطمینان از وجود اطلاعات درس
    */

    try {

        if (
            typeof lessonQuestionsData !==
            'undefined'
        ) {

            if (
                !lessonQuestionsData[lessonKey]
            ) {

                lessonQuestionsData[
                    lessonKey
                ] = {

                    textbook: [],

                    firstTerm: [],

                    secondTerm: []

                };

            }

        }

    } catch (error) {}


    container.innerHTML = `

        <section
            class="glass-card fade-in-up question-category-page"
            style="
                padding:25px;
            "
        >


            <!-- =====================================
                 بازگشت
            ====================================== -->

            <button
                type="button"

                onclick="
                    navigateTo('${finalEscapeHTML(previousView)}')
                "

                style="
                    border:none;
                    padding:10px 18px;
                    border-radius:10px;
                    cursor:pointer;

                    background:var(--primary);
                    color:white;

                    font-family:inherit;
                    font-weight:800;

                    margin-bottom:25px;
                "
            >

                ← بازگشت به ${finalEscapeHTML(lessonName)}

            </button>



            <!-- =====================================
                 عنوان
            ====================================== -->

            <div
                style="
                    text-align:center;
                    margin-bottom:30px;
                "
            >

                <h2
                    style="
                        margin:0;
                        font-size:25px;
                        font-weight:900;
                    "
                >

                    سوالات ${finalEscapeHTML(lessonName)}

                </h2>


                <p
                    style="
                        margin-top:9px;
                        color:var(--text-muted);
                    "
                >

                    نوع سوالات مورد نظر را انتخاب کنید

                </p>

            </div>



            <!-- =====================================
                 سه کارت
            ====================================== -->

            <div
                style="
                    display:grid;
                    grid-template-columns:
                        repeat(
                            auto-fit,
                            minmax(220px,1fr)
                        );

                    gap:20px;
                "
            >


                <!-- =================================
                     متن کتاب
                ================================== -->

                <div
                    style="
                        border:1px solid var(--card-border);
                        border-radius:18px;
                        padding:25px;
                        text-align:center;
                        background:var(--card-bg);
                    "
                >

                    <div
                        onclick="
                            showQuestionList(
                                '${lessonKey}',
                                '${finalEscapeHTML(lessonName)}',
                                'textbook'
                            )
                        "

                        style="
                            cursor:pointer;
                        "
                    >

                        <div
                            style="
                                width:70px;
                                height:70px;

                                margin:0 auto 15px;

                                display:flex;
                                align-items:center;
                                justify-content:center;

                                border-radius:18px;

                                background:
                                    rgba(236,72,153,.10);

                                color:var(--accent-pink);
                            "
                        >

                            <svg
                                viewBox="0 0 24 24"
                                width="40"
                                height="40"

                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >

                                <path
                                    d="
                                    M4 19.5
                                    A2.5 2.5 0 0 1
                                    6.5 17H20
                                    "
                                ></path>

                                <path
                                    d="
                                    M6.5 2H20v20H6.5
                                    A2.5 2.5 0 0 1
                                    4 19.5v-15
                                    A2.5 2.5 0 0 1
                                    6.5 2z
                                    "
                                ></path>

                            </svg>

                        </div>


                        <h3
                            style="
                                margin:0;
                                font-size:18px;
                                font-weight:900;
                            "
                        >

                            سوالات متن کتاب

                        </h3>


                        <p
                            style="
                                margin-top:8px;
                                color:var(--text-muted);
                                font-size:13px;
                            "
                        >

                            سوالات مربوط به متن کتاب

                        </p>

                    </div>


                    ${
                        state.isAdmin
                        ? `

                            <button
                                type="button"

                                onclick="
                                    showMiddle1QuestionManager(
                                        '${lessonKey}',
                                        '${finalEscapeHTML(lessonName)}',
                                        'textbook'
                                    )
                                "

                                style="
                                    width:100%;
                                    margin-top:15px;

                                    border:none;
                                    padding:11px;

                                    border-radius:10px;

                                    cursor:pointer;

                                    background:#7c3aed;
                                    color:white;

                                    font-family:inherit;
                                    font-weight:800;
                                "
                            >

                                ✏️ مدیریت

                            </button>

                        `
                        : ''
                    }

                </div>



                <!-- =================================
                     نوبت اول
                ================================== -->

                <div
                    style="
                        border:1px solid var(--card-border);
                        border-radius:18px;
                        padding:25px;
                        text-align:center;
                        background:var(--card-bg);
                    "
                >

                    <div
                        onclick="
                            showQuestionList(
                                '${lessonKey}',
                                '${finalEscapeHTML(lessonName)}',
                                'firstTerm'
                            )
                        "

                        style="
                            cursor:pointer;
                        "
                    >

                        <div
                            style="
                                width:70px;
                                height:70px;

                                margin:0 auto 15px;

                                display:flex;
                                align-items:center;
                                justify-content:center;

                                border-radius:18px;

                                background:
                                    rgba(236,72,153,.10);

                                color:var(--accent-pink);
                            "
                        >

                            <svg
                                viewBox="0 0 24 24"
                                width="40"
                                height="40"

                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >

                                <rect
                                    x="3"
                                    y="4"
                                    width="18"
                                    height="18"
                                    rx="2"
                                ></rect>

                                <line
                                    x1="16"
                                    y1="2"
                                    x2="16"
                                    y2="6"
                                ></line>

                                <line
                                    x1="8"
                                    y1="2"
                                    x2="8"
                                    y2="6"
                                ></line>

                                <line
                                    x1="3"
                                    y1="10"
                                    x2="21"
                                    y2="10"
                                ></line>

                            </svg>

                        </div>


                        <h3
                            style="
                                margin:0;
                                font-size:18px;
                                font-weight:900;
                            "
                        >

                            نوبت اول

                        </h3>


                        <p
                            style="
                                margin-top:8px;
                                color:var(--text-muted);
                                font-size:13px;
                            "
                        >

                            نمونه سوالات امتحان نوبت اول

                        </p>

                    </div>


                    ${
                        state.isAdmin
                        ? `

                            <button
                                type="button"

                                onclick="
                                    showMiddle1QuestionManager(
                                        '${lessonKey}',
                                        '${finalEscapeHTML(lessonName)}',
                                        'firstTerm'
                                    )
                                "

                                style="
                                    width:100%;
                                    margin-top:15px;

                                    border:none;
                                    padding:11px;

                                    border-radius:10px;

                                    cursor:pointer;

                                    background:#7c3aed;
                                    color:white;

                                    font-family:inherit;
                                    font-weight:800;
                                "
                            >

                                ✏️ مدیریت

                            </button>

                        `
                        : ''
                    }

                </div>



                <!-- =================================
                     نوبت دوم
                ================================== -->

                <div
                    style="
                        border:1px solid var(--card-border);
                        border-radius:18px;
                        padding:25px;
                        text-align:center;
                        background:var(--card-bg);
                    "
                >

                    <div
                        onclick="
                            showQuestionList(
                                '${lessonKey}',
                                '${finalEscapeHTML(lessonName)}',
                                'secondTerm'
                            )
                        "

                        style="
                            cursor:pointer;
                        "
                    >

                        <div
                            style="
                                width:70px;
                                height:70px;

                                margin:0 auto 15px;

                                display:flex;
                                align-items:center;
                                justify-content:center;

                                border-radius:18px;

                                background:
                                    rgba(236,72,153,.10);

                                color:var(--accent-pink);
                            "
                        >

                            <svg
                                viewBox="0 0 24 24"
                                width="40"
                                height="40"

                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >

                                <path
                                    d="M12 2v20"
                                ></path>

                                <path
                                    d="
                                    M17 5H9.5
                                    a3.5 3.5 0 0 0 0 7h5
                                    a3.5 3.5 0 0 1 0 7H6
                                    "
                                ></path>

                            </svg>

                        </div>


                        <h3
                            style="
                                margin:0;
                                font-size:18px;
                                font-weight:900;
                            "
                        >

                            نوبت دوم

                        </h3>


                        <p
                            style="
                                margin-top:8px;
                                color:var(--text-muted);
                                font-size:13px;
                            "
                        >

                            نمونه سوالات امتحان نوبت دوم

                        </p>

                    </div>


                    ${
                        state.isAdmin
                        ? `

                            <button
                                type="button"

                                onclick="
                                    showMiddle1QuestionManager(
                                        '${lessonKey}',
                                        '${finalEscapeHTML(lessonName)}',
                                        'secondTerm'
                                    )
                                "

                                style="
                                    width:100%;
                                    margin-top:15px;

                                    border:none;
                                    padding:11px;

                                    border-radius:10px;

                                    cursor:pointer;

                                    background:#7c3aed;
                                    color:white;

                                    font-family:inherit;
                                    font-weight:800;
                                "
                            >

                                ✏️ مدیریت

                            </button>

                        `
                        : ''
                    }

                </div>


            </div>

        </section>

    `;

};


/* =========================================================
   نمایش سوالات یک دسته
   ========================================================= */

window.showQuestionList =
function(
    lessonKey,
    lessonName,
    category
) {

    const container =
        document.getElementById(
            'mainAppContent'
        );

    if (!container) {
        return;
    }


    const title =
        finalQuestionCategoryTitle(
            category
        );


    const questions =
        finalGetLessonQuestions(
            lessonKey,
            category
        );


    let content = '';


    if (
        !questions ||
        questions.length === 0
    ) {

        content = `

            <div
                style="
                    text-align:center;
                    padding:45px 20px;
                "
            >

                <div
                    style="
                        font-size:45px;
                        margin-bottom:15px;
                    "
                >
                    📝
                </div>


                <h3>
                    هنوز سوالی ثبت نشده است
                </h3>


                <p
                    style="
                        color:var(--text-muted);
                        margin-top:8px;
                    "
                >

                    برای این بخش هنوز سوالی اضافه نشده است.

                </p>

            </div>

        `;

    }

    else {

        content =
            questions
                .map(
                    (question, index) => {

                        const text =
                            typeof question ===
                            'string'
                                ? question
                                : (
                                    question.text ||
                                    ''
                                );

                        return `

                            <div
                                style="
                                    padding:18px;

                                    margin-bottom:14px;

                                    border:
                                        1px solid
                                        var(--card-border);

                                    border-radius:14px;

                                    background:
                                        var(--card-bg);
                                "
                            >

                                <div
                                    style="
                                        font-weight:900;
                                        margin-bottom:8px;
                                    "
                                >

                                    سوال ${index + 1}

                                </div>


                                <div
                                    style="
                                        line-height:2;
                                        white-space:pre-wrap;
                                    "
                                >

                                    ${finalEscapeHTML(text)}

                                </div>

                            </div>

                        `;
                    }
                )
                .join('');

    }


    container.innerHTML = `

        <section
            class="glass-card fade-in-up"
            style="
                padding:25px;
            "
        >

            <button
                type="button"

                onclick="
                    openLessonQuestions(
                        '${lessonKey}',
                        '${finalEscapeHTML(lessonName)}'
                    )
                "

                style="
                    border:none;
                    padding:10px 18px;
                    border-radius:10px;
                    cursor:pointer;

                    background:var(--primary);
                    color:white;

                    font-family:inherit;
                    font-weight:800;

                    margin-bottom:25px;
                "
            >

                ← بازگشت

            </button>


            <div
                style="
                    text-align:center;
                    margin-bottom:25px;
                "
            >

                <h2
                    style="
                        margin:0;
                        font-size:24px;
                        font-weight:900;
                    "
                >

                    ${title}

                </h2>


                <p
                    style="
                        margin-top:8px;
                        color:var(--text-muted);
                    "
                >

                    ${finalEscapeHTML(lessonName)}

                </p>

            </div>


            ${content}


            ${
                state.isAdmin
                ? `

                    <button
                        type="button"

                        onclick="
                            showMiddle1QuestionManager(
                                '${lessonKey}',
                                '${finalEscapeHTML(lessonName)}',
                                '${category}'
                            )
                        "

                        style="
                            width:100%;
                            margin-top:20px;

                            border:none;
                            padding:14px;

                            border-radius:12px;

                            cursor:pointer;

                            background:#7c3aed;
                            color:white;

                            font-family:inherit;
                            font-size:15px;
                            font-weight:900;
                        "
                    >

                        ✏️ ویرایش سوالات این بخش

                    </button>

                `
                : ''
            }

        </section>

    `;

};


/* =========================================================
   پنل مدیریت سوالات
   ========================================================= */

window.showMiddle1QuestionManager =
function(
    lessonKey,
    lessonName,
    category
) {

    if (!state.isAdmin) {

        alert(
            'ابتدا وارد حالت مدیریت شوید.'
        );

        return;
    }


    const container =
        document.getElementById(
            'mainAppContent'
        );

    if (!container) {
        return;
    }


    const title =
        finalQuestionCategoryTitle(
            category
        );


    const questions =
        finalGetLessonQuestions(
            lessonKey,
            category
        );


    let rowsHTML = '';


    if (
        questions &&
        questions.length > 0
    ) {

        rowsHTML =
            questions
                .map(
                    (question, index) => {

                        const text =
                            typeof question ===
                            'string'
                                ? question
                                : (
                                    question.text ||
                                    ''
                                );

                        return finalCreateQuestionRow(
                            text,
                            index
                        );

                    }
                )
                .join('');

    }


    if (!rowsHTML) {

        rowsHTML = `

            <div
                id="finalEmptyQuestions"
                style="
                    text-align:center;
                    padding:35px 20px;

                    border:
                        2px dashed
                        var(--card-border);

                    border-radius:15px;

                    margin-bottom:15px;
                "
            >

                <div
                    style="
                        font-size:40px;
                        margin-bottom:10px;
                    "
                >
                    📝
                </div>


                <strong>
                    هنوز سوالی ثبت نشده است
                </strong>


                <p
                    style="
                        color:var(--text-muted);
                        margin-top:8px;
                    "
                >

                    از دکمه «افزودن سوال جدید»
                    استفاده کنید.

                </p>

            </div>

        `;

    }


    container.innerHTML = `

        <section
            class="glass-card fade-in-up"
            style="
                padding:25px;
            "
        >

            <!-- ===============================
                 عنوان
            ================================= -->

            <div
                style="
                    display:flex;
                    align-items:center;
                    justify-content:space-between;

                    gap:15px;

                    flex-wrap:wrap;

                    margin-bottom:25px;
                "
            >

                <div>

                    <h2
                        style="
                            margin:0;
                            font-size:24px;
                            font-weight:900;
                        "
                    >

                        مدیریت ${title}

                    </h2>


                    <p
                        style="
                            margin-top:8px;
                            color:var(--text-muted);
                        "
                    >

                        ${finalEscapeHTML(lessonName)}

                    </p>

                </div>


                <button
                    type="button"

                    onclick="
                        openLessonQuestions(
                            '${lessonKey}',
                            '${finalEscapeHTML(lessonName)}'
                        )
                    "

                    style="
                        border:none;
                        padding:10px 18px;
                        border-radius:10px;

                        cursor:pointer;

                        background:var(--primary);
                        color:white;

                        font-family:inherit;
                        font-weight:800;
                    "
                >

                    ← بازگشت

                </button>

            </div>



            <!-- ===============================
                 لیست سوالات
            ================================= -->

            <div
                id="finalM1QuestionEditor"
            >

                ${rowsHTML}

            </div>



            <!-- ===============================
                 افزودن
            ================================= -->

            <button
                type="button"

                onclick="
                    finalAddQuestionRow()
                "

                style="
                    width:100%;

                    margin-top:10px;

                    border:none;

                    padding:14px;

                    border-radius:12px;

                    cursor:pointer;

                    background:#16a34a;
                    color:white;

                    font-family:inherit;

                    font-size:15px;
                    font-weight:900;
                "
            >

                ＋ افزودن سوال جدید

            </button>



            <!-- ===============================
                 ذخیره
            ================================= -->

            <button
                type="button"

                onclick="
                    finalSaveCurrentQuestionCategory(
                        '${lessonKey}',
                        '${finalEscapeHTML(lessonName)}',
                        '${category}'
                    )
                "

                style="
                    width:100%;

                    margin-top:12px;

                    border:none;

                    padding:15px;

                    border-radius:12px;

                    cursor:pointer;

                    background:#065f46;
                    color:white;

                    font-family:inherit;

                    font-size:16px;
                    font-weight:900;
                "
            >

                💾 ذخیره سوالات

            </button>

        </section>

    `;

};


/* =========================================================
   ساخت ردیف سوال
   ========================================================= */


/* questions function preloaded: finalCreateQuestionRow */



/* =========================================================
   افزودن سوال
   ========================================================= */

window.finalAddQuestionRow =
function() {

    const editor =
        document.getElementById(
            'finalM1QuestionEditor'
        );

    if (!editor) {
        return;
    }


    const empty =
        document.getElementById(
            'finalEmptyQuestions'
        );

    if (empty) {
        empty.remove();
    }


    const rows =
        editor.querySelectorAll(
            '.final-m1-question-row'
        );


    const index =
        rows.length;


    editor.insertAdjacentHTML(
        'beforeend',

        finalCreateQuestionRow(
            '',
            index
        )
    );

};


/* =========================================================
   حذف سوال
   ========================================================= */

window.finalDeleteQuestionRow =
function(button) {

    const row =
        button.closest(
            '.final-m1-question-row'
        );

    if (!row) {
        return;
    }


    const confirmed =
        confirm(
            'آیا مطمئن هستید که می‌خواهید این سوال حذف شود؟'
        );


    if (!confirmed) {
        return;
    }


    row.remove();


    finalUpdateQuestionNumbers();

};


/* =========================================================
   شماره‌گذاری مجدد
   ========================================================= */


/* questions function preloaded: finalUpdateQuestionNumbers */



/* =========================================================
   ذخیره نهایی دسته فعلی
   ========================================================= */

window.finalSaveCurrentQuestionCategory =
async function(
    lessonKey,
    lessonName,
    category
) {

    const rows =
        document.querySelectorAll(
            '.final-m1-question-row'
        );


    const questions = [];


    rows.forEach(
        row => {

            const input =
                row.querySelector(
                    '.final-m1-question-input'
                );

            if (!input) {
                return;
            }


            const text =
                input.value.trim();


            if (text !== '') {

                questions.push({

                    text: text

                });

            }

        }
    );


    /*
       ذخیره در localStorage
    */

    const saved =
        await window.finalSaveLessonQuestions(
            lessonKey,
            category,
            questions
        );


    if (!saved) {
        return;
    }


    /*
       همزمان حافظه فعلی سایت هم به‌روزرسانی شود
    */

    try {

        if (
            typeof lessonQuestionsData !==
            'undefined'
        ) {

            if (
                !lessonQuestionsData[lessonKey]
            ) {

                lessonQuestionsData[
                    lessonKey
                ] = {

                    textbook: [],
                    firstTerm: [],
                    secondTerm: []

                };

            }


            lessonQuestionsData[
                lessonKey
            ][category] =
                questions;

        }

    } catch (error) {}


    alert(
        'سوالات با موفقیت ذخیره شدند و بعد از F5 نیز باقی می‌مانند.'
    );


    /*
       بعد از ذخیره، همان بخش سوالات نمایش داده شود
    */

    window.showQuestionList(
        lessonKey,
        lessonName,
        category
    );

};


/* =========================================================
   بازیابی سوالات بعد از F5
   ========================================================= */


/* questions function preloaded: finalRestoreM1Questions */



/* =========================================================
   بازیابی هنگام باز شدن سایت
   ========================================================= */

document.addEventListener(
    'DOMContentLoaded',
    function() {

        finalRestoreM1Questions();

    }
);


/* =========================================================
   بازیابی هنگام load
   ========================================================= */

window.addEventListener(
    'load',
    function() {

        finalRestoreM1Questions();

    }
);


/* =========================================================
   پایان سیستم نهایی
   ========================================================= */

   /* =========================================================
   سیستم نهایی و مستقل سوالات متوسطه اول
   نسخه اصلاح شده
   ========================================================= */

;
/* js/questions-flow-02-cloud-and-sync.js */
/* First original self-contained question persistence/synchronization block. */
(function () {

    'use strict';

    /* ---------------------------------------------------------
       تنظیمات
       --------------------------------------------------------- */

    const STORAGE_KEY = 'MIDDLE1_QUESTIONS_FINAL_V3';

    const CATEGORIES = {
        textbook: 'سوالات متن کتاب',
        firstTerm: 'نوبت اول',
        secondTerm: 'نوبت دوم'
    };

    const normalizeCategory = function (category) {

        if (!category) {
            return 'textbook';
        }

        const value = String(category).trim();

        if (
            value === 'first-term' ||
            value === 'first_term' ||
            value === 'firstTerm'
        ) {
            return 'firstTerm';
        }

        if (
            value === 'second-term' ||
            value === 'second_term' ||
            value === 'secondTerm'
        ) {
            return 'secondTerm';
        }

        return 'textbook';
    };


    /* ---------------------------------------------------------
       ساختار ذخیره سازی
       --------------------------------------------------------- */

    function getAllQuestions() {

        try {

            const raw =
                localStorage.getItem(STORAGE_KEY);

            if (!raw) {
                return {};
            }

            const data =
                JSON.parse(raw);

            if (
                !data ||
                typeof data !== 'object' ||
                Array.isArray(data)
            ) {
                return {};
            }

            return data;

        } catch (error) {

            console.error(
                'خطا در خواندن سوالات:',
                error
            );

            return {};
        }
    }


    function saveAllQuestions(data) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );

            return true;

        } catch (error) {

            console.error(
                'خطا در ذخیره سوالات:',
                error
            );

            alert(
                'ذخیره سوالات انجام نشد.'
            );

            return false;
        }
    }


    function createLessonStructure(data, lessonKey) {

        if (
            !data[lessonKey] ||
            typeof data[lessonKey] !== 'object' ||
            Array.isArray(data[lessonKey])
        ) {

            data[lessonKey] = {
                textbook: [],
                firstTerm: [],
                secondTerm: []
            };
        }

        if (!Array.isArray(data[lessonKey].textbook)) {
            data[lessonKey].textbook = [];
        }

        if (!Array.isArray(data[lessonKey].firstTerm)) {
            data[lessonKey].firstTerm = [];
        }

        if (!Array.isArray(data[lessonKey].secondTerm)) {
            data[lessonKey].secondTerm = [];
        }

        return data[lessonKey];
    }


    /* ---------------------------------------------------------
       تبدیل متن به HTML امن
       --------------------------------------------------------- */

    function escapeHTML(value) {

        return String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }


    /* ---------------------------------------------------------
       دریافت سوالات
       --------------------------------------------------------- */

    window.finalGetLessonQuestions = function (
        lessonKey,
        category
    ) {

        const safeCategory =
            normalizeCategory(category);

        const data =
            getAllQuestions();

        const lesson =
            createLessonStructure(
                data,
                lessonKey
            );

        return Array.isArray(
            lesson[safeCategory]
        )
            ? lesson[safeCategory]
            : [];
    };


    /* ---------------------------------------------------------
       ذخیره سوالات
       --------------------------------------------------------- */

window.finalSaveLessonQuestions = async function (
    lessonKey,
    category,
    questions
) {

    const safeCategory =
        normalizeCategory(category);

    const data =
        getAllQuestions();

    const lesson =
        createLessonStructure(
            data,
            lessonKey
        );

    lesson[safeCategory] =
        Array.isArray(questions)
            ? questions.map(function (item) {

                if (typeof item === 'string') {
                    return {
                        text: item
                    };
                }

                return {
                    text: String(
                        item && item.text
                            ? item.text
                            : ''
                    )
                };

            }).filter(function (item) {

                return item.text.trim() !== '';

            })
            : [];

    // اول روی همین دستگاه ذخیره شود
    const localSaved =
        saveAllQuestions(data);

    if (!localSaved) {
        return false;
    }

    // سپس فقط همین درس به Cloud فرستاده شود
    if (
        typeof saveLmsLessonToCloud === 'function' &&
        typeof state !== 'undefined' &&
        state &&
        state.isAdmin === true
    ) {

        const cloudSaved = await saveLmsLessonToCloud(
            lessonKey,
            data[lessonKey]
        );

        if (!cloudSaved) {
            alert('سوالات روی این دستگاه ذخیره شدند، اما ذخیره آنلاین تأیید نشد. لطفاً اتصال و دسترسی Supabase را بررسی کنید.');
            return false;
        }

    } else {
        alert('ذخیره آنلاین فقط از حساب مدیر و با اتصال به سرور انجام می‌شود.');
        return false;
    }

    return true;
};


    /* ---------------------------------------------------------
       ساخت یک ردیف سوال
       --------------------------------------------------------- */

    function createQuestionRow(
        text,
        index
    ) {

        return `
            <div
                class="m1-final-question-row"
                style="
                    width:100%;
                    box-sizing:border-box;
                    margin-bottom:15px;
                    padding:16px;
                    border:1px solid var(--card-border);
                    border-radius:14px;
                    background:var(--card-bg);
                "
            >

                <div
                    style="
                        display:flex;
                        justify-content:space-between;
                        align-items:center;
                        gap:10px;
                        margin-bottom:10px;
                    "
                >

                    <strong
                        class="m1-question-number"
                        style="
                            font-size:16px;
                        "
                    >
                        سوال ${index + 1}
                    </strong>

                    <button
                        type="button"
                        class="m1-delete-question"
                        style="
                            border:none;
                            padding:7px 12px;
                            border-radius:8px;
                            cursor:pointer;
                            background:#dc2626;
                            color:white;
                            font-family:inherit;
                            font-weight:800;
                        "
                    >
                        🗑 حذف
                    </button>

                </div>


                <textarea
                    class="m1-question-input" aria-label="متن سوال"
                    placeholder="متن سوال را بنویسید..."
                    style="
                        display:block;
                        width:100%;
                        min-height:100px;
                        box-sizing:border-box;
                        resize:vertical;
                        padding:12px;
                        border-radius:10px;
                        border:1px solid var(--card-border);
                        background:var(--input-bg, var(--card-bg));
                        color:var(--text-color);
                        font-family:inherit;
                        font-size:15px;
                        line-height:2;
                        outline:none;
                    "
                >${escapeHTML(text)}</textarea>

            </div>
        `;
    }


    /* ---------------------------------------------------------
       شماره گذاری سوالات
       --------------------------------------------------------- */

    function updateQuestionNumbers() {

        const rows =
            document.querySelectorAll(
                '.m1-final-question-row'
            );

        rows.forEach(function (
            row,
            index
        ) {

            const number =
                row.querySelector(
                    '.m1-question-number'
                );

            if (number) {

                number.textContent =
                    'سوال ' +
                    (index + 1);
            }
        });
    }


    /* ---------------------------------------------------------
       پنل مدیریت سوالات
       --------------------------------------------------------- */

    window.showMiddle1QuestionManager =
    function (
        lessonKey,
        lessonName,
        category
    ) {

        const safeCategory =
            normalizeCategory(category);

        const container =
            document.getElementById(
                'mainAppContent'
            );

        if (!container) {

            console.error(
                'mainAppContent پیدا نشد.'
            );

            return;
        }


        /* بررسی مدیریت */

        if (
            typeof state !== 'undefined' &&
            state &&
            state.isAdmin === false
        ) {

            alert(
                'ابتدا وارد حالت مدیریت شوید.'
            );

            return;
        }


        const questions =
            window.finalGetLessonQuestions(
                lessonKey,
                safeCategory
            );


        let rowsHTML = '';


        if (
            questions &&
            questions.length
        ) {

            rowsHTML =
                questions.map(
                    function (
                        question,
                        index
                    ) {

                        const text =
                            typeof question === 'string'
                                ? question
                                : (
                                    question &&
                                    question.text
                                        ? question.text
                                        : ''
                                );

                        return createQuestionRow(
                            text,
                            index
                        );
                    }
                ).join('');

        }


        if (!rowsHTML) {

            rowsHTML = `

                <div
                    id="m1-final-empty"
                    style="
                        text-align:center;
                        padding:35px 20px;
                        margin-bottom:15px;
                        border:2px dashed var(--card-border);
                        border-radius:15px;
                    "
                >

                    <div
                        style="
                            font-size:42px;
                            margin-bottom:10px;
                        "
                    >
                        📝
                    </div>

                    <strong>
                        هنوز سوالی ثبت نشده است
                    </strong>

                    <p
                        style="
                            color:var(--text-muted);
                            margin-top:8px;
                        "
                    >
                        برای اضافه کردن سوال،
                        روی «افزودن سوال جدید» بزنید.
                    </p>

                </div>
            `;
        }


        const lessonNameSafe =
            escapeHTML(lessonName);


        container.innerHTML = `

            <section
                class="glass-card fade-in-up"
                style="
                    padding:25px;
                "
            >

                <!-- عنوان -->

                <div
                    style="
                        display:flex;
                        align-items:center;
                        justify-content:space-between;
                        gap:15px;
                        flex-wrap:wrap;
                        margin-bottom:25px;
                    "
                >

                    <div>

                        <h2
                            style="
                                margin:0;
                                font-size:24px;
                                font-weight:900;
                            "
                        >
                            مدیریت
                            ${escapeHTML(
                                CATEGORIES[safeCategory]
                            )}
                        </h2>

                        <p
                            style="
                                margin-top:8px;
                                color:var(--text-muted);
                            "
                        >
                            ${lessonNameSafe}
                        </p>

                    </div>


                    <button
                        type="button"
                        id="m1-question-back"
                        style="
                            border:none;
                            padding:10px 18px;
                            border-radius:10px;
                            cursor:pointer;
                            background:var(--primary);
                            color:white;
                            font-family:inherit;
                            font-weight:800;
                        "
                    >
                        ← بازگشت
                    </button>

                </div>


                <!-- لیست سوالات -->

                <div
                    id="m1-final-question-editor"
                >
                    ${rowsHTML}
                </div>


                <!-- افزودن سوال -->

                <button
                    type="button"
                    id="m1-add-question"
                    style="
                        width:100%;
                        margin-top:10px;
                        border:none;
                        padding:14px;
                        border-radius:12px;
                        cursor:pointer;
                        background:#16a34a;
                        color:white;
                        font-family:inherit;
                        font-size:15px;
                        font-weight:900;
                    "
                >
                    ＋ افزودن سوال جدید
                </button>


                <!-- ذخیره -->

                <button
                    type="button"
                    id="m1-save-questions"
                    style="
                        width:100%;
                        margin-top:12px;
                        border:none;
                        padding:15px;
                        border-radius:12px;
                        cursor:pointer;
                        background:#065f46;
                        color:white;
                        font-family:inherit;
                        font-size:16px;
                        font-weight:900;
                    "
                >
                    💾 ذخیره سوالات
                </button>

            </section>
        `;


        /* -----------------------------------------------------
           بازگشت
           ----------------------------------------------------- */

        const backButton =
            document.getElementById(
                'm1-question-back'
            );

        if (backButton) {

            backButton.onclick =
            function () {

                if (
                    typeof window.openLessonQuestions ===
                    'function'
                ) {

                    window.openLessonQuestions(
                        lessonKey,
                        lessonName
                    );

                }
            };
        }


        /* -----------------------------------------------------
           افزودن سوال
           ----------------------------------------------------- */

        const addButton =
            document.getElementById(
                'm1-add-question'
            );

        if (addButton) {

            addButton.onclick =
            function () {

                const editor =
                    document.getElementById(
                        'm1-final-question-editor'
                    );

                if (!editor) {
                    return;
                }


                const empty =
                    document.getElementById(
                        'm1-final-empty'
                    );

                if (empty) {
                    empty.remove();
                }


                const rows =
                    editor.querySelectorAll(
                        '.m1-final-question-row'
                    );


                editor.insertAdjacentHTML(
                    'beforeend',
                    createQuestionRow(
                        '',
                        rows.length
                    )
                );


                updateQuestionNumbers();


                const newRows =
                    editor.querySelectorAll(
                        '.m1-final-question-row'
                    );


                const lastRow =
                    newRows[
                        newRows.length - 1
                    ];


                if (lastRow) {

                    const input =
                        lastRow.querySelector(
                            '.m1-question-input'
                        );

                    if (input) {

                        input.focus();

                        lastRow.scrollIntoView({
                            behavior:'smooth',
                            block:'center'
                        });
                    }
                }
            };
        }


        /* -----------------------------------------------------
           حذف سوال
           ----------------------------------------------------- */

        const editor =
            document.getElementById(
                'm1-final-question-editor'
            );


        if (editor) {

            editor.addEventListener(
                'click',
                function (event) {

                    const deleteButton =
                        event.target.closest(
                            '.m1-delete-question'
                        );

                    if (!deleteButton) {
                        return;
                    }


                    const row =
                        deleteButton.closest(
                            '.m1-final-question-row'
                        );

                    if (!row) {
                        return;
                    }


                    if (
                        !confirm(
                            'آیا مطمئن هستید که می‌خواهید این سوال حذف شود؟'
                        )
                    ) {
                        return;
                    }


                    row.remove();

                    updateQuestionNumbers();


                    const remaining =
                        editor.querySelectorAll(
                            '.m1-final-question-row'
                        );


                    if (!remaining.length) {

                        editor.insertAdjacentHTML(
                            'beforeend',
                            `
                                <div
                                    id="m1-final-empty"
                                    style="
                                        text-align:center;
                                        padding:35px 20px;
                                        margin-bottom:15px;
                                        border:2px dashed var(--card-border);
                                        border-radius:15px;
                                    "
                                >
                                    <div
                                        style="
                                            font-size:42px;
                                            margin-bottom:10px;
                                        "
                                    >
                                        📝
                                    </div>

                                    <strong>
                                        هنوز سوالی ثبت نشده است
                                    </strong>

                                    <p
                                        style="
                                            color:var(--text-muted);
                                            margin-top:8px;
                                        "
                                    >
                                        برای اضافه کردن سوال،
                                        روی «افزودن سوال جدید» بزنید.
                                    </p>
                                </div>
                            `
                        );
                    }

                }
            );
        }


        /* -----------------------------------------------------
           ذخیره سوالات
           ----------------------------------------------------- */

        const saveButton =
            document.getElementById(
                'm1-save-questions'
            );


        if (saveButton) {

            saveButton.onclick =
            async function () {

                const rows =
                    document.querySelectorAll(
                        '#m1-final-question-editor .m1-final-question-row'
                    );


                const questions = [];


                rows.forEach(
                    function (row) {

                        const input =
                            row.querySelector(
                                '.m1-question-input'
                            );

                        if (!input) {
                            return;
                        }


                        const text =
                            input.value.trim();


                        if (text !== '') {

                            questions.push({
                                text: text
                            });
                        }

                    }
                );


                const success =
                    await window.finalSaveLessonQuestions(
                        lessonKey,
                        safeCategory,
                        questions
                    );


                if (!success) {
                    return;
                }


                alert(
                    'سوالات با موفقیت ذخیره شدند.\n\nاطلاعات حتی بعد از F5 نیز باقی می‌مانند.'
                );


                /* دوباره همان صفحه را باز کن */

                window.showMiddle1QuestionManager(
                    lessonKey,
                    lessonName,
                    safeCategory
                );

            };
        }

    };


    /* ---------------------------------------------------------
       سازگاری با توابع قبلی
       --------------------------------------------------------- */

    window.finalAddQuestionRow =
    function () {

        const button =
            document.getElementById(
                'm1-add-question'
            );

        if (button) {
            button.click();
        }
    };


    window.finalDeleteQuestionRow =
    function (button) {

        if (!button) {
            return;
        }

        const row =
            button.closest(
                '.m1-final-question-row'
            );

        if (!row) {
            return;
        }

        const deleteButton =
            row.querySelector(
                '.m1-delete-question'
            );

        if (deleteButton) {
            deleteButton.click();
        }
    };


    /* ---------------------------------------------------------
       بازیابی اطلاعات
       --------------------------------------------------------- */

    window.finalRestoreM1Questions =
    function () {

        try {

            const data =
                getAllQuestions();


            if (
                typeof lessonQuestionsData ===
                'undefined'
            ) {
                return;
            }


            Object.keys(data).forEach(
                function (lessonKey) {

                    const lesson =
                        createLessonStructure(
                            data,
                            lessonKey
                        );


                    lessonQuestionsData[
                        lessonKey
                    ] = {

                        textbook:
                            lesson.textbook,

                        firstTerm:
                            lesson.firstTerm,

                        secondTerm:
                            lesson.secondTerm
                    };

                }
            );

        } catch (error) {

            console.error(
                'خطا در بازیابی سوالات متوسطه اول:',
                error
            );
        }
    };


    /* ---------------------------------------------------------
       تبدیل اطلاعات قدیمی به سیستم جدید
       --------------------------------------------------------- */

    function migrateOldQuestions() {

        try {

            const current =
                getAllQuestions();


            let changed = false;


            if (
                typeof lessonQuestionsData !==
                'undefined' &&
                lessonQuestionsData &&
                typeof lessonQuestionsData ===
                'object'
            ) {

                Object.keys(
                    lessonQuestionsData
                ).forEach(
                    function (lessonKey) {

                        const oldLesson =
                            lessonQuestionsData[
                                lessonKey
                            ];


                        if (
                            !oldLesson ||
                            typeof oldLesson !==
                            'object'
                        ) {
                            return;
                        }


                        const lesson =
                            createLessonStructure(
                                current,
                                lessonKey
                            );


                        [
                            'textbook',
                            'firstTerm',
                            'secondTerm'
                        ].forEach(
                            function (category) {

                                if (
                                    Array.isArray(
                                        oldLesson[
                                            category
                                        ]
                                    ) &&
                                    oldLesson[
                                        category
                                    ].length
                                ) {

                                    if (
                                        !lesson[
                                            category
                                        ].length
                                    ) {

                                        lesson[
                                            category
                                        ] =
                                            oldLesson[
                                                category
                                            ];

                                        changed = true;
                                    }
                                }

                            }
                        );

                    }
                );
            }


            if (changed) {

                saveAllQuestions(
                    current
                );
            }

        } catch (error) {

            console.error(
                'خطا در انتقال سوالات قدیمی:',
                error
            );
        }
    }


    /* ---------------------------------------------------------
       اجرا هنگام آماده شدن سایت
       --------------------------------------------------------- */

    function initializeM1Questions() {

        migrateOldQuestions();

        window.finalRestoreM1Questions();

    }


    if (
        document.readyState ===
        'loading'
    ) {

        document.addEventListener(
            'DOMContentLoaded',
            initializeM1Questions
        );

    } else {

        initializeM1Questions();
    }


    window.addEventListener(
        'load',
        function () {

            window.finalRestoreM1Questions();

        }
    );


    /* ---------------------------------------------------------
       پایان
       --------------------------------------------------------- */

    console.log(
        '✅ سیستم نهایی سوالات متوسطه اول فعال شد.'
    );

})();
/* ============================================================
   سیستم نهایی نمایش سوالات متوسطه اول
   اتصال واقعی:
   سوالات متن کتاب
   نوبت اول
   نوبت دوم

   هر درس کاملاً مستقل است.
   ============================================================ */

;
/* js/questions-flow-03-question-runtime-overrides.js */
/* Second original self-contained question-runtime override block. */
(function () {

    'use strict';


    /* ============================================================
       تنظیمات
       ============================================================ */

    const M1_FINAL_STORAGE =
        'MIDDLE1_QUESTIONS_FINAL_V3';


    /* ============================================================
       یکسان‌سازی نام دسته‌ها
       ============================================================ */

    function normalizeM1Category(category) {

        const value =
            String(category || '').trim();


        if (
            value === 'first-term' ||
            value === 'first_term' ||
            value === 'firstTerm'
        ) {

            return 'firstTerm';
        }


        if (
            value === 'second-term' ||
            value === 'second_term' ||
            value === 'secondTerm'
        ) {

            return 'secondTerm';
        }


        return 'textbook';
    }


    /* ============================================================
       عنوان دسته
       ============================================================ */

    function getM1CategoryTitle(category) {

        const safe =
            normalizeM1Category(category);


        if (safe === 'textbook') {

            return 'سوالات متن کتاب';
        }


        if (safe === 'firstTerm') {

            return 'نوبت اول';
        }


        if (safe === 'secondTerm') {

            return 'نوبت دوم';
        }


        return 'سوالات';
    }


    /* ============================================================
       خواندن بانک سوالات
       ============================================================ */

    function readM1Questions() {

        try {

            const raw =
                localStorage.getItem(
                    M1_FINAL_STORAGE
                );


            if (!raw) {

                return {};
            }


            const data =
                JSON.parse(raw);


            if (
                !data ||
                typeof data !== 'object' ||
                Array.isArray(data)
            ) {

                return {};
            }


            return data;

        } catch (error) {

            console.error(
                'خطا در خواندن بانک سوالات متوسطه اول:',
                error
            );


            return {};
        }
    }


    /* ============================================================
       ذخیره بانک سوالات
       ============================================================ */

    function writeM1Questions(data) {

        try {

            localStorage.setItem(
                M1_FINAL_STORAGE,
                JSON.stringify(data)
            );


            return true;

        } catch (error) {

            console.error(
                'خطا در ذخیره بانک سوالات متوسطه اول:',
                error
            );


            alert(
                'ذخیره سوالات انجام نشد.'
            );


            return false;
        }
    }


    /* ============================================================
       کلید اختصاصی درس + دسته
       ============================================================ */

    function getM1QuestionKey(
        lessonKey,
        category
    ) {

        return (
            String(lessonKey) +
            '__' +
            normalizeM1Category(category)
        );
    }


    /* ============================================================
       دریافت سوالات
       ============================================================ */

    function getM1Questions(
        lessonKey,
        category
    ) {

        const safeCategory =
            normalizeM1Category(category);


        const data =
            readM1Questions();


        const key =
            getM1QuestionKey(
                lessonKey,
                safeCategory
            );


        if (
            Object.prototype.hasOwnProperty.call(
                data,
                key
            )
        ) {

            return Array.isArray(
                data[key]
            )
                ? data[key]
                : [];
        }


        /*
         * پشتیبانی از اطلاعات اولیه سایت
         */

        try {

            if (
                typeof lessonQuestionsData !==
                'undefined' &&
                lessonQuestionsData &&
                lessonQuestionsData[lessonKey]
            ) {

                const oldData =
                    lessonQuestionsData[
                        lessonKey
                    ];


                const oldCategory =
                    oldData[safeCategory];


                if (
                    Array.isArray(
                        oldCategory
                    )
                ) {

                    return oldCategory;
                }


                /*
                 * پشتیبانی از نام قدیمی
                 */

                const oldDashCategory =
                    safeCategory === 'firstTerm'
                        ? 'first-term'
                        : safeCategory === 'secondTerm'
                            ? 'second-term'
                            : 'textbook';


                if (
                    Array.isArray(
                        oldData[
                            oldDashCategory
                        ]
                    )
                ) {

                    return oldData[
                        oldDashCategory
                    ];
                }
            }

        } catch (error) {

            console.warn(
                'اطلاعات اولیه سوالات پیدا نشد.'
            );
        }


        return [];
    }


    /* ============================================================
       ذخیره سوالات
       ============================================================ */

    function saveM1Questions(
        lessonKey,
        category,
        questions
    ) {

        const safeCategory =
            normalizeM1Category(category);


        const data =
            readM1Questions();


        const key =
            getM1QuestionKey(
                lessonKey,
                safeCategory
            );


        data[key] =
            Array.isArray(questions)
                ? questions.map(
                    function (question) {

                        if (
                            typeof question ===
                            'string'
                        ) {

                            return {
                                text: question
                            };
                        }


                        return {
                            text:
                                String(
                                    question &&
                                    question.text
                                        ? question.text
                                        : ''
                                )
                        };

                    }
                ).filter(
                    function (question) {

                        return (
                            question.text
                                .trim() !== ''
                        );
                    }
                )
                : [];


        return writeM1Questions(
            data
        );
    }


    /* ============================================================
       HTML امن
       ============================================================ */

    function escapeM1HTML(value) {

        return String(value || '')
            .replace(
                /&/g,
                '&amp;'
            )
            .replace(
                /</g,
                '&lt;'
            )
            .replace(
                />/g,
                '&gt;'
            )
            .replace(
                /"/g,
                '&quot;'
            )
            .replace(
                /'/g,
                '&#039;'
            );
    }


    /* ============================================================
       نمایش سوالات برای دانش‌آموز
       ============================================================ */

    window.openM1QuestionList =
    async function (
        lessonKey,
        lessonName,
        category
    ) {

        const container =
            document.getElementById(
                'mainAppContent'
            );


        if (!container) {

            console.error(
                'mainAppContent پیدا نشد.'
            );

            return;
        }


        const safeCategory =
            normalizeM1Category(
                category
            );


        const title =
            getM1CategoryTitle(
                safeCategory
            );


        let questions =
            getM1Questions(
                lessonKey,
                safeCategory
            );

        try {
            if (typeof window.atrakLoadQuestionRecord === 'function') {
                const cloudData = await window.atrakLoadQuestionRecord(lessonKey);
                const cloudCategory = safeCategory === 'firstTerm'
                    ? 'first-term'
                    : safeCategory === 'secondTerm'
                        ? 'second-term'
                        : 'textbook';
                if (cloudData && Array.isArray(cloudData[cloudCategory]) && cloudData[cloudCategory].length) {
                    questions = cloudData[cloudCategory];
                }
            }
        } catch (error) {
            console.warn('دریافت آنلاین سوالات قدیمی LMS انجام نشد؛ ذخیره محلی استفاده می‌شود.', error);
        }


        state.currentView =
            'questions';


        let questionsHTML =
            '';


        if (
            questions &&
            questions.length > 0
        ) {

            questionsHTML =
                questions.map(
                    function (
                        question,
                        index
                    ) {

                        const text =
                            typeof question ===
                            'string'
                                ? question
                                : (
                                    question &&
                                    question.text
                                        ? question.text
                                        : ''
                                );


                        return `

                            <div
                                class="glass-card"
                                style="
                                    padding:18px;
                                    margin-bottom:15px;
                                    border-radius:15px;
                                "
                            >

                                <div
                                    style="
                                        display:flex;
                                        align-items:flex-start;
                                        gap:12px;
                                    "
                                >

                                    <div
                                        style="
                                            min-width:36px;
                                            height:36px;
                                            border-radius:50%;
                                            display:flex;
                                            align-items:center;
                                            justify-content:center;
                                            background:var(--primary);
                                            color:white;
                                            font-weight:900;
                                        "
                                    >
                                        ${index + 1}
                                    </div>


                                    <div
                                        style="
                                            flex:1;
                                            line-height:2;
                                            font-size:15px;
                                            color:var(--text-color);
                                            white-space:pre-wrap;
                                            word-break:break-word;
                                        "
                                    >
                                        ${escapeM1HTML(text)}
                                    </div>

                                </div>

                            </div>
                        `;
                    }
                ).join('');

        } else {

            questionsHTML = `

                <div
                    class="glass-card"
                    style="
                        padding:45px 20px;
                        text-align:center;
                    "
                >

                    <div
                        style="
                            font-size:55px;
                            margin-bottom:15px;
                        "
                    >
                        📝
                    </div>


                    <h3
                        style="
                            margin:0 0 10px;
                            font-size:20px;
                        "
                    >
                        هنوز سوالی ثبت نشده است
                    </h3>


                    <p
                        style="
                            color:var(--text-muted);
                            margin:0;
                        "
                    >
                        برای این بخش هنوز سوالی اضافه نشده است.
                    </p>

                </div>
            `;
        }


        container.innerHTML = `

            <section
                class="glass-card fade-in-up"
                style="
                    padding:25px;
                "
            >

                <button
                    type="button"
                    id="m1-student-question-back"
                    style="
                        border:none;
                        padding:10px 18px;
                        border-radius:10px;
                        cursor:pointer;
                        background:var(--primary);
                        color:white;
                        font-family:inherit;
                        font-weight:800;
                        margin-bottom:25px;
                    "
                >
                    ← بازگشت به ${escapeM1HTML(lessonName)}
                </button>


                <div
                    style="
                        text-align:center;
                        margin-bottom:30px;
                    "
                >

                    <h2
                        style="
                            margin:0;
                            font-size:25px;
                            font-weight:900;
                        "
                    >
                        ${escapeM1HTML(title)}
                    </h2>


                    <p
                        style="
                            margin:10px 0 0;
                            color:var(--text-muted);
                        "
                    >
                        درس
                        ${escapeM1HTML(lessonName)}
                    </p>

                </div>


                <div
                    style="
                        max-width:900px;
                        margin:0 auto;
                    "
                >
                    ${questionsHTML}
                </div>

            </section>
        `;


        const back =
            document.getElementById(
                'm1-student-question-back'
            );


        if (back) {

            back.onclick =
            function () {

                if (
                    typeof window.openLessonQuestions ===
                    'function'
                ) {

                    window.openLessonQuestions(
                        lessonKey,
                        lessonName
                    );

                } else {

                    if (
                        typeof window.openLesson ===
                        'function'
                    ) {

                        window.openLesson(
                            lessonKey,
                            lessonName
                        );
                    }
                }
            };
        }


        window.scrollTo({
            top:0,
            behavior:'smooth'
        });
    };


    /* ============================================================
       صفحه سه دسته سوالات
       ============================================================ */

    window.openLessonQuestions =
    function (
        lessonKey,
        lessonName
    ) {

        const container =
            document.getElementById(
                'mainAppContent'
            );


        if (!container) {

            return;
        }


        state.currentView =
            'questions';


        container.innerHTML = `

            <section
                class="glass-card fade-in-up"
                style="
                    padding:25px;
                "
            >

                <button
                    type="button"
                    id="m1-questions-back"
                    style="
                        border:none;
                        padding:10px 18px;
                        border-radius:10px;
                        cursor:pointer;
                        background:var(--primary);
                        color:white;
                        font-family:inherit;
                        font-weight:800;
                        margin-bottom:25px;
                    "
                >
                    ← بازگشت
                </button>


                <div
                    style="
                        text-align:center;
                        margin-bottom:30px;
                    "
                >

                    <h2
                        style="
                            margin:0;
                            font-size:26px;
                            font-weight:900;
                        "
                    >
                        سوالات درس
                    </h2>


                    <p
                        style="
                            margin-top:10px;
                            color:var(--text-muted);
                        "
                    >
                        ${escapeM1HTML(lessonName)}
                    </p>

                </div>


                <div
                    class="drilldown-grid"
                    style="
                        grid-template-columns:
                        repeat(
                            auto-fit,
                            minmax(220px,1fr)
                        );
                        gap:20px;
                    "
                >

                    <!-- سوالات متن کتاب -->

                    <div
                        class="drilldown-card"
                        style="
                            cursor:pointer;
                            text-align:center;
                        "
                        onclick="
    openQuestionCategory(
        '${escapeM1HTML(lessonKey)}',
        '${escapeM1HTML(lessonName)}',
        'textbook'
    )
"
                    >

                        <svg
                            class="topic-icon-svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        >

                            <path
                                d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"
                            ></path>

                            <path
                                d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
                            ></path>

                        </svg>


                        <h3>
                            سوالات متن کتاب
                        </h3>


                        <p
                            style="
                                color:var(--text-muted);
                                font-size:13px;
                            "
                        >
                            سوالات و پاسخ‌های متن کتاب
                        </p>

                    </div>


                    <!-- نوبت اول -->

                    <div
                        class="drilldown-card"
                        style="
                            cursor:pointer;
                            text-align:center;
                        "
                        onclick="
                            openM1QuestionList(
                                '${escapeM1HTML(lessonKey)}',
                                '${escapeM1HTML(lessonName)}',
                                'firstTerm'
                            )
                        "
                    >

                        <svg
                            class="topic-icon-svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        >

                            <rect
                                x="3"
                                y="4"
                                width="18"
                                height="18"
                                rx="2"
                            ></rect>

                            <line
                                x1="16"
                                y1="2"
                                x2="16"
                                y2="6"
                            ></line>

                            <line
                                x1="8"
                                y1="2"
                                x2="8"
                                y2="6"
                            ></line>

                            <line
                                x1="3"
                                y1="10"
                                x2="21"
                                y2="10"
                            ></line>

                        </svg>


                        <h3>
                            نوبت اول
                        </h3>


                        <p
                            style="
                                color:var(--text-muted);
                                font-size:13px;
                            "
                        >
                            نمونه سوالات امتحان نوبت اول
                        </p>

                    </div>


                    <!-- نوبت دوم -->

                    <div
                        class="drilldown-card"
                        style="
                            cursor:pointer;
                            text-align:center;
                        "
                        onclick="
                            openM1QuestionList(
                                '${escapeM1HTML(lessonKey)}',
                                '${escapeM1HTML(lessonName)}',
                                'secondTerm'
                            )
                        "
                    >

                        <svg
                            class="topic-icon-svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        >

                            <path
                                d="M12 2v20"
                            ></path>

                            <path
                                d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"
                            ></path>

                        </svg>


                        <h3>
                            نوبت دوم
                        </h3>


                        <p
                            style="
                                color:var(--text-muted);
                                font-size:13px;
                            "
                        >
                            نمونه سوالات امتحان نوبت دوم
                        </p>

                        <button
    type="button"
    onclick="
        event.stopPropagation();
        editQuestionChapterText(
            '${escapeQuestionHTML(lessonId)}',
            '${escapeQuestionHTML(lessonName)}',
            '${escapeQuestionHTML(safeCategory)}',
            '${escapeQuestionHTML(chapter.id)}',
            '${escapeQuestionHTML(chapter.title)}'
        );
    "
    style="
        margin-top:12px;
        padding:6px 12px;
        border:none;
        border-radius:8px;
        background:var(--primary-color);
        color:#fff;
        font-size:12px;
        font-weight:800;
        cursor:pointer;
    "
>
    ✏️ ویرایش
</button>

                    </div>

                </div>

            </section>
        `;


        const back =
            document.getElementById(
                'm1-questions-back'
            );


        if (back) {

            back.onclick =
            function () {

                if (
                    typeof window.openLesson ===
                    'function'
                ) {

                    window.openLesson(
                        lessonKey,
                        lessonName
                    );
                }
            };
        }


        window.scrollTo({
            top:0,
            behavior:'smooth'
        });
    };


    /* ============================================================
       مدیریت سوالات
       ============================================================ */

    window.showMiddle1QuestionManager =
    function (
        lessonKey,
        lessonName,
        category
    ) {

        const container =
            document.getElementById(
                'mainAppContent'
            );


        if (!container) {

            return;
        }


        const safeCategory =
            normalizeM1Category(
                category
            );


        const title =
            getM1CategoryTitle(
                safeCategory
            );


        let questions =
            getM1Questions(
                lessonKey,
                safeCategory
            );


        container.innerHTML = `

            <section
                class="glass-card fade-in-up"
                style="
                    padding:25px;
                "
            >

                <button
                    type="button"
                    id="m1-admin-back"
                    style="
                        border:none;
                        padding:10px 18px;
                        border-radius:10px;
                        cursor:pointer;
                        background:var(--primary);
                        color:white;
                        font-family:inherit;
                        font-weight:800;
                        margin-bottom:25px;
                    "
                >
                    ← بازگشت
                </button>


                <div
                    style="
                        text-align:center;
                        margin-bottom:25px;
                    "
                >

                    <h2
                        style="
                            margin:0;
                            font-size:24px;
                            font-weight:900;
                        "
                    >
                        مدیریت ${escapeM1HTML(title)}
                    </h2>


                    <p
                        style="
                            margin-top:8px;
                            color:var(--text-muted);
                        "
                    >
                        درس ${escapeM1HTML(lessonName)}
                    </p>

                </div>


                <div
                    id="m1-admin-question-list"
                ></div>


                <button
                    type="button"
                    id="m1-admin-add"
                    style="
                        width:100%;
                        border:none;
                        padding:14px;
                        border-radius:12px;
                        cursor:pointer;
                        background:#16a34a;
                        color:white;
                        font-family:inherit;
                        font-size:15px;
                        font-weight:900;
                        margin-top:10px;
                    "
                >
                    ＋ افزودن سوال جدید
                </button>


                <button
                    type="button"
                    id="m1-admin-save"
                    style="
                        width:100%;
                        border:none;
                        padding:15px;
                        border-radius:12px;
                        cursor:pointer;
                        background:#065f46;
                        color:white;
                        font-family:inherit;
                        font-size:16px;
                        font-weight:900;
                        margin-top:12px;
                    "
                >
                    💾 ذخیره سوالات
                </button>

            </section>
        `;


        const listContainer =
            document.getElementById(
                'm1-admin-question-list'
            );


        function renderAdminQuestions() {

            if (!listContainer) {
                return;
            }


            questions =
                Array.isArray(questions)
                    ? questions
                    : [];


            if (!questions.length) {

                listContainer.innerHTML = `

                    <div
                        id="m1-admin-empty"
                        style="
                            text-align:center;
                            padding:35px 15px;
                            border:2px dashed var(--card-border);
                            border-radius:15px;
                            color:var(--text-muted);
                            margin-bottom:15px;
                        "
                    >

                        <div
                            style="
                                font-size:45px;
                                margin-bottom:10px;
                            "
                        >
                            📝
                        </div>


                        <strong>
                            هنوز سوالی ثبت نشده است
                        </strong>

                    </div>
                `;

                return;
            }


            listContainer.innerHTML =
                questions.map(
                    function (
                        question,
                        index
                    ) {

                        const text =
                            typeof question ===
                            'string'
                                ? question
                                : (
                                    question &&
                                    question.text
                                        ? question.text
                                        : ''
                                );


                        return `

                            <div
                                class="m1-admin-question"
                                data-index="${index}"
                                style="
                                    padding:16px;
                                    border:1px solid var(--card-border);
                                    border-radius:14px;
                                    margin-bottom:15px;
                                    background:var(--card-bg);
                                "
                            >

                                <div
                                    style="
                                        display:flex;
                                        justify-content:space-between;
                                        align-items:center;
                                        gap:10px;
                                        margin-bottom:10px;
                                    "
                                >

                                    <strong>
                                        سوال ${index + 1}
                                    </strong>


                                    <button
                                        type="button"
                                        class="m1-admin-delete"
                                        data-index="${index}"
                                        style="
                                            border:none;
                                            padding:7px 12px;
                                            border-radius:8px;
                                            cursor:pointer;
                                            background:#dc2626;
                                            color:white;
                                            font-family:inherit;
                                            font-weight:800;
                                        "
                                    >
                                        🗑 حذف
                                    </button>

                                </div>


                                <textarea
                                    class="m1-admin-input" aria-label="متن سوال"
                                    data-index="${index}"
                                    style="
                                        width:100%;
                                        min-height:100px;
                                        box-sizing:border-box;
                                        resize:vertical;
                                        padding:12px;
                                        border-radius:10px;
                                        border:1px solid var(--card-border);
                                        background:var(--input-bg, var(--card-bg));
                                        color:var(--text-color);
                                        font-family:inherit;
                                        font-size:15px;
                                        line-height:2;
                                    "
                                    placeholder="متن سوال را بنویسید..."
                                >${escapeM1HTML(text)}</textarea>

                            </div>
                        `;
                    }
                ).join('');
        }


        renderAdminQuestions();


        /* ========================================================
           افزودن سوال
           ======================================================== */

        const addButton =
            document.getElementById(
                'm1-admin-add'
            );


        if (addButton) {

            addButton.onclick =
            function () {

                questions.push({
                    text:''
                });


                renderAdminQuestions();


                const inputs =
                    listContainer.querySelectorAll(
                        '.m1-admin-input'
                    );


                if (inputs.length) {

                    const last =
                        inputs[
                            inputs.length - 1
                        ];


                    last.focus();


                    last.scrollIntoView({
                        behavior:'smooth',
                        block:'center'
                    });
                }
            };
        }


        /* ========================================================
           حذف سوال
           ======================================================== */

        if (listContainer) {

            listContainer.addEventListener(
                'click',
                function (event) {

                    const button =
                        event.target.closest(
                            '.m1-admin-delete'
                        );


                    if (!button) {
                        return;
                    }


                    const index =
                        Number(
                            button.dataset.index
                        );


                    if (
                        !Number.isInteger(index) ||
                        index < 0 ||
                        index >= questions.length
                    ) {
                        return;
                    }


                    if (
                        !confirm(
                            'آیا از حذف این سوال مطمئن هستید؟'
                        )
                    ) {
                        return;
                    }


                    questions.splice(
                        index,
                        1
                    );


                    renderAdminQuestions();
                }
            );
        }


        /* ========================================================
           ذخیره
           ======================================================== */

        const saveButton =
            document.getElementById(
                'm1-admin-save'
            );


        if (saveButton) {

            saveButton.onclick =
            async function () {

                const inputs =
                    listContainer.querySelectorAll(
                        '.m1-admin-input'
                    );


                const finalQuestions =
                    [];


                inputs.forEach(
                    function (input) {

                        const text =
                            input.value.trim();


                        if (text !== '') {

                            finalQuestions.push({
                                text:text
                            });
                        }
                    }
                );


                const success =
                    saveM1Questions(
                        lessonKey,
                        safeCategory,
                        finalQuestions
                    );

                if (!success) return;

                questions = finalQuestions;

                // ذخیره محلی کافی نیست؛ نسخه مشترک درس را هم به Supabase بفرست.
                if (typeof saveLmsLessonToCloud === 'function') {
                    const cloudData = {
                        textbook: getM1Questions(lessonKey, 'textbook'),
                        firstTerm: getM1Questions(lessonKey, 'firstTerm'),
                        secondTerm: getM1Questions(lessonKey, 'secondTerm')
                    };
                    const cloudSaved = await saveLmsLessonToCloud(lessonKey, cloudData);
                    if (!cloudSaved) {
                        alert('سوالات روی همین دستگاه ذخیره شدند، اما ذخیره آنلاین تأیید نشد. لطفاً اتصال Supabase و سطح دسترسی مدیر را بررسی کنید.');
                        return;
                    }
                } else {
                    alert('تابع ذخیره آنلاین سوالات در دسترس نیست.');
                    return;
                }

                alert(
                    'سوالات با موفقیت در دستگاه و سرور ذخیره شدند.'
                );


                renderAdminQuestions();
            };
        }


        /* ========================================================
           بازگشت
           ======================================================== */

        const backButton =
            document.getElementById(
                'm1-admin-back'
            );


        if (backButton) {

            backButton.onclick =
            function () {

                if (
                    typeof window.openLessonQuestions ===
                    'function'
                ) {

                    window.openLessonQuestions(
                        lessonKey,
                        lessonName
                    );
                }
            };
        }
    };


    /* ============================================================
       اتصال دکمه‌های قدیمی مدیریت
       ============================================================ */

    window.openQuestionManager =
    function (
        lessonKey,
        lessonName,
        category
    ) {

        window.showMiddle1QuestionManager(
            lessonKey,
            lessonName,
            category
        );
    };


    /* ============================================================
       توابع کمکی عمومی
       ============================================================ */

    window.getM1FinalQuestions =
        getM1Questions;


    window.saveM1FinalQuestions =
        saveM1Questions;


    /* ============================================================
       مهاجرت اطلاعات قدیمی
       ============================================================ */

    function migrateM1OldData() {

        try {

            const data =
                readM1Questions();


            let changed =
                false;


            if (
                typeof lessonQuestionsData !==
                'undefined' &&
                lessonQuestionsData
            ) {

                Object.keys(
                    lessonQuestionsData
                ).forEach(
                    function (lessonKey) {

                        const old =
                            lessonQuestionsData[
                                lessonKey
                            ];


                        if (
                            !old ||
                            typeof old !==
                            'object'
                        ) {
                            return;
                        }


                        [
                            'textbook',
                            'firstTerm',
                            'secondTerm'
                        ].forEach(
                            function (category) {

                                const key =
                                    getM1QuestionKey(
                                        lessonKey,
                                        category
                                    );


                                if (
                                    Object.prototype.hasOwnProperty.call(
                                        data,
                                        key
                                    )
                                ) {
                                    return;
                                }


                                let list =
                                    old[category];


                                if (
                                    !Array.isArray(list)
                                ) {

                                    const oldName =
                                        category ===
                                        'firstTerm'
                                            ? 'first-term'
                                            : category ===
                                              'secondTerm'
                                                ? 'second-term'
                                                : 'textbook';


                                    list =
                                        old[
                                            oldName
                                        ];
                                }


                                if (
                                    Array.isArray(
                                        list
                                    ) &&
                                    list.length
                                ) {

                                    data[key] =
                                        list;

                                    changed =
                                        true;
                                }
                            }
                        );
                    }
                );
            }


            if (changed) {

                writeM1Questions(
                    data
                );
            }

        } catch (error) {

            console.error(
                'خطا در انتقال اطلاعات قدیمی:',
                error
            );
        }
    }


    /* ============================================================
       اجرای اولیه
       ============================================================ */

    function initializeM1FinalSystem() {

        migrateM1OldData();

        console.log(
            '✅ سیستم نهایی سوالات متوسطه اول فعال شد.'
        );
    }


    if (
        document.readyState ===
        'loading'
    ) {

        document.addEventListener(
            'DOMContentLoaded',
            initializeM1FinalSystem
        );

    } else {

        initializeM1FinalSystem();
    }


})();

/* =========================================================
   سیستم فیلم‌های آموزشی - نسخه امن
   متوسطه اول + متوسطه دوم
   ========================================================= */

;
/* js/questions-flow-04-video-and-navigation-init.js */
/* Original video/navigation/menu initialization after the question runtime blocks. */
window._lessonVideosPreviousHTML = null;
window._lessonVideosPreviousView = null;


/* =========================================================
   لیست فیلم‌های یک کتاب
   ========================================================= */


/* questions function preloaded: openLessonVideos */



/* =========================================================
   بازگشت از لیست فیلم‌ها به صفحه همان درس
   ========================================================= */


/* questions function preloaded: openLessonVideosBack */



/* =========================================================
   ورود به فیلم یک درس
   ========================================================= */


/* questions function preloaded: openLessonVideoChapter */


/* =========================================================
   کنترل نوار ناوبری هنگام اسکرول
   ========================================================= */

const mainHeader =
    document.querySelector('.top-navbar');

const pageNavigationBar =
    document.querySelector('.page-navigation-bar');



/* questions function preloaded: updateCompactNavigation */


/* هنگام اسکرول */
window.addEventListener(
    'scroll',
    updateCompactNavigation,
    { passive: true }
);


/* هنگام بارگذاری */
window.addEventListener(
    'load',
    updateCompactNavigation
);


/* هنگام تغییر اندازه صفحه */
window.addEventListener(
    'resize',
    updateCompactNavigation
);

/* =========================================================
   کنترل هدر دوم هنگام اسکرول
   ========================================================= */

(function () {

    const secondNavbar =
        document.getElementById('atrakSecondNavbar') ||
        document.getElementById('secondMainNavbar');

    if (!secondNavbar) return;


    function updateSecondNavbarOnScroll() {
        // Do not pin or collapse the second row on desktop or mobile.
        secondNavbar.classList.remove('second-nav-scrolled', 'atrak-header-away');
    }


    window.addEventListener(
        'scroll',
        updateSecondNavbarOnScroll,
        { passive: true }
    );


    window.addEventListener(
        'load',
        updateSecondNavbarOnScroll
    );

})();


/* جای منوی بازشده در موبایل با اسکرول/تغییر اندازه به‌روز شود */
(function(){
    function repositionOpenAtrakDropdowns(){
        if (!window.matchMedia('(max-width:700px)').matches) return;
        document.querySelectorAll('.atrak-second-dropdown.open').forEach(function(target){
            const button = target.querySelector('.atrak-second-dropdown-button');
            const menu = target.querySelector('.atrak-services-menu, .atrak-remote-menu, .atrak-maghta-menu');
            if(!button || !menu) return;
            const rect = button.getBoundingClientRect();
            menu.style.position = 'fixed';
            menu.style.top = Math.round(rect.bottom + 6) + 'px';
            menu.style.left = '8px';
            menu.style.right = 'auto';
            menu.style.zIndex = '999999';
        });
    }
    window.addEventListener('resize', repositionOpenAtrakDropdowns, {passive:true});
    window.addEventListener('scroll', repositionOpenAtrakDropdowns, {passive:true});
})();

/* =========================================================
   پیام موقت برای بخش‌هایی که فعلاً فعال نیستند
   ========================================================= */


/* questions function preloaded: secondNavMessage */


/* =========================================================
   باز و بسته شدن منوهای هدر دوم با کلیک
   ========================================================= */

(function () {

    const dropdowns =
        document.querySelectorAll(
            '.second-nav-dropdown'
        );

    if (!dropdowns.length) return;


    dropdowns.forEach(function (dropdown) {

        const button =
            dropdown.querySelector(
                '.second-nav-dropdown-btn'
            );

        if (!button) return;


        /* ---------------------------------------------
           کلیک روی دکمه
           --------------------------------------------- */

        button.addEventListener('click', function (event) {

            event.preventDefault();

            event.stopPropagation();


            const wasOpen =
                dropdown.classList.contains(
                    'menu-open'
                );


            /* اول همه منوها بسته شوند */
            dropdowns.forEach(function (item) {

                item.classList.remove(
                    'menu-open'
                );

            });


            /* اگر قبلاً بسته بود، بازش کن */
            if (!wasOpen) {

                dropdown.classList.add(
                    'menu-open'
                );

            }

        });


        /* ---------------------------------------------
           کلیک داخل خود منو
           منو را نبند
           --------------------------------------------- */

        const menus =
            dropdown.querySelectorAll(
                '.second-services-menu, .second-remote-menu'
            );


        menus.forEach(function (menu) {

            menu.addEventListener(
                'click',
                function (event) {

                    event.stopPropagation();

                }
            );

        });

    });


    /* ---------------------------------------------
       کلیک بیرون از منو = بستن
       --------------------------------------------- */

    document.addEventListener(
        'click',
        function (event) {

            const clickedInsideDropdown =
                event.target.closest(
                    '.second-nav-dropdown'
                );


            if (!clickedInsideDropdown) {

                dropdowns.forEach(function (dropdown) {

                    dropdown.classList.remove(
                        'menu-open'
                    );

                });

            }

        }
    );

})();

;
/* js/news.js */
(function(){
    function renderAtrakHomeNewsCards(){
        const grid=document.getElementById('atrakHomeNewsTrack');
        if(!grid || typeof getAtrakNews!=='function') return;
        let news=[];
        try{ news=typeof sortAtrakNews==='function' ? sortAtrakNews(getAtrakNews()) : getAtrakNews(); }catch(e){ news=[]; }
        if(!Array.isArray(news)) news=[];
        if(!news.length){
            grid.innerHTML='<div class="atrak-home-news-empty">هنوز خبری منتشر نشده است.</div>';
            return;
        }
        grid.innerHTML=news.map(function(item){
            const esc=(v)=>typeof escapeAtrakNewsHTML==='function' ? escapeAtrakNewsHTML(v) : String(v??'');
            const img=esc(item.image || defaultImages.slide1);
            const title=esc(item.title || 'خبر مدرسه');
            const date=typeof formatAtrakNewsDate==='function' ? formatAtrakNewsDate(item.date) : (item.date||'');
            const id=esc(item.id || '');
            return `<article class="atrak-home-news-card" onclick="openAtrakNews('${id}')">
                <img src="${img}" alt="${title}" loading="lazy" onerror="this.src='${esc(defaultImages.slide1)}'" decoding="async">
                <div class="atrak-home-news-card-body">
                    <h3>${title}</h3>
                    <div class="atrak-home-news-date">${date}</div>
                    <div class="atrak-home-news-more">مشاهده خبر ←</div>
                </div>
            </article>`;
        }).join('');
    }
    window.renderAtrakHomeNewsCards=renderAtrakHomeNewsCards;

    if(typeof window.renderAtrakNews==='function'){
        const originalRender=window.renderAtrakNews;
        window.renderAtrakNews=function(){
            try{ originalRender.apply(this,arguments); }catch(e){ console.warn('اخبار اصلی:',e); }
            renderAtrakHomeNewsCards();
        };
    }

    function refresh(){
        renderAtrakHomeNewsCards();
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',refresh);
    else refresh();
    setTimeout(refresh,300);
    setTimeout(refresh,1200);
})();
;
/* js/comments.js */
'use strict';

/* =========================================================
   ATRAK COMMENTS
   نسخه بازنویسی‌شده
   ========================================================= */

const ATRAK_COMMENTS_KEY = 'atrak_comments_v40';
const ATRAK_COMMENTS_TABLE = 'site_comments';
const ATRAK_COMMENTS_MAX = 2000;

let atrakCommentsRoot = null;
let atrakCommentsObserver = null;
let atrakCommentsRefreshTimer = null;
let atrakCommentsRefreshToken = 0;
let atrakCommentsBoundForm = null;
let atrakCommentsBoundRoot = null;


/* =========================================================
   ابزارهای عمومی
   ========================================================= */

function atrakCommentsEsc(value) {

    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}


function atrakCommentsGetRoot() {

    return document.getElementById('atrak-comments-root');
}


function atrakCommentsGetPageKey() {

    const root = atrakCommentsGetRoot();

    if (!root) {
        return '';
    }

    return (
        root.getAttribute('data-page-key') ||
        'unknown-page'
    );
}


function atrakCommentsIsAdmin() {

    try {

        if (
            typeof state !== 'undefined' &&
            state
        ) {
            return !!state.isAdmin;
        }

    } catch (error) {}

    try {

        return document.body.classList.contains('admin-mode');

    } catch (error) {

        return false;
    }
}


function atrakCommentsGetName() {

    try {

        if (
            typeof getSavedStudentUsername === 'function'
        ) {

            const value =
                String(
                    getSavedStudentUsername() || ''
                ).trim();

            if (value) {
                return value;
            }
        }

    } catch (error) {}


    try {

        if (
            typeof getStudentSession === 'function'
        ) {

            const session =
                getStudentSession();

            if (
                session &&
                session.username
            ) {

                return String(
                    session.username
                ).trim();
            }
        }

    } catch (error) {}


    return 'ناشناس';
}


function atrakCommentsCreateId() {

    return (
        'c_' +
        Date.now().toString(36) +
        '_' +
        Math.random()
            .toString(36)
            .slice(2, 9)
    );
}


function atrakCommentsFormatDate(value) {

    try {

        return new Date(value).toLocaleString(
            'fa-IR',
            {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            }
        );

    } catch (error) {

        return '';
    }
}


function atrakCommentsMessage(
    root,
    text,
    error
) {

    if (!root) {
        return;
    }

    const element =
        root.querySelector(
            '#atrak-comment-status'
        );

    if (!element) {
        return;
    }

    element.textContent = text || '';

    element.className =
        'atrak-comment-status' +
        (error ? ' error' : '');
}


/* =========================================================
   Local Storage
   ========================================================= */

function atrakCommentsReadLocal() {

    try {

        const data =
            JSON.parse(
                localStorage.getItem(
                    ATRAK_COMMENTS_KEY
                ) || '[]'
            );

        return Array.isArray(data)
            ? data
            : [];

    } catch (error) {

        return [];
    }
}


function atrakCommentsWriteLocal(items) {

    try {

        localStorage.setItem(
            ATRAK_COMMENTS_KEY,
            JSON.stringify(items)
        );

    } catch (error) {

        console.error(
            'ذخیره محلی نظرات ناموفق بود:',
            error
        );
    }
}


/* =========================================================
   Supabase
   ========================================================= */

function atrakCommentsConfigured() {

    return (
        typeof SUPABASE_URL === 'string' &&
        SUPABASE_URL.trim() !== '' &&
        typeof SUPABASE_ANON_KEY === 'string' &&
        SUPABASE_ANON_KEY.trim() !== ''
    );
}

/*
 * The admin panel is authenticated with Supabase Auth. The comments API must
 * send that verified user JWT for admin-only reads/moderation; the publishable
 * key alone identifies the request as anon and cannot authorize the admin.
 * Public submissions continue to send only the publishable key.
 */
function atrakCommentsGetAdminAccessToken() {
    if (!atrakCommentsIsAdmin()) return '';

    let token = '';
    try {
        if (typeof atrakAdminAccessToken !== 'undefined') {
            token = String(atrakAdminAccessToken || '').trim();
        }
    } catch (error) {}

    if (!token) {
        try {
            token = String(
                sessionStorage.getItem('atrak_admin_access_token') || ''
            ).trim();
        } catch (error) {}
    }

    return token;
}


async function atrakCommentsRest(
    path,
    options
) {

    if (!atrakCommentsConfigured()) {

        throw new Error(
            'Supabase تنظیم نشده است.'
        );
    }

    const controller =
        new AbortController();

    const timeout =
        setTimeout(
            function () {
                controller.abort();
            },
            7000
        );


    try {

        const requestOptions =
            options || {};


        const headers =
            Object.assign(
                {
                    'apikey':
                        SUPABASE_ANON_KEY,

                    'Content-Type':
                        'application/json'
                },

                requestOptions.headers || {}
            );

        // For admins, forward the Supabase Auth JWT (never the publishable key
        // as a bearer token). This allows RLS policies based on auth.uid() to
        // expose pending comments and permit approve/reject updates.
        const adminAccessToken =
            atrakCommentsGetAdminAccessToken();
        if (adminAccessToken) {
            headers.Authorization = 'Bearer ' + adminAccessToken;
        }


        const response =
            await fetch(
                SUPABASE_URL +
                '/rest/v1/' +
                path,

                Object.assign(
                    {},
                    requestOptions,

                    {
                        headers: headers,
                        signal: controller.signal
                    }
                )
            );


        const text =
            await response.text();


        let data = null;


        try {

            data =
                text
                    ? JSON.parse(text)
                    : null;

        } catch (error) {

            data = text;
        }


        if (!response.ok) {

            console.error(
                'Supabase Comments Error:',
                {
                    status:
                        response.status,

                    data:
                        data
                }
            );


            throw new Error(
                data &&
                data.message
                    ? data.message
                    : 'Supabase ' +
                      response.status
            );
        }


        return data;

    } finally {

        clearTimeout(timeout);
    }
}


/* =========================================================
   دریافت نظرات از Supabase
   ========================================================= */

async function atrakCommentsFetchCloud(
    pageKey
) {

    let filter =
        '&status=eq.approved';


    if (
        atrakCommentsIsAdmin()
    ) {

        filter =
            '&status=in.(approved,pending)';
    }


    return await atrakCommentsRest(
        ATRAK_COMMENTS_TABLE +
        '?page_key=eq.' +
        encodeURIComponent(pageKey) +
        filter +
        '&order=created_at.desc&select=*',
        {
            method: 'GET'
        }
    );
}


/* =========================================================
   ثبت نظر در Supabase
   ========================================================= */

async function atrakCommentsInsertCloud(
    row
) {

    return await atrakCommentsRest(
        ATRAK_COMMENTS_TABLE,
        {
            method: 'POST',

            headers: {
                'Prefer':
                    'return=minimal'
            },

            body:
                JSON.stringify(row)
        }
    );
}


/* =========================================================
   تأیید / رد نظر
   ========================================================= */

async function atrakCommentsModerateCloud(
    commentId,
    status
) {

    return await atrakCommentsRest(

        ATRAK_COMMENTS_TABLE +
        '?id=eq.' +
        encodeURIComponent(commentId),

        {
            method: 'PATCH',

            headers: {
                'Prefer':
                    'return=minimal'
            },

            body:
                JSON.stringify({
                    status: status
                })
        }
    );
}


/* =========================================================
   دریافت اطلاعات
   ========================================================= */

async function atrakCommentsGetItems(
    pageKey
) {

    try {

        const cloud =
            await atrakCommentsFetchCloud(
                pageKey
            );


        const items =
            Array.isArray(cloud)
                ? cloud
                : [];


        atrakCommentsWriteLocal(
            items
        );


        return {
            items: items,
            cloud: true
        };


    } catch (error) {

        console.error(
            'دریافت نظرات از Supabase ناموفق بود:',
            error
        );


        const local =
            atrakCommentsReadLocal()
                .filter(
                    function (item) {

                        return (
                            item &&
                            item.page_key ===
                                pageKey
                        );
                    }
                );


        return {
            items: local,
            cloud: false,
            error: error
        };
    }
}


/* =========================================================
   ساخت HTML نظر
   ========================================================= */

function atrakCommentsItemHTML(
    item,
    showAdminButtons
) {

    let adminHTML = '';


    if (showAdminButtons && item.status === 'approved') {

        // Published comments can be returned to the moderation queue.
        // The action changes only status; it never deletes the comment.
        adminHTML =
            '<div class="atrak-admin-actions">' +
                '<button ' +
                    'type="button" ' +
                    'class="atrak-unpublish" ' +
                    'data-c-action="pending" ' +
                    'data-c-id="' +
                    atrakCommentsEsc(item.id) +
                    '" aria-label="لغو انتشار این نظر">' +
                    'لغو انتشار' +
                '</button>' +
            '</div>';

    } else if (showAdminButtons && item.status === 'pending') {

        adminHTML =
            '<div class="atrak-admin-actions">' +
                '<button ' +
                    'type="button" ' +
                    'class="atrak-approve" ' +
                    'data-c-action="approved" ' +
                    'data-c-id="' +
                    atrakCommentsEsc(item.id) +
                    '">' +
                    'تأیید و انتشار' +
                '</button>' +
                '<button ' +
                    'type="button" ' +
                    'class="atrak-reject" ' +
                    'data-c-action="rejected" ' +
                    'data-c-id="' +
                    atrakCommentsEsc(item.id) +
                    '">' +
                    'رد نظر' +
                '</button>' +
            '</div>';
    }


    return (

        '<article class="atrak-comment-item">' +

            '<div class="atrak-comment-head">' +

                '<span class="atrak-comment-author">' +
                    atrakCommentsEsc(
                        item.commenter_name ||
                        item.author_name ||
                        'ناشناس'
                    ) +
                '</span>' +

                '<span class="atrak-comment-date">' +
                    atrakCommentsEsc(
                        atrakCommentsFormatDate(
                            item.created_at
                        )
                    ) +
                '</span>' +

            '</div>' +

            '<div class="atrak-comment-text">' +
                atrakCommentsEsc(
                    item.content || ''
                ) +
            '</div>' +

            adminHTML +

        '</article>'
    );
}


/* =========================================================
   نمایش نظرات
   ========================================================= */

async function atrakCommentsRefresh() {

    const root =
        atrakCommentsGetRoot();


    if (!root) {
        return;
    }


    const pageKey =
        atrakCommentsGetPageKey();


    if (!pageKey || pageKey === 'home') {
        return;
    }


    const token =
        ++atrakCommentsRefreshToken;


    const result =
        await atrakCommentsGetItems(
            pageKey
        );


    if (
        token !==
            atrakCommentsRefreshToken
    ) {
        return;
    }


    if (!root.isConnected) {
        return;
    }


    const items =
        Array.isArray(result.items)
            ? result.items
            : [];


    const approved =
        items.filter(
            function (item) {

                return (
                    item &&
                    item.status ===
                        'approved'
                );
            }
        );


    const pending =
        items.filter(
            function (item) {

                return (
                    item &&
                    item.status ===
                        'pending'
                );
            }
        );


    const approvedList =
        root.querySelector(
            '#atrak-approved-list'
        );


    const pendingList =
        root.querySelector(
            '#atrak-pending-list'
        );


    const adminPanel =
        root.querySelector(
            '#atrak-admin-comments'
        );


    const author =
        root.querySelector(
            '#atrak-comment-author'
        );


    if (author) {

        author.textContent =
            atrakCommentsGetName();
    }


    if (approvedList) {

        if (approved.length) {

            approvedList.innerHTML =
                approved
                    .map(
                        function (item) {

                            return (
                                atrakCommentsItemHTML(
                                    item,
                                    atrakCommentsIsAdmin()
                                )
                            );
                        }
                    )
                    .join('');

        } else {

            approvedList.innerHTML =
                '<div class="atrak-empty">' +
                'هنوز نظری برای این بخش منتشر نشده است.' +
                '</div>';
        }
    }


    if (adminPanel) {

        adminPanel.hidden =
            !atrakCommentsIsAdmin();


        if (
            atrakCommentsIsAdmin() &&
            pendingList
        ) {

            if (pending.length) {

                pendingList.innerHTML =
                    pending
                        .map(
                            function (item) {

                                return (
                                    atrakCommentsItemHTML(
                                        item,
                                        true
                                    )
                                );
                            }
                        )
                        .join('');

            } else {

                pendingList.innerHTML =
                    '<div class="atrak-empty">' +
                    'نظر در انتظار بررسی وجود ندارد.' +
                    '</div>';
            }
        }
    }


    if (result.cloud) {

        atrakCommentsMessage(
            root,
            'نظرات این بخش آماده است.',
            false
        );

    } else {

        atrakCommentsMessage(
            root,
            'نظرات محلی نمایش داده شدند؛ اتصال Supabase برای همگام‌سازی بررسی شود.',
            true
        );
    }


    atrakCommentsBind(root, pageKey);
}


/* =========================================================
   جلوگیری از خروج صفحه هنگام ثبت فرم
   ========================================================= */

function atrakCommentsBind(
    root,
    pageKey
) {

    const form =
        root.querySelector(
            '#atrak-comment-form'
        );


    if (!form) {
        return;
    }


    /*
     * اگر همین فرم قبلاً متصل شده،
     * دوباره listener ایجاد نمی‌کنیم.
     */

    if (
        atrakCommentsBoundForm === form
    ) {

        return;
    }


    atrakCommentsBoundForm =
        form;

    atrakCommentsBoundRoot =
        root;


    form.addEventListener(
        'submit',
        async function (event) {

            /*
             * بسیار مهم:
             * هیچ submit معمولی فرم
             * اجازه اجرا ندارد.
             */

            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();


            const input =
                form.querySelector(
                    '#atrak-comment-input'
                );


            const button =
                form.querySelector(
                    'button[type="submit"]'
                ) ||
                form.querySelector(
                    'button'
                );


            if (!input || !button) {

                console.error(
                    'فیلد یا دکمه ثبت نظر پیدا نشد.'
                );

                return;
            }


            const content =
                String(
                    input.value || ''
                ).trim();


            if (!content) {

                atrakCommentsMessage(
                    root,
                    'لطفاً متن نظر را وارد کنید.',
                    true
                );

                input.focus();

                return;
            }


            if (
                content.length >
                ATRAK_COMMENTS_MAX
            ) {

                atrakCommentsMessage(
                    root,
                    'متن نظر بیش از حد طولانی است.',
                    true
                );

                return;
            }


           const row = {
    page_key: pageKey,
    commenter_name: atrakCommentsGetName() || 'ناشناس',
    content: content,
    status: 'pending',
    created_at: new Date().toISOString()
};


            button.disabled =
                true;


            atrakCommentsMessage(
                root,
                'در حال ثبت نظر...',
                false
            );


            let cloudSaved =
                false;


            try {

                await
                    atrakCommentsInsertCloud(
                        row
                    );


                cloudSaved =
                    true;


                console.log(
                    'نظر با موفقیت ثبت شد.',
                    row
                );


            } catch (error) {

                console.error(
                    'ثبت نظر در Supabase ناموفق بود:',
                    error
                );


                /*
                 * اگر Supabase در دسترس نبود،
                 * نسخه محلی نگه داشته می‌شود.
                 */

                const local =
                    atrakCommentsReadLocal();


                local.unshift(row);


                atrakCommentsWriteLocal(
                    local
                );
            }


            /*
             * فقط فرم را پاک می‌کنیم.
             *
             * هیچ refresh
             * هیچ renderCurrentView
             * هیچ location
             * هیچ تغییر صفحه
             * اینجا انجام نمی‌شود.
             */

            input.value = '';


            button.disabled =
                false;


            if (cloudSaved) {

                atrakCommentsMessage(
                    root,
                    'نظر شما ثبت شد و پس از تأیید مدیریت منتشر می‌شود.',
                    false
                );

            } else {

                atrakCommentsMessage(
                    root,
                    'نظر روی این دستگاه ذخیره شد؛ اتصال Supabase برقرار نشد.',
                    true
                );
            }


            /*
             * جلوگیری مضاعف از رفتار submit
             */

            return false;

        },
        true
    );


    /*
     * دکمه‌های مدیریت
     */

    root.addEventListener(
        'click',
        async function (event) {

            const button =
                event.target.closest(
                    '[data-c-action]'
                );


            if (!button) {
                return;
            }


            if (
                !atrakCommentsIsAdmin()
            ) {
                return;
            }


            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();


            const commentId =
                button.getAttribute(
                    'data-c-id'
                );


            const status =
                button.getAttribute(
                    'data-c-action'
                );


            if (
                !commentId ||
                !['approved', 'rejected', 'pending'].includes(status)
            ) {
                return;
            }

            if (status === 'pending') {
                const confirmed = window.confirm(
                    'با لغو انتشار، این نظر از دید عموم مخفی و به فهرست انتظار تأیید بازمی‌گردد. ادامه می‌دهید؟'
                );
                if (!confirmed) return;
            }

            button.disabled = true;
            button.setAttribute('aria-busy', 'true');

            atrakCommentsMessage(
                root,
                status === 'pending'
                    ? 'در حال لغو انتشار نظر...'
                    : 'در حال ذخیره تصمیم مدیریت...',
                false
            );


            try {

                await
                    atrakCommentsModerateCloud(
                        commentId,
                        status
                    );


                /*
                 * فقط بعد از عملیات مدیریت
                 * لیست را دوباره می‌خوانیم.
                 */

                await
                    atrakCommentsRefresh();

                const successMessage = status === 'pending'
                    ? 'انتشار نظر لغو شد؛ نظر به فهرست انتظار تأیید بازگشت.'
                    : status === 'approved'
                        ? 'نظر با موفقیت منتشر شد.'
                        : 'نظر رد شد.';

                atrakCommentsMessage(
                    root,
                    successMessage,
                    false
                );

            } catch (error) {

                console.error(
                    'مدیریت نظر در Supabase ناموفق بود:',
                    error
                );


                const local =
                    atrakCommentsReadLocal();


                const updated =
                    local.map(
                        function (item) {

                            if (
                                String(item.id) ===
                                String(commentId)
                            ) {

                                return Object.assign(
                                    {},
                                    item,
                                    {
                                        status:
                                            status
                                    }
                                );
                            }


                            return item;
                        }
                    );


                atrakCommentsWriteLocal(
                    updated
                );


                await
                    atrakCommentsRefresh();


                atrakCommentsMessage(
                    root,
                    'تصمیم مدیریت روی این دستگاه ذخیره شد؛ اتصال Supabase برقرار نشد.',
                    true
                );
            }

        },
        true
    );
}


/* =========================================================
   شروع سیستم
   ========================================================= */

function atrakCommentsSchedule() {

    clearTimeout(
        atrakCommentsRefreshTimer
    );


    atrakCommentsRefreshTimer =
        setTimeout(
            function () {

                atrakCommentsRefresh();

            },
            150
        );
}


/* =========================================================
   تشخیص تغییر صفحه
   ========================================================= */

function atrakCommentsObserve() {

    const main =
        document.getElementById(
            'mainAppContent'
        );


    if (
        !main ||
        atrakCommentsObserver
    ) {
        return;
    }


    atrakCommentsObserver =
        new MutationObserver(
            function (mutations) {

                let changed =
                    false;


                for (
                    const mutation
                    of mutations
                ) {

                    if (
                        mutation.type ===
                        'childList'
                    ) {

                        changed =
                            true;

                        break;
                    }
                }


                if (changed) {

                    /*
                     * اگر صفحه واقعاً عوض شده باشد،
                     * listener قبلی مربوط به root قبلی است.
                     */

                    const currentRoot =
                        atrakCommentsGetRoot();


                    if (
                        currentRoot !==
                        atrakCommentsBoundRoot
                    ) {

                        atrakCommentsBoundForm =
                            null;

                        atrakCommentsBoundRoot =
                            null;

                        atrakCommentsSchedule();
                    }
                }
            }
        );


    atrakCommentsObserver.observe(
        main,
        {
            childList: true,
            subtree: true
        }
    );
}


/* =========================================================
   توابع قابل استفاده توسط سایت
   ========================================================= */

window.atrakRefreshComments =
    function () {

        atrakCommentsSchedule();
    };


window.atrakBindCommentsCurrentPage =
    function () {

        atrakCommentsSchedule();
    };


/* =========================================================
   شروع
   ========================================================= */

function atrakCommentsStart() {

    console.log(
        '✅ comments.js با موفقیت بارگذاری شد.'
    );


    atrakCommentsObserve();


    setTimeout(
        function () {

            atrakCommentsSchedule();

        },
        200
    );
}


if (
    document.readyState ===
    'loading'
) {

    document.addEventListener(
        'DOMContentLoaded',
        atrakCommentsStart,
        {
            once: true
        }
    );

} else {

    atrakCommentsStart();
}


window.addEventListener(
    'online',
    function () {

        atrakCommentsSchedule();

    }
);
;
/* js/honors.js */
/* =========================================================
   افتخارآفرینان اترک  —  نسخه اصلاح‌شده
   این فایل را به‌طور کامل جایگزین honors.js قبلی کنید.
   ========================================================= */
 
const ATRAK_HONORS_KEY = 'atrak_honors_v1';
const ATRAK_HONORS_HOME_LIMIT_DESKTOP = 4; // چهار افتخارآفرین در پیش‌نمایش دسکتاپ
let ATRAK_HONORS_HOME_START = 0;
let ATRAK_HONORS_HOME_ROTATOR = null;
const ATRAK_HONORS_HOME_ROTATION_MS = 4600; // چرخش خودکار، مانند اسلایدر اخبار
const ATRAK_HONORS_HOME_SLIDE_MS = 720;
 
 
/* ---------- ابزارهای کمکی ---------- */
 
function atrakHonorEscape(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
 
function atrakHonorIsAdmin() {
    return (typeof state !== 'undefined' && state && state.isAdmin === true);
}
 
/* عکس را کوچک و فشرده می‌کند تا حافظه مرورگر پر نشود */
function atrakHonorCompressImage(file, maxSize, quality) {
    return new Promise(function (resolve, reject) {
        const reader = new FileReader();
 
        reader.onerror = function () { reject(new Error('خواندن فایل ناموفق بود.')); };
 
        reader.onload = function (e) {
            const img = new Image();
 
            img.onerror = function () { reject(new Error('فایل انتخاب‌شده عکس معتبر نیست.')); };
 
            img.onload = function () {
                /* برش مربعی از وسط عکس (برای قاب دایره‌ای) */
                const side = Math.min(img.width, img.height);
                const sx = (img.width - side) / 2;
                const sy = (img.height - side) / 2;
                const out = Math.min(maxSize, side);
 
                const canvas = document.createElement('canvas');
                canvas.width = out;
                canvas.height = out;
 
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, out, out);
                ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);
 
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
 
            img.src = e.target.result;
        };
 
        reader.readAsDataURL(file);
    });
}
 
 
/* ---------- خواندن / ذخیره ---------- */
 
function getAtrakHonors() {
    try {
        const list = JSON.parse(localStorage.getItem(ATRAK_HONORS_KEY) || '[]');
        return Array.isArray(list) ? list : [];
    } catch (error) {
        return [];
    }
}
 
async function saveAtrakHonors(list) {
    /* اگر حافظه پر باشد خطا می‌دهد؛ در saveAtrakHonor مدیریت می‌شود */
    localStorage.setItem(ATRAK_HONORS_KEY, JSON.stringify(list));
 
    if (typeof syncStateToCloud === 'function') {
        await syncStateToCloud();
    }
}
 
 
/* ---------- نمایش کارت‌ها ---------- */
 
function getAtrakHomeVisibleCount() {
    const width = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 1200;
    if (width <= 560) return 1;
    if (width <= 900) return 2;
    return ATRAK_HONORS_HOME_LIMIT_DESKTOP;
}

function getAtrakHonorsHomeWindow(all) {
    if (!Array.isArray(all) || !all.length) return [];
    const visibleCount = getAtrakHomeVisibleCount();
    if (all.length <= visibleCount) {
        ATRAK_HONORS_HOME_START = 0;
        return all.slice();
    }
    ATRAK_HONORS_HOME_START = ((ATRAK_HONORS_HOME_START % all.length) + all.length) % all.length;
    // One extra item waits just outside the visible window, ready to slide in.
    const count = Math.min(all.length, visibleCount + 1);
    const result = [];
    for (let i = 0; i < count; i++) result.push(all[(ATRAK_HONORS_HOME_START + i) % all.length]);
    return result;
}

function atrakHonorCardMarkup(student, i, decorative = false) {
    const fullName = (atrakHonorEscape(student.firstName) + ' ' + atrakHonorEscape(student.lastName)).trim();
    const university = atrakHonorEscape(student.university || 'افتخارآفرین مدرسه اترک');
    const deleteMarkup = (!decorative && atrakHonorIsAdmin()) ? `
        <button type="button" class="atrak-honor-delete"
                onclick="deleteAtrakHonor(${Number(student.id)})" aria-label="حذف ${fullName}">×</button>` : '';
    return `
        <article class="atrak-honor-card atrak-honor-ribbon-profile" style="--i:${i}" ${decorative ? 'aria-hidden="true"' : ''}>
            <div class="atrak-honor-photo-wrap">
                <img src="${atrakHonorEscape(student.photo || '')}"
                     alt="${decorative ? '' : fullName}"
                     class="atrak-honor-photo"
                     loading="lazy" decoding="async">
            </div>
            <div class="atrak-honor-info">
                <div class="atrak-honor-name">${fullName}</div>
                <div class="atrak-honor-university">${university}</div>
                ${deleteMarkup}
            </div>
        </article>`;
}

function atrakSizeHonorsTrack(container) {
    const track = container && container.querySelector('.atrak-honors-track:not(.is-static)');
    if (!track) return;
    const visibleCount = getAtrakHomeVisibleCount();
    const computed = window.getComputedStyle(track);
    const gapValue = parseFloat(computed.columnGap || computed.gap);
    const gap = Number.isFinite(gapValue) ? gapValue : 0;
    const style = window.getComputedStyle(container);
    const width = Math.max(0, container.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0));
    if (!width) return;
    const cardWidth = Math.max(0, (width - gap * (visibleCount - 1)) / visibleCount);
    track.style.setProperty('--atrak-honor-slide-card-width', cardWidth + 'px');
    track.style.width = 'max-content';
    track.style.maxWidth = 'none';
}

function renderAtrakHonors(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const isHome = (containerId === 'atrakHonorsHomeGrid');
    const all = getAtrakHonors();

    if (isHome) {
        const countEl = document.getElementById('atrakHonorsTotalCount');
        if (countEl) countEl.textContent = all.length.toLocaleString('fa-IR');
        container.classList.remove('atrak-honors-carousel-viewport');
        container.dataset.honorCount = String(all.length);

        if (!all.length) {
            container.innerHTML = `
                <div class="atrak-honors-ribbon-empty" role="status">
                    <span aria-hidden="true">✦</span>
                    در اترک، به مسیر یادگیری، تلاش و شکوفایی استعدادهای دانش‌آموزان افتخار می‌کنیم.
                </div>`;
            return;
        }

        const firstItems = all.map((student, i) => atrakHonorCardMarkup(student, i, false)).join('');
        const repeatItems = all.map((student, i) => atrakHonorCardMarkup(student, i, true)).join('');
        container.innerHTML = `
            <div class="atrak-honors-marquee is-moving" role="region" aria-label="گردش پیوسته افتخارآفرینان">
                <div class="atrak-honors-marquee-track">
                    <div class="atrak-honors-marquee-group" data-honors-cycle role="list" aria-label="افتخارآفرینان ثبت‌شده">${firstItems}</div>
                    <div class="atrak-honors-marquee-group" data-honors-cycle role="presentation" aria-hidden="true">${repeatItems}</div>
                </div>
            </div>`;

        const marquee = container.querySelector('.atrak-honors-marquee');
        const track = container.querySelector('.atrak-honors-marquee-track');
        const groups = container.querySelectorAll('[data-honors-cycle]');
        if (!marquee || !track || groups.length !== 2) return;

        const firstGroup = groups[0];
        const secondGroup = groups[1];
        const viewportWidth = Math.max(320, marquee.clientWidth || container.clientWidth || window.innerWidth || 1200);
        const filler = repeatItems;
        let safety = 0;

        // Each cycle must be at least as wide as the viewport. This prevents a blank gap
        // when there are only one or two honors, while keeping the source data untouched.
        while (firstGroup.scrollWidth < viewportWidth * 1.18 && safety < 18) {
            firstGroup.insertAdjacentHTML('beforeend', filler);
            secondGroup.insertAdjacentHTML('beforeend', filler);
            safety++;
        }

        const cycleWidth = Math.ceil(firstGroup.getBoundingClientRect().width);
        const speed = 44; // px/sec; calm, continuous movement
        const duration = Math.max(24, Math.min(150, cycleWidth / speed));
        track.style.setProperty('--atrak-honors-shift', '-' + cycleWidth + 'px');
        track.style.setProperty('--atrak-honors-duration', duration + 's');
        marquee.classList.toggle('is-moving', all.length > 0);
        return;
    }

    if (!all.length) {
        container.innerHTML = '<div class="atrak-honors-empty">در اترک، به مسیر یادگیری، تلاش و شکوفایی استعدادهای دانش‌آموزان افتخار می‌کنیم.</div>';
        return;
    }

    container.classList.remove('atrak-honors-carousel-viewport');
    container.innerHTML = all.map((student, i) => atrakHonorCardMarkup(student, i, false)).join('');
}
function atrakHonorsRerenderAll() {
    if (document.getElementById('atrakHonorsHomeGrid')) renderAtrakHonors('atrakHonorsHomeGrid');
    if (document.getElementById('atrakHonorsPageGrid')) renderAtrakHonors('atrakHonorsPageGrid');
}
 
 
/* ---------- پنجره افزودن (فقط مدیر) ---------- */
 
function openAtrakHonorAdmin() {
    if (!atrakHonorIsAdmin()) return;
 
    const old = document.getElementById('atrakHonorModal');
    if (old) old.remove();
 
    const modal = document.createElement('div');
    modal.id = 'atrakHonorModal';
    modal.className = 'atrak-honor-modal-overlay';
 
    modal.innerHTML = `
        <div class="atrak-honor-modal">
 
            <button type="button" class="atrak-honor-modal-close"
                    onclick="document.getElementById('atrakHonorModal').remove()">×</button>
 
            <h2>افزودن افتخارآفرین</h2>
 
            <div class="atrak-honor-form">
 
                <div class="atrak-honor-preview" id="atrakHonorPreview">عکس</div>
 
                <label>
                    عکس دانش‌آموز
                    <input type="file" id="atrakHonorPhoto" accept="image/*">
                </label>
 
                <label>
                    نام
                    <input type="text" id="atrakHonorFirstName" placeholder="نام">
                </label>
 
                <label>
                    نام خانوادگی
                    <input type="text" id="atrakHonorLastName" placeholder="نام خانوادگی">
                </label>
 
                <label>
                    دانشگاه / رتبه
                    <input type="text" id="atrakHonorUniversity" placeholder="مثلاً: دانشگاه تهران">
                </label>
 
                <button type="button" class="atrak-honors-save-btn" id="atrakHonorSaveBtn"
                        onclick="saveAtrakHonor()">
                    ذخیره
                </button>
            </div>
        </div>
    `;
 
    /* کلیک روی بیرون پنجره = بستن */
    modal.addEventListener('mousedown', function (e) {
        if (e.target === modal) modal.remove();
    });
 
    document.body.appendChild(modal);
 
    /* پیش‌نمایش دایره‌ای عکس */
    const fileInput = document.getElementById('atrakHonorPhoto');
    fileInput.addEventListener('change', function () {
        const f = fileInput.files[0];
        const box = document.getElementById('atrakHonorPreview');
        if (!f || !box) return;
        const url = URL.createObjectURL(f);
        box.innerHTML = '<img src="' + url + '" alt="">';
    });
}
 
 
async function saveAtrakHonor() {
    if (!atrakHonorIsAdmin()) return;
 
    const photoInput = document.getElementById('atrakHonorPhoto');
    const firstName  = document.getElementById('atrakHonorFirstName').value.trim();
    const lastName   = document.getElementById('atrakHonorLastName').value.trim();
    const university = document.getElementById('atrakHonorUniversity').value.trim();
    const btn        = document.getElementById('atrakHonorSaveBtn');
 
    if (!photoInput.files[0] || !firstName || !lastName || !university) {
        alert('لطفاً همه اطلاعات (عکس، نام، نام خانوادگی، دانشگاه) را کامل وارد کنید.');
        return;
    }
 
    if (btn) { btn.disabled = true; btn.textContent = 'در حال ذخیره...'; }
 
    try {
        const photo = await atrakHonorCompressImage(photoInput.files[0], 500, 0.82);
 
        const students = getAtrakHonors();
        students.push({
            id: Date.now(),
            photo: photo,
            firstName: firstName,
            lastName: lastName,
            university: university
        });
 
        await saveAtrakHonors(students);
 
        const modal = document.getElementById('atrakHonorModal');
        if (modal) modal.remove();
 
        atrakHonorsRerenderAll();
 
    } catch (error) {
        console.error('خطا در ذخیره افتخارآفرین:', error);
        alert('ذخیره انجام نشد: ' + (error && error.message ? error.message : 'حافظه مرورگر پر است یا عکس مشکل دارد.'));
        if (btn) { btn.disabled = false; btn.textContent = 'ذخیره'; }
    }
}
 
 
async function deleteAtrakHonor(id) {
    if (!atrakHonorIsAdmin()) return;
    if (!confirm('این افتخارآفرین حذف شود؟')) return;
 
    const students = getAtrakHonors().filter(function (s) {
        return Number(s.id) !== Number(id);
    });
 
    await saveAtrakHonors(students);
    atrakHonorsRerenderAll();
}
 
 
/* ---------- اجرای بعد از آماده شدن سایت ---------- */
 
function refreshAtrakHonors() {
    atrakHonorsRerenderAll();
 
    const adminBox = document.getElementById('atrakHonorsAdminBox');
    if (adminBox) {
        adminBox.style.display = atrakHonorIsAdmin() ? 'flex' : 'none';
    }
    startAtrakHonorsHomeRotator();
}

/* نوار پیوستهٔ افتخارآفرینان در صفحهٔ اصلی با حرکت روان CSS اجرا می‌شود. */
function atrakSlideHonorsHomeOnce() {
    /* The home honors area now uses a continuous CSS marquee; no interval is needed. */
}

function startAtrakHonorsHomeRotator() {
    if (ATRAK_HONORS_HOME_ROTATOR !== null) {
        window.clearInterval(ATRAK_HONORS_HOME_ROTATOR);
        ATRAK_HONORS_HOME_ROTATOR = null;
    }
}
window.addEventListener('load', function () {
    setTimeout(refreshAtrakHonors, 300);
});
let atrakHonorsResizeTimer = null;
window.addEventListener('resize', function () {
    if (atrakHonorsResizeTimer !== null) window.clearTimeout(atrakHonorsResizeTimer);
    atrakHonorsResizeTimer = window.setTimeout(function () {
        const homeGrid = document.getElementById('atrakHonorsHomeGrid');
        if (homeGrid && typeof renderAtrakHonors === 'function') renderAtrakHonors('atrakHonorsHomeGrid');
        atrakHonorsResizeTimer = null;
    }, 220);
});

/* نوار افتخارآفرینان با CSS واکنش‌گراست و هنگام resize نیازی به بازسازی ندارد. */
 
;
/* js/supabase.js */
const SUPABASE_URL = 'https://ynbtegberxjesxvjevoi.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_IO2OKA-9uPneVIDfL3avJg_fsKbPlHG';
const SUPABASE_ROW_ID = 'main';
let cloudSyncQueue = Promise.resolve();

function isCloudStorageConfigured() {
    return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

// وضعیت مدیر: این تابع قبلاً در ذخیره سوالات صدا زده می‌شد
// اما اصلاً تعریف نشده بود و باعث توقف ذخیره سوال می‌شد.
function atrakIsAdminNow() {
    try {
        return (
            typeof state !== 'undefined' &&
            state &&
            state.isAdmin === true
        );
    } catch (e) {
        return false;
    }
}

function getSupabaseWriteHeaders() {
    const headers = {
        apikey: SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
    };

    // PostgREST/RLS باید نشست واقعی مدیر را هم دریافت کند؛ فقط apikey
    // برای نوشتن رکورد اخبار کافی نیست.
    let accessToken = '';
    try {
        accessToken = String(
            typeof atrakAdminAccessToken !== 'undefined'
                ? atrakAdminAccessToken
                : sessionStorage.getItem('atrak_admin_access_token') || ''
        ).trim();
    } catch (e) {}

    if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
    }

    return headers;
}

async function syncStateToCloud() {
    if (!isCloudStorageConfigured()) return;

    // فقط مدیر مجاز به نوشتن در Cloud است.
    // کاربران عادی فقط اطلاعات Cloud را دریافت می‌کنند.
    if (typeof state !== 'undefined' && state && state.isAdmin !== true) {
        return;
    }

    const updatedAt = String(Date.now());
    localStorage.setItem('atrak_state_updated_at', updatedAt);

    cloudSyncQueue = cloudSyncQueue.then(async () => {
        const data = {
            schemaVersion: 2,
            edits: localStorage.getItem('atrak_saved_edits') || '{}',
            icons: localStorage.getItem('atrak_saved_icons') || '{}',
            images: localStorage.getItem('atrak_saved_images') || '{}',
            iconColor: localStorage.getItem('atrak_icon_color') || '',
            theme: localStorage.getItem('atrak_theme') || 'light',
            news: '[]', // News are stored independently in public.site_news.
            components: localStorage.getItem('atrak_dynamic_elements_v1') || '[]',
            // Legacy v39 comments moved to public.site_comments; never store them in public site_state.
            honors: localStorage.getItem('atrak_honors_v1') || '[]',
            updatedAt: updatedAt
        };

        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/site_state?on_conflict=id`,
            {
                method: 'POST',
                headers: getSupabaseWriteHeaders(),
                body: JSON.stringify({
                    id: SUPABASE_ROW_ID,
                    data
                })
            }
        );

        if (!response.ok) {
            const details = await response.text().catch(() => '');
            throw new Error(`Cloud save failed: ${response.status} ${details}`);
        }
    }).catch(error => {
        console.error('خطا در ذخیره‌سازی آنلاین:', error);
    });

    return cloudSyncQueue;
}

// =========================================================
// Supabase Realtime: همگام‌سازی لحظه‌ای سایت برای تمام کاربران
// =========================================================
let atrakRealtimeClient = null;
let atrakRealtimeChannel = null;
let atrakRealtimeStarted = false;
let atrakRealtimeRefreshTimer = null;

function applyCloudStateAfterRealtime() {
    try {
        state.theme = localStorage.getItem('atrak_theme') || state.theme;
        applyTheme(state.theme);
        renderCurrentView();
        loadSavedImages();
        loadSavedEdits();
        restoreIcons();
        initCarousel();
        generate100IconsList();
        renderAtrakDynamicElements();
        if (typeof renderAtrakNews === 'function') {
            try { renderAtrakNews(); } catch (e) {}
        }
    } catch (error) {
        console.warn('اعمال تغییرات لحظه‌ای سایت انجام نشد:', error);
    }
}

async function refreshSiteFromRealtime() {
    try {
        await loadStateFromCloud();
        applyCloudStateAfterRealtime();
    } catch (error) {
        console.warn('دریافت تغییرات لحظه‌ای سایت ناموفق بود:', error);
    }
}

function scheduleRealtimeSiteRefresh() {
    clearTimeout(atrakRealtimeRefreshTimer);
    atrakRealtimeRefreshTimer = setTimeout(() => {
        refreshSiteFromRealtime();
    }, 120);
}

async function startAtrakRealtime() {
    if (atrakRealtimeStarted || !isCloudStorageConfigured()) return;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
        console.warn('کتابخانه Supabase برای Realtime بارگذاری نشده است.');
        return;
    }

    console.log('بررسی مقادیر اولیه:', {
        URL: SUPABASE_URL,
        KEY: SUPABASE_ANON_KEY ? 'مقدار موجود است' : 'خالی است!',
        ROW_ID: SUPABASE_ROW_ID
    });

    atrakRealtimeStarted = true;

    try {
        atrakRealtimeClient = window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_ANON_KEY
        );

        atrakRealtimeChannel = atrakRealtimeClient
            .channel('atrak-site-state-realtime')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'site_state',
                    filter: `id=eq.${SUPABASE_ROW_ID}`
                },
                (payload) => {
                    const incoming = payload && payload.new && payload.new.data;
                    if (!incoming || typeof incoming !== 'object') return;

                    const incomingUpdatedAt = Number(incoming.updatedAt || 0);
                    const localUpdatedAt = Number(localStorage.getItem('atrak_state_updated_at') || 0);
                    if (incomingUpdatedAt && localUpdatedAt >= incomingUpdatedAt) return;

                    scheduleRealtimeSiteRefresh();
                }
            )
            .on(
    'postgres_changes',
    {
        event: '*',
        schema: 'public',
        table: 'site_state'
    },
    (payload) => {

        const changedId =
            payload &&
            payload.new &&
            payload.new.id;

        if (
            typeof changedId !== 'string'
        ) {
            return;
        }

        // تغییرات عنوان کارت‌های سوالات
        if (changedId === ATRAK_QCHAPTER_ROW_ID) {
            if (typeof state !== 'undefined' && state && state.isAdmin === true) {
                return;
            }
            // فقط ذخیره می‌شود؛ دفعه بعد که کاربر کارت‌ها را باز کند، متن جدید را می‌بیند
            loadQuestionChapterSettingsFromCloud();
            return;
        }

        // فقط تغییرات مربوط به بانک سوالات
        if (!changedId.startsWith('questions_lesson_')) {
            return;
        }

        // مدیر تغییر خودش را دوباره از Cloud دریافت نکند
        if (
            typeof state !== 'undefined' &&
            state &&
            state.isAdmin === true
        ) {
            return;
        }

        loadQuestionsBankFromCloud()
            .then(() => {

                try {
                    renderCurrentView();
                } catch (e) {}

            });

    }
)
            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    console.log('✅ Supabase Realtime فعال شد!');
                } else {
                    console.error('❌ وضعیت اتصال Realtime:', status);
                }
            });
    } catch (error) {
        atrakRealtimeStarted = false;
        console.error('❌ خطای بحرانی در راه‌اندازی Realtime:', error);
    }
}

async function loadMainStateFromCloud() {
    if (!isCloudStorageConfigured()) return;

    try {
        const timeout = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('Cloud load timeout')), 5000);
        });

        const response = await Promise.race([
            fetch(
                `${SUPABASE_URL}/rest/v1/site_state?id=eq.${SUPABASE_ROW_ID}&select=data`,
                {
                    headers: {
                        apikey: SUPABASE_ANON_KEY
                    }
                }
            ),
            timeout
        ]);

        if (!response.ok) return;

        const rows = await response.json();
        const data = rows[0] && rows[0].data;
        if (!data || typeof data !== 'object') return;

        if (typeof data.edits === 'string') {
            localStorage.setItem('atrak_saved_edits', data.edits);
        }
        if (typeof data.icons === 'string') {
            localStorage.setItem('atrak_saved_icons', data.icons);
        }
        if (typeof data.images === 'string') {
            localStorage.setItem('atrak_saved_images', data.images);
        }
        if (typeof data.news === 'string') {
            localStorage.setItem(ATRAK_NEWS_STORAGE_KEY, data.news);
        }
        if (typeof data.components === 'string') {
            localStorage.setItem('atrak_dynamic_elements_v1', data.components);
        }
        // Legacy v39 comments are intentionally not restored from public site_state.
        if (typeof data.honors === 'string') {
            localStorage.setItem('atrak_honors_v1', data.honors);
        }
       
        if (typeof data.iconColor === 'string') {
            localStorage.setItem('atrak_icon_color', data.iconColor);
        }
        if (typeof data.theme === 'string' && data.theme) {
            localStorage.setItem('atrak_theme', data.theme);
        }
        if (data.updatedAt !== undefined && data.updatedAt !== null) {
            localStorage.setItem('atrak_state_updated_at', String(data.updatedAt));
        }
    } catch (error) {
        console.error('خطا در دریافت ذخیره‌سازی آنلاین:', error);
    }
}


// =========================================================
// بانک سوالات مستقل
// هر درس در یک رکورد جداگانه Supabase ذخیره می‌شود.
// =========================================================

const ATRAK_QLESSON_PREFIX =
    'questions_lesson_';

let atrakQuestionsCloudQueue =
    Promise.resolve();

function getQuestionsLessonRowId(lessonId) {

    return (
        ATRAK_QLESSON_PREFIX +
        encodeURIComponent(
            String(lessonId)
        )
    );
}


// =========================================================
// ذخیره سوالات یک درس
// =========================================================

async function saveQuestionsLessonToCloud(
    lessonId,
    lessonQuestions
) {
    if (!isCloudStorageConfigured()) {
        throw new Error('اتصال Supabase تنظیم نشده است.');
    }

    if (!atrakIsAdminNow()) {
        throw new Error('برای ذخیره سوال باید وارد حالت مدیریت باشید.');
    }

    const rowId = getQuestionsLessonRowId(lessonId);

    // صف باعث می‌شود ذخیره‌های پشت سر هم ترتیب خودشان را حفظ کنند.
    const job = atrakQuestionsCloudQueue.then(async () => {
        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/site_state?on_conflict=id`,
            {
                method: 'POST',
                headers: getSupabaseWriteHeaders(),
                body: JSON.stringify({
                    id: rowId,
                    data: {
                        schemaVersion: 3,
                        lessonId: String(lessonId),
                        updatedAt: String(Date.now()),
                        questions: lessonQuestions
                    }
                })
            }
        );

        if (!response.ok) {
            const details = await response.text().catch(() => '');
            throw new Error(
                `ذخیره سوالات درس ناموفق بود: ${response.status} ${details}`
            );
        }

        return true;
    });

    // صف را در حالت خطا هم قابل استفاده نگه می‌داریم.
    atrakQuestionsCloudQueue = job.catch(() => {});

    return job;
}


// =========================================================
// دریافت سوالات یک درس مستقیماً از Cloud
// =========================================================
async function loadQuestionsLessonFromCloud(lessonId) {
    if (!isCloudStorageConfigured()) {
        throw new Error('اتصال Supabase تنظیم نشده است.');
    }

    const rowId = getQuestionsLessonRowId(lessonId);

    const response = await fetch(
        `${SUPABASE_URL}/rest/v1/site_state?id=eq.${encodeURIComponent(rowId)}&select=data`,
        {
            method: 'GET',
            headers: {
                apikey: SUPABASE_ANON_KEY
            },
            cache: 'no-store'
        }
    );

    if (!response.ok) {
        const details = await response.text().catch(() => '');
        throw new Error(
            `دریافت سوالات درس ناموفق بود: ${response.status} ${details}`
        );
    }

    const rows = await response.json();
    const data = rows[0] && rows[0].data;

    const questions =
        data &&
        data.questions &&
        typeof data.questions === 'object'
            ? data.questions
            : null;

    if (questions) {
        window.__atrakQuestionsCloudCache =
            window.__atrakQuestionsCloudCache || {};
        window.__atrakQuestionsCloudCache[String(lessonId)] = questions;
        return questions;
    }

    return null;
}


// =========================================================
// دریافت تمام سوالات از Cloud
// =========================================================

async function loadQuestionsBankFromCloud() {
    if (!isCloudStorageConfigured()) {
        return;
    }

    try {
        const params = new URLSearchParams();
        params.set('select', 'id,data');
        params.set('id', `like.${ATRAK_QLESSON_PREFIX}*`);

        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/site_state?${params.toString()}`,
            {
                headers: {
                    apikey: SUPABASE_ANON_KEY
                },
                cache: 'no-store'
            }
        );

        if (!response.ok) {
            const details = await response.text().catch(() => '');
            throw new Error(
                `دریافت سوالات ناموفق بود: ${response.status} ${details}`
            );
        }

        const rows = await response.json();
        const allQuestions = {};

        if (Array.isArray(rows)) {
            rows.forEach((row) => {
                const data = row && row.data;
                if (!data || typeof data !== 'object') return;

                const lessonId = String(data.lessonId || '');
                if (!lessonId) return;

                if (data.questions && typeof data.questions === 'object') {
                    allQuestions[lessonId] = data.questions;
                }
            });
        }

        // سوالات دیگر در localStorage نوشته نمی‌شوند؛ فقط cache حافظه‌ای هستند.
        window.__atrakQuestionsCloudCache = allQuestions;

        console.log('✅ بانک سوالات از Cloud دریافت شد.');
        return allQuestions;
    } catch (error) {
        console.error('❌ خطا در دریافت بانک سوالات:', error);
        return null;
    }
}


// =========================================================
// دریافت کل وضعیت سایت
// =========================================================

async function loadStateFromCloud() {

    await loadMainStateFromCloud();

    await loadQuestionsBankFromCloud();

    await loadQuestionChapterSettingsFromCloud();

}
// =========================================================
// LMS QUESTIONS CLOUD STORAGE
// هر درس جداگانه ذخیره می‌شود
// =========================================================

const LMS_QUESTIONS_PREFIX =
    'lms_questions_';

let lmsQuestionsSaveQueue =
    Promise.resolve();


function getLmsQuestionRowId(lessonKey) {

    return (
        LMS_QUESTIONS_PREFIX +
        encodeURIComponent(
            String(lessonKey)
        )
    );
}


function saveLmsLessonToCloud(
    lessonKey,
    lessonData
) {

    if (!isCloudStorageConfigured()) {
        return Promise.resolve(false);
    }

    if (
        typeof state === 'undefined' ||
        !state ||
        state.isAdmin !== true
    ) {
        return Promise.resolve(false);
    }

    const rowId =
        getLmsQuestionRowId(
            lessonKey
        );

    const saveJob = lmsQuestionsSaveQueue
        .catch(function () { return undefined; })
        .then(async function () {

                const payload = {

                    id: rowId,

                    data: {

                        schemaVersion: 1,

                        lessonKey:
                            String(
                                lessonKey
                            ),

                        updatedAt:
                            String(
                                Date.now()
                            ),

                        questions:
                            lessonData || {}

                    }

                };

                const response =
                    await fetch(
                        `${SUPABASE_URL}/rest/v1/site_state?on_conflict=id`,
                        {
                            method: 'POST',

                            headers:
                                getSupabaseWriteHeaders(),

                            body:
                                JSON.stringify(
                                    payload
                                )
                        }
                    );

                if (!response.ok) {

                    const details =
                        await response
                            .text()
                            .catch(
                                function () {
                                    return '';
                                }
                            );

                    throw new Error(
                        'LMS cloud save failed: ' +
                        response.status +
                        ' ' +
                        details
                    );
                }

                console.log(
                    '✅ سوالات درس در Cloud ذخیره شد:',
                    lessonKey
                );

                return true;
        });

    // پس از خطا، صف برای ذخیره بعدی سالم می‌ماند.
    lmsQuestionsSaveQueue = saveJob.catch(function () { return undefined; });

    return saveJob.catch(function (error) {

            console.error(
                '❌ خطای ذخیره سوالات LMS:',
                error
            );

            alert(
                'سوالات روی دستگاه ذخیره شدند، ' +
                'اما ذخیره آنلاین انجام نشد.\n\n' +
                error.message
            );

            return false;
    });
}


// =========================================================
// دریافت سوالات یک درس از Cloud
// =========================================================

async function loadLmsLessonFromCloud(
    lessonKey
) {

    if (!isCloudStorageConfigured()) {
        return null;
    }

    try {

        const rowId =
            getLmsQuestionRowId(
                lessonKey
            );

        const response =
            await fetch(
                `${SUPABASE_URL}/rest/v1/site_state?id=eq.${encodeURIComponent(rowId)}&select=data`,
                {
                    headers: {
                        apikey:
                            SUPABASE_ANON_KEY
                    }
                }
            );

        if (!response.ok) {

            console.error(
                'خطا در دریافت سوالات LMS:',
                response.status
            );

            return null;
        }

        const rows =
            await response.json();

        if (
            !Array.isArray(rows) ||
            !rows.length
        ) {
            return null;
        }

        const data =
            rows[0] &&
            rows[0].data;

        if (
            !data ||
            typeof data !== 'object'
        ) {
            return null;
        }

        return (
            data.questions || null
        );

    } catch (error) {

        console.error(
            'خطا در دریافت سوالات LMS:',
            error
        );

        return null;
    }
}

// =========================================================
// عنوان و توضیح کارت‌های سوالات هر درس (برای همه کاربران)
// =========================================================
const ATRAK_QCHAPTER_ROW_ID = 'question_chapter_settings';

async function saveQuestionChapterSettingsToCloud(settings) {
    if (!isCloudStorageConfigured()) return false;
    if (typeof state === 'undefined' || !state || state.isAdmin !== true) return false;

    try {
        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/site_state?on_conflict=id`,
            {
                method: 'POST',
                headers: getSupabaseWriteHeaders(),
                body: JSON.stringify({
                    id: ATRAK_QCHAPTER_ROW_ID,
                    data: {
                        schemaVersion: 1,
                        updatedAt: String(Date.now()),
                        settings: settings || {}
                    }
                })
            }
        );

        if (!response.ok) {
            const details = await response.text().catch(() => '');
            throw new Error(response.status + ' ' + details);
        }
        return true;
    } catch (error) {
        console.error('❌ ذخیره عنوان کارت‌های سوالات ناموفق بود:', error);
        alert('تغییر روی این دستگاه ذخیره شد اما در سرور ذخیره نشد.\n' + error.message);
        return false;
    }
}

async function loadQuestionChapterSettingsFromCloud() {
    if (!isCloudStorageConfigured()) return;

    try {
        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/site_state?id=eq.${ATRAK_QCHAPTER_ROW_ID}&select=data`,
            { headers: { apikey: SUPABASE_ANON_KEY } }
        );
        if (!response.ok) return;

        const rows = await response.json();
        const data = rows[0] && rows[0].data;
        if (data && data.settings && typeof data.settings === 'object') {
            localStorage.setItem(
                'atrak_question_chapter_settings',
                JSON.stringify(data.settings)
            );
        }
    } catch (error) {
        console.error('خطا در دریافت عنوان کارت‌های سوالات:', error);
    }
}

;
/* js/lms-fix.js */
/* =========================================================
   lms-fix.js
   اصلاحیه بخش سوالات سامانه محتوا (LMS)
 
   این فایل باید در index.html «بعد از supabase.js» بارگذاری شود.
 
   مشکلاتی که حل می‌کند:
   1) سوالاتی که مدیر از داخل صفحه‌ی هر درس ذخیره می‌کرد، زیر شناسه‌ی
      «همان درس» در Supabase ذخیره می‌شد، ولی صفحه‌ی عمومی از شناسه‌ی
      «کتاب» می‌خواند؛ برای همین فقط داخل پنل مدیریت دیده می‌شد.
   2) عنوان و توضیح کارت‌های درس‌ها فقط در localStorage مرورگر مدیر
      ذخیره می‌شد و به Supabase نمی‌رفت.
   3) هر تغییر ذخیره‌شده توسط مدیر، با Realtime صفحه‌ی همه‌ی کاربران را
      به صفحه‌ی اصلی برمی‌گرداند.
   4) بعد از F5 کاربر از صفحه‌ی سوالات به صفحه‌ی اصلی می‌پرید.
   5) متن‌های ویرایش‌شده‌ی داخل صفحه‌ی سوالات بعد از ساخت صفحه
      دوباره اعمال نمی‌شدند.
   ========================================================= */
(function () {
    'use strict';
    console.log('[lms-fix] v6 بارگذاری شد');
 
    var LOCATION_KEY = 'atrak_last_lms_location_v1';
 
    /* ---------------------------------------------------------
       ابزارهای کمکی
       --------------------------------------------------------- */
 
    function esc(value) {
        if (typeof escapeQuestionHTML === 'function') {
            return escapeQuestionHTML(value);
        }
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
 
    function sleep(ms) {
        return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }
 
    // صفحاتی که با innerHTML ساخته می‌شوند و داخل views نیستند
    function isDynamicView() {
        try {
            return !!state.currentView &&
                state.currentView !== 'home' &&
                !views[state.currentView];
        } catch (e) {
            return false;
        }
    }
 
    /* ---------------------------------------------------------
       ذخیره و بازیابی محل کاربر (برای F5)
       --------------------------------------------------------- */
 
    var initialLocation = null;
    try {
        initialLocation = JSON.parse(sessionStorage.getItem(LOCATION_KEY) || 'null');
    } catch (e) {
        initialLocation = null;
    }
 
    function saveLocation(loc) {
        try { sessionStorage.setItem(LOCATION_KEY, JSON.stringify(loc)); } catch (e) {}
    }
 
    function clearLocation() {
        try { sessionStorage.removeItem(LOCATION_KEY); } catch (e) {}
    }
 
    // وقتی کاربر به یک صفحه‌ی معمولی می‌رود، محل ذخیره‌شده پاک شود
    (function wrapNavigation() {
        var originalNavigate = window.navigateTo;
        if (typeof originalNavigate === 'function') {
            window.navigateTo = function () {
                return originalNavigate.apply(this, arguments);
            };
        }
 
        var originalRender = window.renderCurrentView;
        if (typeof originalRender === 'function') {
            window.renderCurrentView = function () {
                var result = originalRender.apply(this, arguments);
                if (!isDynamicView()) {
                    if (state.currentView && state.currentView !== 'home') {
                        saveLocation({ t: 'view', view: state.currentView });
                    } else {
                        clearLocation();
                    }
                }
                return result;
            };
        }
    })();
 
    var restored = false;
 
    async function restoreLocationOnce() {
        // بازگردانی بعد از F5 اکنون توسط js/nav-fix.js (همراه با تاریخچه‌ی کامل) انجام می‌شود.
        if (window.AtrakNav) return;
        if (restored) return;
        restored = true;
 
        var loc = initialLocation;
        if (!loc || !loc.t) return;
 
        // اگر مدیر بوده، صبر کن نشست مدیر برگردد (حداکثر ۴ ثانیه)
        var hasToken = false;
        try { hasToken = !!sessionStorage.getItem('atrak_admin_access_token'); } catch (e) {}
        if (hasToken) {
            for (var i = 0; i < 40 && !(state && state.isAdmin); i++) {
                await sleep(100);
            }
        }
 
        var allowed = (state && state.isAdmin) ||
            (typeof isStudentLoggedIn === 'function' && isStudentLoggedIn());
        var needsLogin = loc.t !== 'view' ||
            (typeof isStudentProtectedView === 'function' && isStudentProtectedView(loc.view));
        console.log('[lms-fix] بازگشت به صفحه‌ی قبلی:', loc, 'allowed=', allowed);
        if (needsLogin && !allowed) return;
 
        try {
            if (loc.t === 'view') {
                if (views[loc.view]) {
                    state.currentView = loc.view;
                    renderCurrentView();
                }
            } else if (loc.t === 'chapter') {
                await window.openQuestionChapter(
                    loc.chapterId, loc.chapterTitle, loc.category,
                    loc.lessonId, loc.lessonName,
                    { silent: true }
                );
            } else if (loc.t === 'cat') {
                window.openQuestionCategory(loc.lessonId, loc.lessonName, loc.category);
            } else if (loc.t === 'cats') {
                window.openQuestionCategories(loc.lessonId, loc.lessonName);
            }
        } catch (e) {
            console.warn('بازگشت به صفحه‌ی قبلی انجام نشد:', e);
        }
    }
 
    /* ---------------------------------------------------------
       متن تیره روی زمینه‌ی تیره (حالت شب)
       منبع رنگ هرچه باشد (inline، کلاس، پیست از Word و ...) بر اساس
       «رنگ نهایی» بررسی می‌شود و فقط در حالت شب روشن‌تر نمایش داده می‌شود.
       چیزی در متن ذخیره‌شده تغییر نمی‌کند.
       --------------------------------------------------------- */
 
    (function injectInkStyle() {
        var st = document.createElement('style');
        st.textContent = '[data-theme="dark"] .atrak-ink-fix{color:var(--text-color,#f5f0ff)!important;}';
        document.head.appendChild(st);
    })();
 
    function parseRgba(text) {
        var m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s\/]+([\d.]+))?/.exec(String(text || ''));
        return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null;
    }
 
    function lumOf(c) {
        return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
    }
 
    function backgroundLum(el) {
        var node = el;
        while (node && node.nodeType === 1) {
            var c = parseRgba(getComputedStyle(node).backgroundColor);
            if (c && c.a >= 0.6) return lumOf(c);
            node = node.parentElement;
        }
        return 0; // پس‌زمینه‌ی صفحه در حالت شب تیره است
    }
 
    function normalizeInk() {
        if (!isDynamicView()) return 0;
        var root = document.getElementById('mainAppContent');
        if (!root) return 0;
 
        var dark = document.body.getAttribute('data-theme') === 'dark';
        var count = 0;
 
        root.querySelectorAll('*').forEach(function (el) {
            el.classList.remove('atrak-ink-fix');
            if (!dark) return;
 
            if (el.closest('[data-lms-control], button, input, textarea, select, .atrak-dynamic-item')) return;
 
            var hasText = Array.prototype.some.call(el.childNodes, function (n) {
                return n.nodeType === 3 && n.nodeValue.trim();
            });
            if (!hasText) return;
 
            var c = parseRgba(getComputedStyle(el).color);
            if (!c) return;
 
            var spread = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
            if (spread <= 60 && lumOf(c) < 0.42 && backgroundLum(el) < 0.5) {
                el.classList.add('atrak-ink-fix');
                count++;
            }
        });
 
        if (count) console.log('[lms-fix] متن‌های تیره‌ی اصلاح‌شده در حالت شب:', count);
        return count;
    }
 
    var inkTimer = null;
    function scheduleInkNormalize() {
        clearTimeout(inkTimer);
        inkTimer = setTimeout(normalizeInk, 250);
    }
 
    (function watchContent() {
        function start() {
            var root = document.getElementById('mainAppContent');
            if (root && typeof MutationObserver !== 'undefined') {
                new MutationObserver(scheduleInkNormalize).observe(root, {
                    subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'color']
                });
            }
            if (typeof MutationObserver !== 'undefined') {
                new MutationObserver(scheduleInkNormalize).observe(document.body, {
                    attributes: true, attributeFilter: ['data-theme']
                });
            }
        }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', start);
        } else {
            start();
        }
    })();
 
    /* ---------------------------------------------------------
       بعد از ساخته شدن هر صفحه‌ی پویا:
       متن‌های ویرایش‌شده دوباره اعمال شوند
       --------------------------------------------------------- */
 
    function afterDynamicRender() {
        try {
            var root = document.getElementById('mainAppContent');
 
            // شناسه‌ی متن‌ها برای همه ساخته می‌شود؛ فقط مدیر می‌تواند ویرایش کند
            if (typeof enableAdminEditableFields === 'function') enableAdminEditableFields();
            if (!state.isAdmin && typeof disableAdminEditableFields === 'function') {
                disableAdminEditableFields();
            }
 
            if (typeof loadSavedImages === 'function') loadSavedImages();
 
            // دکمه‌های کنترلی نباید قابل ویرایش متنی باشند
            if (root) {
                root.querySelectorAll('[data-lms-control]').forEach(function (el) {
                    el.removeAttribute('contenteditable');
                    el.removeAttribute('data-editable');
                });
            }
 
            snapshotBaseline();
            applyPageEdits(false);
            scheduleInkNormalize();
        } catch (e) {
            console.warn('اعمال متن‌های ذخیره‌شده روی صفحه انجام نشد:', e);
        }
    }
 
    /* ---------------------------------------------------------
       ذخیره‌ی متن‌های ویرایش‌شده‌ی صفحه‌های سوالات
       در یک رکورد کوچک و جدا (به‌جای رکورد سنگین main که تایم‌اوت می‌داد)
       --------------------------------------------------------- */
 
    var PAGE_EDIT_PREFIX = 'lms_edits_';
    var baseline = {};
    var pageEditsCache = {};
    var pageSaveTimer = null;
    var pendingPage = null;
 
    function pageKey() {
        var v = state.currentView;
        if (v === 'question-chapter' && window.currentQuestionChapterId) {
            return 'chapter__' + window.currentQuestionChapterId;
        }
        if (v === 'question-chapters' && window.currentLessonId) {
            return 'cat__' + window.currentLessonId + '__' + (window.currentQuestionCategory || '');
        }
        if (v === 'question-categories' && window.currentLessonId) {
            return 'cats__' + window.currentLessonId;
        }
        return null;
    }
 
    function pageRowId(key) {
        return PAGE_EDIT_PREFIX + encodeURIComponent(key);
    }
 
    function pageElements() {
        var root = document.getElementById('mainAppContent');
        if (!root) return [];
        return Array.prototype.slice.call(root.querySelectorAll('[data-editable]'))
            .filter(function (el) { return !el.hasAttribute('data-lms-control'); });
    }
 
    function snapshotBaseline() {
        baseline = {};
        pageElements().forEach(function (el) {
            baseline[el.getAttribute('data-editable')] = el.innerHTML;
        });
    }
 
    // فقط متن‌هایی که نسبت به حالت اولیه تغییر کرده‌اند
    function collectPageEdits() {
        var edits = {};
        pageElements().forEach(function (el) {
            var id = el.getAttribute('data-editable');
            var changed = el.innerHTML !== baseline[id] || el.style.color || el.style.fontSize;
            if (changed) {
                edits[id] = {
                    html: el.innerHTML,
                    color: el.style.color || '',
                    fontSize: el.style.fontSize || ''
                };
            }
        });
        return edits;
    }
 
    function stripLocalEdits() {
        try {
            var all = JSON.parse(localStorage.getItem('atrak_saved_edits') || '{}');
            var changed = false;
 
            pageElements().forEach(function (el) {
                var id = el.getAttribute('data-editable');
                if (id in all) { delete all[id]; changed = true; }
            });
 
            // متن‌های قدیمیِ صفحه‌های سوالات که در رکورد main جمع شده‌اند
            Object.keys(all).forEach(function (id) {
                if (/^auto-text-question-(chapter|chapters|categories)-/.test(id)) {
                    delete all[id];
                    changed = true;
                }
            });
 
            if (changed) localStorage.setItem('atrak_saved_edits', JSON.stringify(all));
        } catch (e) {}
    }
 
    async function writePageEdits(key, edits) {
        var response = await fetch(
            SUPABASE_URL + '/rest/v1/site_state?on_conflict=id',
            {
                method: 'POST',
                headers: getSupabaseWriteHeaders(),
                keepalive: JSON.stringify(edits).length < 50000,
                body: JSON.stringify({
                    id: pageRowId(key),
                    data: { schemaVersion: 1, updatedAt: String(Date.now()), edits: edits }
                })
            }
        );
        if (!response.ok) {
            var details = await response.text().catch(function () { return ''; });
            throw new Error('ذخیره‌ی متن صفحه ناموفق بود: ' + response.status + ' ' + details);
        }
        pageEditsCache[key] = edits;
        return true;
    }
 
    async function flushPageEdits() {
        clearTimeout(pageSaveTimer);
        var job = pendingPage;
        pendingPage = null;
        if (!job) return true;
        try {
            await writePageEdits(job.key, job.edits);
            console.log('[lms-fix] متن صفحه ذخیره شد:', job.key);
            return true;
        } catch (e) {
            console.error('[lms-fix]', e);
            return false;
        }
    }
 
    function schedulePageEdits(key, edits) {
        pendingPage = { key: key, edits: edits };
        clearTimeout(pageSaveTimer);
        pageSaveTimer = setTimeout(flushPageEdits, 1200);
    }
 
    async function fetchPageEdits(key) {
        var response = await fetch(
            SUPABASE_URL + '/rest/v1/site_state?select=data&id=eq.' +
            encodeURIComponent(pageRowId(key)),
            { headers: { apikey: SUPABASE_ANON_KEY }, cache: 'no-store' }
        );
        if (!response.ok) throw new Error('status ' + response.status);
        var rows = await response.json();
        var data = rows[0] && rows[0].data;
        return (data && data.edits && typeof data.edits === 'object') ? data.edits : {};
    }
 
    async function applyPageEdits(useCache) {
        var key = pageKey();
        if (!key) return;
 
        try {
            var edits = (useCache && pageEditsCache[key]) ? pageEditsCache[key] : await fetchPageEdits(key);
            pageEditsCache[key] = edits;
 
            // اگر کاربر در این فاصله صفحه را عوض کرده، چیزی اعمال نشود
            if (pageKey() !== key) return;
 
            var root = document.getElementById('mainAppContent');
            if (!root) return;
 
            Object.keys(edits).forEach(function (id) {
                var el;
                try { el = root.querySelector('[data-editable="' + id.replace(/"/g, '\\"') + '"]'); } catch (e) { el = null; }
                if (!el || document.activeElement === el) return;
                var item = edits[id] || {};
                if (item.html !== undefined) el.innerHTML = item.html;
                if (item.color) el.style.color = item.color;
                if (item.fontSize) el.style.fontSize = item.fontSize;
            });
        } catch (e) {
            console.warn('[lms-fix] دریافت متن‌های صفحه انجام نشد:', e);
        }
    }
 
    // ذخیره‌ی متن‌ها: روی صفحه‌های سوالات به رکورد جدا می‌رود
    (function wrapSaveAllEdits() {
        var originalSave = window.saveAllEdits;
        if (typeof originalSave !== 'function') return;
 
        window.saveAllEdits = function (showMessage, syncCloud) {
            var key = pageKey();
            if (!key) return originalSave.apply(this, arguments);
 
            var self = this;
            var isAdmin = state.isAdmin === true;
            var edits = isAdmin ? collectPageEdits() : {};
 
            // نسخه‌ی محلی را بدون متن‌های این صفحه نگه دار و رکورد main را سنگین نکن
            var result = originalSave.call(self, false, false);
            if (isAdmin) stripLocalEdits();
 
            if (!isAdmin) return result;
 
            if (showMessage) {
                pendingPage = { key: key, edits: edits };
                return flushPageEdits().then(function (ok) {
                    alert(ok ? 'تمامی تغییرات با موفقیت ذخیره شدند!'
                             : 'ذخیره در سرور انجام نشد. Console را بررسی کنید.');
                });
            }
 
            schedulePageEdits(key, edits);
            return result;
        };
 
        window.addEventListener('pagehide', function () {
            if (pendingPage) flushPageEdits();
        });
    })();
 
    // رکورد main را پشت سر هم نفرست (هر حرف یک درخواست سنگین بود)
    (function debounceMainSync() {
        var originalSync = window.syncStateToCloud;
        if (typeof originalSync !== 'function') return;
 
        var timer = null;
        var waiters = [];
 
        window.syncStateToCloud = function () {
            return new Promise(function (resolve) {
                waiters.push(resolve);
                clearTimeout(timer);
                timer = setTimeout(function () {
                    var list = waiters;
                    waiters = [];
                    try {
                        var sizes = {};
                        ['atrak_saved_edits', 'atrak_saved_icons', 'atrak_saved_images',
                         'atrak_dynamic_elements_v1', 'atrak_honors_v1']
                            .forEach(function (k) {
                                sizes[k] = Math.round((localStorage.getItem(k) || '').length / 1024) + ' KB';
                            });
                        console.log('[lms-fix] حجم داده‌های رکورد main:', sizes);
                    } catch (e) {}
                    Promise.resolve(originalSync()).then(
                        function () { list.forEach(function (f) { f(); }); },
                        function () { list.forEach(function (f) { f(); }); }
                    );
                }, 1500);
            });
        };
    })();
 
    /* ---------------------------------------------------------
       ۱) صفحه‌ی سوالات یک درس (openQuestionChapter)
          خواندن از همان شناسه‌ای که پنل مدیریت در آن ذخیره می‌کند
       --------------------------------------------------------- */
 
    function categoryTitleOf(category) {
        if (category === 'first-term' || category === 'firstTerm' || category === 'first_term') return 'سوالات نوبت اول';
        if (category === 'second-term' || category === 'secondTerm' || category === 'second_term') return 'سوالات نوبت دوم';
        return 'سوالات متن کتاب';
    }

    function canonicalQuestionCategory(category) {
        var value = String(category || '').trim();
        if (value === 'first-term' || value === 'first_term' || value === 'firstTerm') return 'first-term';
        if (value === 'second-term' || value === 'second_term' || value === 'secondTerm') return 'second-term';
        return 'textbook';
    }

    function normalizeQuestionRecord(source) {
        if (!source || typeof source !== 'object' || Array.isArray(source)) return {};
        var data = source.questions && typeof source.questions === 'object'
            ? source.questions
            : source;
        var result = {};
        var aliases = {
            textbook: ['textbook', 'textBook', 'bookText', 'textbookQuestions'],
            'first-term': ['first-term', 'first_term', 'firstTerm'],
            'second-term': ['second-term', 'second_term', 'secondTerm']
        };
        Object.keys(aliases).forEach(function (canonical) {
            var found = null;
            aliases[canonical].some(function (key) {
                if (Array.isArray(data[key]) && data[key].length) {
                    found = data[key];
                    return true;
                }
                return false;
            });
            result[canonical] = found || [];
        });
        return result;
    }

    function mergeQuestionRecords(records) {
        var result = { textbook: [], 'first-term': [], 'second-term': [] };
        records.forEach(function (record) {
            var normalized = normalizeQuestionRecord(record);
            ['textbook', 'first-term', 'second-term'].forEach(function (category) {
                if (!result[category].length && normalized[category].length) {
                    result[category] = normalized[category];
                }
            });
        });
        return result;
    }

    function readLegacyLocalQuestionRecord(lessonKey) {
        var records = [];
        var keys = ['MIDDLE1_QUESTIONS_FINAL_V3', 'atrak_middle1_questions'];
        keys.forEach(function (storageKey) {
            try {
                var raw = localStorage.getItem(storageKey);
                if (!raw) return;
                var parsed = JSON.parse(raw);
                if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
                if (parsed[lessonKey] && typeof parsed[lessonKey] === 'object') {
                    records.push(parsed[lessonKey]);
                }
                var flat = {};
                ['textbook', 'first-term', 'first_term', 'firstTerm', 'second-term', 'second_term', 'secondTerm'].forEach(function (cat) {
                    var value = parsed[String(lessonKey) + '__' + cat];
                    if (Array.isArray(value)) flat[cat] = value;
                });
                if (Object.keys(flat).length) records.push(flat);
            } catch (e) {
                console.warn('[lms-fix] خواندن ذخیره محلی قدیمی سؤال‌ها ناموفق بود:', storageKey, e);
            }
        });
        try {
            if (typeof lessonQuestionsData !== 'undefined' && lessonQuestionsData && lessonQuestionsData[lessonKey]) {
                records.push(lessonQuestionsData[lessonKey]);
            }
        } catch (e) {}
        try {
            var cache = window.__atrakQuestionsCloudCache;
            if (cache && cache[lessonKey]) records.unshift(cache[lessonKey]);
        } catch (e) {}
        return mergeQuestionRecords(records);
    }

    async function loadQuestionRecordForKey(lessonKey) {
        var records = [];
        var errors = [];

        // قالب جدید: questions_lesson_<lessonKey>
        try {
            if (typeof loadQuestionsLessonFromCloud === 'function') {
                var modern = await loadQuestionsLessonFromCloud(lessonKey);
                if (modern) records.push(modern);
            }
        } catch (error) {
            errors.push(error);
        }

        // قالب قدیمی: lms_questions_<lessonKey>
        try {
            if (typeof loadLmsLessonFromCloud === 'function') {
                var legacy = await loadLmsLessonFromCloud(lessonKey);
                if (legacy) records.push(legacy);
            }
        } catch (error) {
            errors.push(error);
        }

        var local = readLegacyLocalQuestionRecord(String(lessonKey));
        records.push(local);

        var merged = mergeQuestionRecords(records);
        var hasAny = ['textbook', 'first-term', 'second-term'].some(function (category) {
            return Array.isArray(merged[category]) && merged[category].length > 0;
        });
        if (!hasAny && errors.length && records.length <= 1) throw errors[0];
        return merged;
    }

    // API مشترک برای سایر صفحات قدیمی LMS نیز در دسترس باشد.
    window.atrakLoadQuestionRecord = loadQuestionRecordForKey;

    async function loadChapterData(chapterId, parentLessonId, category) {
        var safeCategory = canonicalQuestionCategory(category);
        var firstRecord = {};

        // اول سوالات ذخیره‌شده مخصوص همین فصل/درس را بررسی کن.
        try {
            firstRecord = await loadQuestionRecordForKey(chapterId);
        } catch (error) {
            firstRecord = {};
            console.warn('[lms-fix] دریافت سوالات شناسه فصل ناموفق بود:', error);
        }
        if (Array.isArray(firstRecord[safeCategory]) && firstRecord[safeCategory].length) {
            return firstRecord;
        }

        // سپس قالب ذخیره‌شده در سطح کل کتاب را بررسی کن.
        if (parentLessonId && parentLessonId !== chapterId) {
            var parentRecord = {};
            try {
                parentRecord = await loadQuestionRecordForKey(parentLessonId);
            } catch (error) {
                console.warn('[lms-fix] دریافت سوالات شناسه کتاب ناموفق بود:', error);
            }
            if (Array.isArray(parentRecord[safeCategory]) && parentRecord[safeCategory].length) {
                return parentRecord;
            }
            if (!['textbook', 'first-term', 'second-term'].some(function (key) {
                return Array.isArray(firstRecord[key]) && firstRecord[key].length;
            })) return parentRecord;
        }

        return firstRecord;
    }
 
    function buildQuestionsHTML(list) {
        var html = '';
        list.forEach(function (item, index) {
            var question = typeof item === 'string'
                ? item
                : (item && (item.question || item.text)) || '.';
            var answer = typeof item === 'string' ? '' : ((item && item.answer) || '');
 
            html +=
                '<div style="margin-bottom:18px;padding:18px;border:1px solid var(--card-border);' +
                'border-radius:14px;background:rgba(255,255,255,.12);">' +
                '<div style="font-weight:900;font-size:14px;color:var(--accent-pink);">سوال ' + (index + 1) + '</div>' +
                '<div style="white-space:pre-wrap;line-height:2;font-size:16px;color:var(--text-color);margin-top:8px;">' +
                esc(question) + '</div>' +
                (answer
                    ? '<div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--card-border);">' +
                      '<div style="font-weight:900;color:var(--accent-pink);margin-bottom:6px;">پاسخ:</div>' +
                      '<div style="white-space:pre-wrap;line-height:2;font-size:15px;color:var(--text-color);">' +
                      esc(answer) + '</div></div>'
                    : '') +
                '</div>';
        });
        return html;
    }
 
    window.openQuestionChapter = async function (
        chapterId, chapterTitle, category, parentLessonId, parentLessonName, options
    ) {
        var container = document.getElementById('mainAppContent');
        if (!container) return;
 
        var silent = !!(options && options.silent);
 
        state.currentView = 'question-chapter';
 
        window.currentQuestionChapterId = chapterId;
        window.currentQuestionChapterTitle = chapterTitle;
        window.currentQuestionChapterCategory = category;
        window.currentLessonId = parentLessonId;
        window.currentLessonName = parentLessonName;
        window.currentQuestionCategory = category;
 
        saveLocation({
            t: 'chapter',
            chapterId: chapterId,
            chapterTitle: chapterTitle,
            category: category,
            lessonId: parentLessonId,
            lessonName: parentLessonName
        });
 
        var data;
        var loadError = null;
        try {
            data = await loadChapterData(chapterId, parentLessonId, category);
        } catch (error) {
            console.error('دریافت سوالات این درس ناموفق بود:', error);
            loadError = error;
            data = {};
        }
 
        // اگر کاربر در همین فاصله صفحه را عوض کرده، چیزی نساز
        if (state.currentView !== 'question-chapter' ||
            window.currentQuestionChapterId !== chapterId) {
            return;
        }
 
        var renderCategory = canonicalQuestionCategory(category);
        var list = Array.isArray(data[renderCategory]) ? data[renderCategory] : [];
 
        var bodyHTML = loadError
            ? '<div style="text-align:center;padding:30px;color:var(--text-muted);">' +
              'دریافت سوالات از سرور انجام نشد. اینترنت خود را بررسی کنید.<br><br>' +
              '<button type="button" id="lmsRetryBtn" data-lms-control="1" ' +
              'style="border:none;padding:10px 20px;border-radius:10px;cursor:pointer;' +
              'background:var(--primary);color:#fff;font-family:inherit;font-weight:800;">تلاش دوباره</button></div>'
            : (list.length
                ? buildQuestionsHTML(list)
                : '<div style="text-align:center;padding:30px;color:var(--text-muted);">' +
                  'هنوز سوالی برای این بخش ثبت نشده است.</div>');
 
        container.innerHTML =
            '<section class="glass-card fade-in-up" style="padding:25px;">' +
            '<button type="button" id="lmsBackBtn" data-lms-control="1" ' +
            'style="border:none;padding:10px 18px;border-radius:10px;cursor:pointer;' +
            'background:var(--primary);color:white;font-weight:800;font-family:inherit;margin-bottom:25px;">' +
            '← بازگشت به فهرست درس‌ها</button>' +
            '<div style="text-align:center;margin-bottom:25px;">' +
            '<h2 style="margin:0;font-size:23px;font-weight:900;color:var(--text-color);">' +
            esc(chapterTitle) + '</h2>' +
            '<p style="margin-top:8px;color:var(--text-muted);font-size:13px;">' +
            esc(categoryTitleOf(category)) + '</p></div>' +
            '<div style="min-height:60px;">' + bodyHTML + '</div>' +
            (state.isAdmin
                ? '<div style="margin-top:25px;">' +
                  '<button type="button" id="lmsAdminBtn" data-lms-control="1" ' +
                  'style="width:100%;border:none;padding:14px;border-radius:12px;cursor:pointer;' +
                  'background:#7c3aed;color:white;font-family:inherit;font-size:15px;font-weight:900;">' +
                  '✏️ مدیریت سوالات این درس</button></div>'
                : '') +
            '</section>';
 
        var back = document.getElementById('lmsBackBtn');
        if (back) {
            back.addEventListener('click', function () {
                window.openQuestionCategory(parentLessonId, parentLessonName, category);
            });
        }
 
        var retry = document.getElementById('lmsRetryBtn');
        if (retry) {
            retry.addEventListener('click', function () {
                window.openQuestionChapter(
                    chapterId, chapterTitle, category, parentLessonId, parentLessonName
                );
            });
        }
 
        var adminBtn = document.getElementById('lmsAdminBtn');
        if (adminBtn) {
            adminBtn.addEventListener('click', function () {
                // پنل مدیریت روی همان بخشی باز می‌شود که کاربر داخلش است
                window.showQuestionAdminPanel(chapterId, chapterTitle, category);
            });
        }
 
        afterDynamicRender();
 
        if (typeof updateBreadcrumbs === 'function') {
            try { updateBreadcrumbs(); } catch (e) {}
        }
 
        if (!silent) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };
 
    /* ---------------------------------------------------------
       ۲) پنل مدیریت: باز شدن روی بخش درست + تازه شدن صفحه بعد از بستن
       --------------------------------------------------------- */
 
    (function wrapAdminPanel() {
        var originalShow = window.showQuestionAdminPanel;
        if (typeof originalShow === 'function') {
            window.showQuestionAdminPanel = async function (lessonId, lessonName, initialCategory) {
                await originalShow.call(this, lessonId, lessonName);
                if (initialCategory && initialCategory !== 'textbook' &&
                    typeof renderQuestionAdminCategory === 'function') {
                    renderQuestionAdminCategory(lessonId, lessonName, initialCategory);
                }
            };
        }
 
        var originalClose = window.closeQuestionAdminPanel;
        if (typeof originalClose === 'function') {
            window.closeQuestionAdminPanel = function () {
                originalClose.apply(this, arguments);
 
                // بعد از بستن پنل، صفحه‌ی پشت آن با آخرین سوالات ذخیره‌شده تازه شود
                if (state.currentView === 'question-chapter' && window.currentQuestionChapterId) {
                    window.openQuestionChapter(
                        window.currentQuestionChapterId,
                        window.currentQuestionChapterTitle,
                        window.currentQuestionChapterCategory,
                        window.currentLessonId,
                        window.currentLessonName,
                        { silent: true }
                    );
                }
            };
        }
    })();
 
    /* ---------------------------------------------------------
       ۳) ذخیره‌ی محل در صفحه‌های فهرست سوالات
       --------------------------------------------------------- */
 
    (function wrapCategoryPages() {
        var originalCategory = window.openQuestionCategory;
        if (typeof originalCategory === 'function') {
            window.openQuestionCategory = function (lessonId, lessonName, category) {
                var result = originalCategory.apply(this, arguments);
                saveLocation({ t: 'cat', lessonId: lessonId, lessonName: lessonName, category: category });
                setTimeout(afterDynamicRender, 0);
                return result;
            };
        }
 
        var originalCategories = window.openQuestionCategories;
        if (typeof originalCategories === 'function') {
            window.openQuestionCategories = function (lessonId, lessonName) {
                var result = originalCategories.apply(this, arguments);
                saveLocation({ t: 'cats', lessonId: lessonId, lessonName: lessonName });
                return result;
            };
        }
    })();
 
    /* ---------------------------------------------------------
       ۴) عنوان و توضیح کارت‌ها: ذخیره در Supabase برای همه
       --------------------------------------------------------- */
 
    window.saveQuestionChapterSettings = function (settings) {
        localStorage.setItem('atrak_question_chapter_settings', JSON.stringify(settings));
 
        if (state.isAdmin && typeof saveQuestionChapterSettingsToCloud === 'function') {
            return saveQuestionChapterSettingsToCloud(settings);
        }
        return Promise.resolve(false);
    };
 
    window.editQuestionChapterText = async function (
        lessonId, lessonName, category, chapterId, defaultTitle
    ) {
        if (!state.isAdmin) return;
 
        // آخرین نسخه‌ی سرور را بگیر تا تنظیمات دیگران پاک نشود
        try { await loadQuestionChapterSettingsFromCloud(); } catch (e) {}
 
        var current = getQuestionChapterText(lessonId, category, chapterId, defaultTitle);
 
        var newTitle = prompt('عنوان این بخش را وارد کنید:', current.title);
        if (newTitle === null) return;
 
        var newDescription = prompt('توضیح زیر عنوان را وارد کنید:', current.description);
        if (newDescription === null) return;
 
        var settings = getQuestionChapterSettings();
        var key = lessonId + '__' + category + '__' + chapterId;
 
        settings[key] = {
            title: newTitle.trim() || defaultTitle,
            description: newDescription.trim() || 'برای مشاهده سوالات وارد شوید'
        };
 
        await window.saveQuestionChapterSettings(settings);
 
        window.openQuestionCategory(lessonId, lessonName, category);
    };
 
    /* ---------------------------------------------------------
       ۵) Realtime: تغییرات را بدون پرت کردن کاربر به صفحه‌ی اصلی اعمال کن
       --------------------------------------------------------- */
 
    window.applyCloudStateAfterRealtime = function () {
        try {
            state.theme = localStorage.getItem('atrak_theme') || state.theme;
            applyTheme(state.theme);
 
            // صفحه‌های پویا (مثل سوالات) از نو ساخته نمی‌شوند؛
            // فقط متن‌های ذخیره‌شده روی همان صفحه اعمال می‌شود.
            if (!isDynamicView()) {
                renderCurrentView();
            }
 
            loadSavedImages();
            loadSavedEdits();
            restoreIcons();
            initCarousel();
            generate100IconsList();
            renderAtrakDynamicElements();
 
            if (typeof renderAtrakNews === 'function') {
                try { renderAtrakNews(); } catch (e) {}
            }
        } catch (error) {
            console.warn('اعمال تغییرات لحظه‌ای سایت انجام نشد:', error);
        }
    };
 
    var rtStarted = false;
    var rtClient = null;
    var rtChannel = null;
 
    function onSiteStateChange(payload) {
        var row = payload && payload.new;
        if (!row || typeof row.id !== 'string') return;
 
        var id = row.id;
 
        // ----- تنظیمات و متن‌های کلی سایت -----
        if (id === SUPABASE_ROW_ID) {
            var incoming = row.data;
            if (!incoming || typeof incoming !== 'object') return;
 
            var incomingAt = Number(incoming.updatedAt || 0);
            var localAt = Number(localStorage.getItem('atrak_state_updated_at') || 0);
            if (incomingAt && localAt >= incomingAt) return;
 
            scheduleRealtimeSiteRefresh();
            return;
        }
 
        // مدیر تغییرِ خودش را دوباره دریافت نکند
        if (state && state.isAdmin === true) return;
 
        // ----- عنوان و توضیح کارت‌های درس‌ها -----
        if (id === ATRAK_QCHAPTER_ROW_ID) {
            loadQuestionChapterSettingsFromCloud().then(function () {
                if (state.currentView === 'question-chapters' &&
                    window.currentLessonId && window.currentQuestionCategory) {
                    var y = window.scrollY;
                    window.openQuestionCategory(
                        window.currentLessonId,
                        window.currentLessonName,
                        window.currentQuestionCategory
                    );
                    requestAnimationFrame(function () {
                        window.scrollTo({ top: y, behavior: 'auto' });
                    });
                }
            });
            return;
        }
 
        // ----- متن‌های ویرایش‌شده‌ی صفحه‌های سوالات -----
        if (id.indexOf(PAGE_EDIT_PREFIX) === 0) {
            var key = pageKey();
            if (key && id === pageRowId(key)) applyPageEdits(false);
            return;
        }
 
        // ----- سوالات یک درس -----
        if (id.indexOf(ATRAK_QLESSON_PREFIX) === 0 || id.indexOf('lms_questions_') === 0) {
            loadQuestionsBankFromCloud().then(function () {
                if (state.currentView === 'question-chapter' && window.currentQuestionChapterId) {
                    var y = window.scrollY;
                    window.openQuestionChapter(
                        window.currentQuestionChapterId,
                        window.currentQuestionChapterTitle,
                        window.currentQuestionChapterCategory,
                        window.currentLessonId,
                        window.currentLessonName,
                        { silent: true }
                    ).then(function () {
                        window.scrollTo({ top: y, behavior: 'auto' });
                    });
                }
            });
        }
    }
 
    // main.js این تابع را در آخرین مرحله‌ی بارگذاری سایت صدا می‌زند؛
    // بنابراین همین‌جا بهترین زمان بازگرداندن کاربر به صفحه‌ی قبلی است.
    window.startAtrakRealtime = async function () {
        restoreLocationOnce();
 
        if (rtStarted || !isCloudStorageConfigured()) return;
 
        if (!window.supabase || typeof window.supabase.createClient !== 'function') {
            console.warn('کتابخانه Supabase برای Realtime بارگذاری نشده است.');
            return;
        }
 
        rtStarted = true;
 
        try {
            rtClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
 
            rtChannel = rtClient
                .channel('atrak-site-state-realtime')
                .on(
                    'postgres_changes',
                    { event: '*', schema: 'public', table: 'site_state' },
                    onSiteStateChange
                )
                .subscribe(function (status) {
                    if (status === 'SUBSCRIBED') {
                        console.log('✅ Supabase Realtime فعال شد!');
                    } else {
                        console.warn('وضعیت اتصال Realtime:', status);
                    }
                });
        } catch (error) {
            rtStarted = false;
            console.error('❌ خطا در راه‌اندازی Realtime:', error);
        }
    };
})();
 
 
/* =========================================================
   grade7/data.js
   همه‌ی لینک‌های جزوه‌ها و سوالات پایه‌ی هفتم اینجاست.
 
   برای اضافه کردن لینک جدید فقط همین فایل را ویرایش کنید
   (راهنمای کامل در README.md).
 
   شناسه‌ی درس‌ها:
     m1-p7-lesson1 = قرآن           m1-p7-lesson5 = علوم
     m1-p7-lesson2 = پیام‌های آسمانی  m1-p7-lesson6 = مطالعات اجتماعی
     m1-p7-lesson3 = فارسی           m1-p7-lesson7 = عربی
     m1-p7-lesson4 = ریاضی           m1-p7-lesson8 = انگلیسی
   ========================================================= */
window.GRADE7 = window.GRADE7 || {};
 
 
/* ---------------------------------------------------------
   جزوه‌ها
   هر درس یک آرایه‌ی دو‌تایی است: [ جزوه ۱ ، جزوه ۲ ]
   ترتیب آرایه‌ها = ترتیب درس‌ها (اولی درس ۱، دومی درس ۲ ...)
   --------------------------------------------------------- */
window.GRADE7.notes = {
 
    // ---------------- قرآن هفتم ----------------
    'm1-p7-lesson1': {
        title: 'قرآن هفتم',
        lessons: [
            [   // درس 1
                'https://drive.google.com/file/d/1mm5sp5BKFwE-JZKmAQ6G7JYPk4AyOqdw/view?usp=sharing',
                'https://drive.google.com/file/d/1jWibRtJtYr-ExGM_oeAGxRFdV1r7VYAc/view?usp=sharing'
            ],
            [   // درس 2
                'https://drive.google.com/file/d/1czcGJIDx5rYFuVyzYJK3NDE774IIcn_k/view?usp=sharing',
                'https://drive.google.com/file/d/18SzgM6by1tEpsB37D9xyXvX1bYBVX3kM/view?usp=sharing'
            ],
            [   // درس 3
                'https://drive.google.com/file/d/1wGBzF6cr8avYwU3cvZU6EgxUnD9fYXY0/view?usp=sharing',
                'https://drive.google.com/file/d/1DZ4VG9P-q91z5MMdhRtWTMLGSZHKDJ8n/view?usp=sharing'
            ],
            [   // درس 4
                'https://drive.google.com/file/d/1fJPKMhc5nKp3JByvxLGV5mHia33CcrkY/view?usp=sharing',
                'https://drive.google.com/file/d/1QcFmvSh_SsrTCRkDednJS9w4_Z2WVT5F/view?usp=sharing'
            ],
            [   // درس 5
                'https://drive.google.com/file/d/1kYkL8unNRui5gtFlgQyceB-ad8U3lljE/view?usp=sharing',
                'https://drive.google.com/file/d/12U_nXue_afOCBvezTKSNbAPthZnB9wwQ/view?usp=sharing'
            ],
            [   // درس 6
                'https://drive.google.com/file/d/1IewjMZoSaMhv-pVpw0fjEsI5leMbVkKO/view?usp=sharing',
                'https://drive.google.com/file/d/1M4WhBwQB_J4oBEkxsvWbXumm4WPA97i2/view?usp=sharing'
            ],
            [   // درس 7
                'https://drive.google.com/file/d/1eJHuUEbuqU6m0h7ZRtVlzgnXrfZxjA0n/view?usp=sharing',
                'https://drive.google.com/file/d/1CC2-jO5LCt0mn2lHBoourk7So2AgxAdB/view?usp=sharing'
            ],
            [   // درس 8
                'https://drive.google.com/file/d/1waGve1U86Xk5Zoj2cZD33nHq1krr6e4U/view?usp=sharing',
                'https://drive.google.com/file/d/1kJVClW843HzAHH4f8Doup281jYTZAtyR/view?usp=sharing'
            ],
            [   // درس 9
                'https://drive.google.com/file/d/1JsgXRu_keQr5ohGPdPgz7fULxy9gn1Pi/view?usp=sharing',
                'https://drive.google.com/file/d/1jZTbbCSCkD8-whz4u42ZpZ6Nrb4uM6IL/view?usp=sharing'
            ],
            [   // درس 10
                'https://drive.google.com/file/d/1AiY3aGdDzIP9ZACtKKQumA10NfwDiUEx/view?usp=sharing',
                'https://drive.google.com/file/d/1sZHHQCtnaE_62gSSyyQLYVQ7rezKdrpK/view?usp=sharing'
            ],
            [   // درس 11
                'https://drive.google.com/file/d/1HaRYfAZAcWVcjz0XJKfWFfonf1rnjsvC/view?usp=sharing',
                'https://drive.google.com/file/d/1aStP3G4LyOMOrDM8Fi6XkPXAciBi7xWk/view?usp=sharing'
            ],
            [   // درس 12
                'https://drive.google.com/file/d/16Q4eHFu5cytfXmbqs4czwfM3cyXRO23l/view?usp=sharing',
                'https://drive.google.com/file/d/1elAb28P7ho1RQR_-kd_fit_scPe2qtSm/view?usp=sharing'
            ]
        ]
    }
 
    // ---------------- درس بعدی را اینجا اضافه کنید ----------------
    // ,'m1-p7-lesson2': { title: 'پیام‌های آسمانی هفتم', lessons: [ [لینک۱, لینک۲], ... ] }
};
 
 
/* ---------------------------------------------------------
   سوالات (دکمه‌ی لینک داخل صفحه‌ی سوالات هر درس)
   دسته‌ها: textbook (متن کتاب) | 'first-term' (نوبت اول) | 'second-term' (نوبت دوم)
   کلیدها شماره‌ی درس هستند.
   --------------------------------------------------------- */
window.GRADE7.questions = {
 
    // ---------------- ریاضی هفتم ----------------
    'm1-p7-lesson4': {
        title: 'ریاضی هفتم',
        textbook: {
            1: 'https://drive.google.com/file/d/1X_fDDsD4-Fxk2V9kFa61gqH5sbI92FkL/view?usp=sharing',
            2: 'https://drive.google.com/file/d/1dVyfZj91rTZkLGYz1ju9vjW9evFyKIAk/view?usp=sharing',
            3: 'https://drive.google.com/file/d/18Ci7Kp9lnTXC5aNVkKxZnsWIVLIsELiU/view?usp=sharing',
            4: 'https://drive.google.com/file/d/1IvO0iHtY3POvUdUtpMtd4lbNr8GiZMnp/view?usp=sharing',
            5: 'https://drive.google.com/file/d/10p_fsigU4WJ0xJ5yRXFgA02Wti_W8RY0/view?usp=sharing',
            6: 'https://drive.google.com/file/d/1seYzOL1wTSdK8OQryiCyuYbnTZhpI00H/view?usp=sharing',
            7: 'https://drive.google.com/file/d/1-eg9tEUpR3vIMsy3FfO1e79PD_PIceIf/view?usp=sharing',
            8: 'https://drive.google.com/file/d/14EcaBy2zOZdjU6R26KXAMhOa_RYO6YcP/view?usp=sharing',
            9: 'https://drive.google.com/file/d/1pTsfud1rme607KR3SUBrVI4zoXIYxP-U/view?usp=sharing'
        }
    }
};
 
 
/* =========================================================
   grade7/notes.js
   صفحه‌ی «جزوه‌ها» برای دروس پایه‌ی هفتم.
   داده‌ها از grade7/data.js (window.GRADE7.notes) خوانده می‌شوند.
   این فایل باید بعد از main.js و data.js بارگذاری شود.
   ========================================================= */
(function () {
    'use strict';
 
    var COLOR = 'var(--primary-purple,#4a154b)';
 
    /* استایل ردیف جزوه‌ها: با رفتن ماوس روی هر ردیف، کادرش کمی پررنگ و برجسته می‌شود */
    var NOTES_CSS =
        '.g7-note-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;' +
        'gap:12px;padding:14px 18px;margin-bottom:12px;border-radius:14px;' +
        'border:1px solid var(--card-border);background:rgba(255,255,255,.12);' +
        'transition:background .25s ease,border-color .25s ease,box-shadow .25s ease,transform .25s ease;}' +
        '.g7-note-title{font-weight:900;font-size:16px;color:var(--text-color);transition:color .25s ease;}' +
        '.g7-note-row:hover{border-color:rgba(74,21,75,.45);background:rgba(74,21,75,.07);' +
        'box-shadow:0 10px 24px -14px rgba(74,21,75,.55);transform:translateY(-2px);}' +
        '.g7-note-row:hover{border-color:color-mix(in srgb,var(--primary-purple,#4a154b) 45%,transparent);' +
        'background:color-mix(in srgb,var(--primary-purple,#4a154b) 8%,transparent);' +
        'box-shadow:0 10px 24px -14px color-mix(in srgb,var(--primary-purple,#4a154b) 60%,transparent);}' +
        '.g7-note-row:hover .g7-note-title{color:var(--primary-purple,#4a154b);}' +
        '@media (prefers-reduced-motion:reduce){.g7-note-row{transition:none;}.g7-note-row:hover{transform:none;}}';
 
    function getNotes() {
        return (window.GRADE7 && window.GRADE7.notes) || {};
    }
 
    function toFa(n) {
        return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
    }
 
    function noteButton(url, label) {
        return '<a href="' + url + '" target="_blank" rel="noopener noreferrer" ' +
            'style="display:inline-flex;align-items:center;gap:7px;padding:8px 18px;' +
            'border-radius:10px;border:2px solid ' + COLOR + ';color:' + COLOR + ';' +
            'background:transparent;font-family:inherit;font-size:14px;font-weight:800;' +
            'text-decoration:none;cursor:pointer;transition:background .2s,color .2s;" ' +
            'onmouseover="this.style.background=\'' + COLOR + '\';this.style.color=\'#fff\'" ' +
            'onmouseout="this.style.background=\'transparent\';this.style.color=\'' + COLOR + '\'">' +
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
            'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>' +
            '<polyline points="14 2 14 8 20 8"></polyline></svg>' +
            '<span>' + label + '</span></a>';
    }
 
    var originalNotes = window.openLessonNotes;
    var prevHTML = null;
    var prevView = null;
 
    /* ---------------------------------------------------------
       باز کردن صفحه‌ی جزوه‌ها
       --------------------------------------------------------- */
    window.openLessonNotes = function (lessonId, lessonName) {
        var cfg = getNotes()[String(lessonId || '').trim()];
        var container = document.getElementById('mainAppContent');
 
        // درس‌هایی که هنوز جزوه ندارند مثل قبل عمل می‌کنند
        if (!cfg || !container) {
            if (typeof originalNotes === 'function') return originalNotes.apply(this, arguments);
            return;
        }
 
        if (state.currentView !== 'lesson-notes') {
            prevHTML = container.innerHTML;
            prevView = state.currentView;
        }
        state.currentView = 'lesson-notes';
        window.currentLessonId = lessonId;
        window.currentLessonName = lessonName;
 
        var rows = '';
        cfg.lessons.forEach(function (links, i) {
            var buttons = '';
            links.forEach(function (url, j) {
                if (url) buttons += noteButton(url, 'جزوه ' + toFa(j + 1));
            });
            rows +=
                '<div class="g7-note-row">' +
                '<div class="g7-note-title">' +
                'جزوه درس ' + toFa(i + 1) + ' ' + cfg.title + '</div>' +
                '<div style="display:flex;gap:10px;flex-wrap:wrap;">' + buttons + '</div></div>';
        });
 
        container.innerHTML =
            '<style>' + NOTES_CSS + '</style>' +
            '<section class="glass-card fade-in-up" style="padding:25px;">' +
            '<button type="button" id="notesBackBtn" data-lms-control="1" ' +
            'style="border:none;padding:10px 18px;border-radius:10px;cursor:pointer;' +
            'background:' + COLOR + ';color:white;font-weight:800;font-family:inherit;margin-bottom:25px;">' +
            '← بازگشت</button>' +
            '<div style="text-align:center;margin-bottom:25px;">' +
            '<h2 style="margin:0;font-size:23px;font-weight:900;color:var(--text-color);">جزوه‌های ' + cfg.title + '</h2>' +
            '<p style="margin-top:8px;color:var(--text-muted);font-size:13px;">درس مورد نظر را پیدا کنید و جزوه را باز کنید</p></div>' +
            rows + '</section>';
 
        var back = document.getElementById('notesBackBtn');
        if (back) {
            back.addEventListener('click', function () {
                if (prevHTML !== null) {
                    container.innerHTML = prevHTML;
                    state.currentView = prevView || 'home';
                    prevHTML = null;
                    prevView = null;
                    if (state.isAdmin && typeof enableAdminEditableFields === 'function') {
                        try { enableAdminEditableFields(); } catch (e) {}
                    }
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                    location.reload();
                }
            });
        }
 
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
 
    /* ---------------------------------------------------------
       کارت «جزوه‌ها» در صفحه‌ی درس (ساخته‌شده با lessonCards در main.js)
       مستقیم پیام «به‌زودی فعال می‌شود» را نشان می‌داد و openLessonNotes را
       صدا نمی‌زد. اینجا کلیک روی آن را برای درس‌هایی که جزوه دارند
       به صفحه‌ی جزوه‌ها وصل می‌کنیم.
       --------------------------------------------------------- */
    document.addEventListener('click', function (e) {
        var card = e.target && e.target.closest ? e.target.closest('.drilldown-card') : null;
        if (!card) return;
 
        var handler = card.getAttribute('onclick') || '';
        if (handler.indexOf('alert(') === -1 || handler.indexOf('جزوه') === -1) return;
 
        var section = card.closest('section');
        var titleEl = section && section.querySelector('[data-editable$="-title"]');
        var lessonId = titleEl ? String(titleEl.getAttribute('data-editable')).replace(/-title$/, '') : '';
        var cfg = getNotes()[lessonId];
        if (!cfg) return; // درس بدون جزوه: همان پیام قبلی
 
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        window.openLessonNotes(lessonId, cfg.title);
    }, true);
})();
 
 
/* =========================================================
   grade7/questions.js
   دکمه‌ی لینک فایل (Google Drive) داخل صفحه‌ی سوالات هر درس.
   داده‌ها از grade7/data.js (window.GRADE7.questions) خوانده می‌شوند.
   این فایل باید بعد از lms-fix.js و data.js بارگذاری شود.
   ========================================================= */
(function () {
    'use strict';
 
    var COLOR = 'var(--primary-purple,#4a154b)';
    var BTN_ID = 'driveLinkBtnWrap';
 
    // شناسه‌ی صفحه: <درس>__questions__<دسته>__chapter_<شماره>
    var ID_PATTERN = /^(.+?)__questions__(.+?)__chapter_(.+)$/;
 
    function findLink(chapterId) {
        var m = ID_PATTERN.exec(String(chapterId || ''));
        if (!m) return '';
        var all = (window.GRADE7 && window.GRADE7.questions) || {};
        var lesson = all[m[1]];
        var category = lesson && lesson[m[2]];
        return (category && category[m[3]]) || '';
    }
 
    function injectDriveButton() {
        try {
            var url = findLink(window.currentQuestionChapterId);
            var container = document.getElementById('mainAppContent');
            if (!url || !container || document.getElementById(BTN_ID)) return;
            if (state.currentView !== 'question-chapter') return;
 
            var body = container.querySelector('section > div[style*="min-height"]');
            if (!body) return;
 
            var wrap = document.createElement('div');
            wrap.id = BTN_ID;
            wrap.setAttribute('data-lms-control', '1');
            wrap.style.cssText = 'text-align:center;margin:-8px 0 22px;';
            wrap.innerHTML =
                '<a href="' + url + '" target="_blank" rel="noopener noreferrer" ' +
                'style="display:inline-flex;align-items:center;gap:10px;padding:12px 26px;' +
                'border-radius:12px;border:2px solid ' + COLOR + ';color:' + COLOR + ';' +
                'background:transparent;font-family:inherit;font-size:15px;font-weight:800;' +
                'text-decoration:none;cursor:pointer;transition:background .2s,color .2s;" ' +
                'onmouseover="this.style.background=\'' + COLOR + '\';this.style.color=\'#fff\'" ' +
                'onmouseout="this.style.background=\'transparent\';this.style.color=\'' + COLOR + '\'">' +
                '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
                'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
                '<polyline points="7 10 12 15 17 10"></polyline>' +
                '<line x1="12" y1="15" x2="12" y2="3"></line></svg>' +
                '<span>مشاهده و دانلود فایل سوالات با جواب</span></a>';
 
            body.parentNode.insertBefore(wrap, body);
        } catch (e) {
            console.warn('افزودن دکمه‌ی لینک فایل انجام نشد:', e);
        }
    }
 
    var original = window.openQuestionChapter;
    if (typeof original !== 'function') return;
 
    window.openQuestionChapter = async function () {
        var result = await original.apply(this, arguments);
        injectDriveButton();
        return result;
    };
})();
;
/* js/floating-icons.js */
/* =========================================================
   آیکون‌های شناور پس‌زمینه سایت اترک
   - بدون نیاز به ویرایش CSS یا HTML (استایل خودش را تزریق می‌کند)
   - پشت تمام محتوا، غیرقابل کلیک، سبک و با پشتیبانی از حالت شب
   ========================================================= */
(function () {
    'use strict';

    /* ---------- تنظیمات (می‌توانید عوض کنید) ---------- */
    var CONFIG = {
        desktopCols: 5,        // تعداد ستون در دسکتاپ
        desktopRows: 3,        // تعداد ردیف در دسکتاپ   (۵×۳ = ۱۵ آیکون)
        mobileCols: 3,         // تعداد ستون در موبایل
        mobileRows: 5,         // تعداد ردیف در موبایل   (۳×۵ = ۱۵ آیکون)
        mobileBreakpoint: 700, // عرض (px) که زیرش حالت موبایل است
        minSize: 30,           // کوچک‌ترین اندازه آیکون (px)
        maxSize: 58,           // بزرگ‌ترین اندازه آیکون (px)
        opacityLight: 0.22,    // شفافیت در حالت روز
        opacityDark: 0.34,     // شفافیت در حالت شب
        colorsLight: ['#ec4899', '#a855f7', '#6d28d9', '#f472b6'],
        colorsDark: ['#a8b8ff', '#b9a6f5', '#91c4f4', '#d2a8eb', '#9fded7']
    };

    /* ---------- آیکون‌های آموزشی (SVG خطی) ---------- */
    var ICONS = [
        /* کتاب باز */
        '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
        /* کلاه فارغ‌التحصیلی */
        '<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/><path d="M22 10v6"/>',
        /* مداد */
        '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/><path d="m15 5 4 4"/>',
        /* لامپ ایده */
        '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.8.7 1 1.5 1 2.3h6c0-.8.2-1.6 1-2.3A7 7 0 0 0 12 2z"/>',
        /* اتم */
        '<circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
        /* ماشین‌حساب */
        '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/>',
        /* جام */
        '<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
        /* ستاره */
        '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
        /* لپ‌تاپ */
        '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/>',
        /* کره زمین */
        '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>',
        /* مدال */
        '<circle cx="12" cy="15" r="6"/><path d="M8.5 9.5 6 2h4l2 5 2-5h4l-2.5 7.5"/>',
        /* موشک */
        '<path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9-.8-.7-2.1-.8-2.9-.1z"/><path d="m12 15-3-3a22 22 0 0 1 2-4 12 12 0 0 1 11-6c0 3-1 8-6 11a22 22 0 0 1-4 2z"/>',
        /* درخشش */
        '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"/>'
    ];

    /* ---------- استایل (یک‌بار تزریق می‌شود) ---------- */
    function injectStyle() {
        if (document.getElementById('atrakFloatIconsStyle')) return;

        var css = [
            '#atrakFloatIcons{position:fixed;inset:0;width:100%;height:100%;overflow:hidden;',
            'pointer-events:none;z-index:0;}',

            '.atrak-fi{position:absolute;line-height:0;',
            'color:var(--fi-color-light,#a855f7);',
            'opacity:var(--fi-o,.22);',
            'animation:atrakFiFloat var(--fi-t,14s) ease-in-out infinite alternate;',
            'animation-delay:var(--fi-d,0s);will-change:translate,rotate;}',

            '.atrak-fi svg{width:100%;height:100%;display:block;fill:none;stroke:currentColor;',
            'stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;',
            'animation:atrakFiPulse var(--fi-p,6s) ease-in-out infinite alternate;',
            'animation-delay:var(--fi-d,0s);}',

            'html[data-theme="dark"] #atrakFloatIcons .atrak-fi,body[data-theme="dark"] #atrakFloatIcons .atrak-fi{',
            'color:var(--fi-color-dark,#a8b8ff)!important;opacity:var(--fi-od,.34);}',
            'html[data-theme="light"] #atrakFloatIcons .atrak-fi,body[data-theme="light"] #atrakFloatIcons .atrak-fi{',
            'color:var(--fi-color-light,#a855f7)!important;}',

            '@keyframes atrakFiFloat{',
            '0%{translate:0 0;rotate:0deg;}',
            '100%{translate:var(--fi-dx,20px) var(--fi-dy,-40px);rotate:var(--fi-r,25deg);}}',

            '@keyframes atrakFiPulse{',
            '0%{transform:scale(.88);}100%{transform:scale(1.12);}}',

            '@media (prefers-reduced-motion:reduce){',
            '.atrak-fi,.atrak-fi svg{animation:none!important;}}'
        ].join('');

        var style = document.createElement('style');
        style.id = 'atrakFloatIconsStyle';
        style.textContent = css;
        document.head.appendChild(style);
    }

    /* ---------- ابزار تصادفی ---------- */
    function rand(min, max) { return min + Math.random() * (max - min); }
    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    /* ---------- ساخت لایه ---------- */
    var currentMode = '';

    function build() {
        var isMobile = window.innerWidth < CONFIG.mobileBreakpoint;
        var mode = isMobile ? 'm' : 'd';
        if (mode === currentMode && document.getElementById('atrakFloatIcons')) return;
        currentMode = mode;

        var old = document.getElementById('atrakFloatIcons');
        if (old) old.remove();

        var cols = isMobile ? CONFIG.mobileCols : CONFIG.desktopCols;
        var rows = isMobile ? CONFIG.mobileRows : CONFIG.desktopRows;
        var sizeMax = isMobile ? Math.round(CONFIG.maxSize * 0.75) : CONFIG.maxSize;
        var sizeMin = isMobile ? Math.round(CONFIG.minSize * 0.8) : CONFIG.minSize;

        var layer = document.createElement('div');
        layer.id = 'atrakFloatIcons';
        layer.setAttribute('aria-hidden', 'true');

        /* آیکون‌ها را بُر می‌زنیم تا تکرار پشت‌سرهم نداشته باشیم */
        var pool = ICONS.slice().sort(function () { return Math.random() - 0.5; });
        var n = 0;

        for (var r = 0; r < rows; r++) {
            for (var c = 0; c < cols; c++) {
                /* هر سلول شبکه یک آیکون با جابه‌جایی تصادفی؛ پخش یکنواخت و طبیعی */
                var left = ((c + rand(0.15, 0.85)) / cols) * 100;
                var top  = ((r + rand(0.15, 0.85)) / rows) * 100;
                var size = Math.round(rand(sizeMin, sizeMax));

                var el = document.createElement('div');
                el.className = 'atrak-fi';
                el.style.left = left.toFixed(1) + '%';
                el.style.top = top.toFixed(1) + '%';
                el.style.width = size + 'px';
                el.style.height = size + 'px';
                /* Keep both palettes as CSS variables so the same icon changes color with the theme. */
                el.style.setProperty('--fi-color-light', pick(CONFIG.colorsLight));
                el.style.setProperty('--fi-color-dark', pick(CONFIG.colorsDark));

                el.style.setProperty('--fi-o', CONFIG.opacityLight);
                el.style.setProperty('--fi-od', CONFIG.opacityDark);
                el.style.setProperty('--fi-t', rand(11, 20).toFixed(1) + 's');
                el.style.setProperty('--fi-p', rand(4, 8).toFixed(1) + 's');
                el.style.setProperty('--fi-d', '-' + rand(0, 15).toFixed(1) + 's');
                el.style.setProperty('--fi-dx', Math.round(rand(-40, 40)) + 'px');
                el.style.setProperty('--fi-dy', Math.round(rand(-70, -25)) + 'px');
                el.style.setProperty('--fi-r', Math.round(rand(-35, 35)) + 'deg');

                el.innerHTML =
                    '<svg viewBox="0 0 24 24" focusable="false">' +
                    pool[n % pool.length] +
                    '</svg>';

                layer.appendChild(el);
                n++;
            }
        }

        document.body.insertBefore(layer, document.body.firstChild);
    }

    /* ---------- اجرا ---------- */
    function init() {
        injectStyle();
        build();

        var timer;
        window.addEventListener('resize', function () {
            clearTimeout(timer);
            timer = setTimeout(build, 250);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

;
/* js/hero-polish.js */
/* انیمیشن شمارنده‌های هیرو و وضعیت نوار تاریخچه؛ بدون زوم یا اسکرول خودکار */
(() => {
  'use strict';
  let hero = null;
  let counterRunId = 0;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const toPersianDigits = value => String(value).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

  function animateCounters(targetHero) {
    const runId = ++counterRunId;
    targetHero.querySelectorAll('[data-count]').forEach((el, index) => {
      if (el.dataset.counted === 'true') return;
      el.dataset.counted = 'true';
      const target = Number(el.dataset.count);
      if (!Number.isFinite(target)) return;
      if (reducedMotion && reducedMotion.matches) {
        el.textContent = toPersianDigits(target);
        return;
      }
      const duration = target > 100 ? 950 : 700;
      window.setTimeout(() => {
        let start = null;
        const tick = timestamp => {
          if (runId !== counterRunId || !el.isConnected) return;
          if (start === null) start = timestamp;
          const p = Math.min((timestamp - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = toPersianDigits(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(tick);
          else el.textContent = toPersianDigits(target);
        };
        requestAnimationFrame(tick);
      }, index * 75);
    });
  }

  function findHero() {
    const found = document.getElementById('atrakHero');
    if (!found) return;
    if (found !== hero) {
      hero = found;
      hero.classList.remove('is-exiting');
      hero.classList.add('is-ready');
      animateCounters(hero);
    }
  }

  function updateHeaderScrollState() {
    // Header rows stay in normal document flow and leave the viewport in order.
    document.body?.classList.remove('atrak-has-scrolled');
    const historyBar = document.getElementById('pageNavigationBar');
    if (historyBar) historyBar.classList.remove('atrak-history-pinned', 'header-hidden');
  }

  function boot() {
    findHero();
    updateHeaderScrollState();
    const host = document.getElementById('mainAppContent');
    if (host && 'MutationObserver' in window) {
      new MutationObserver(findHero).observe(host, { childList: true, subtree: true });
    }
    window.addEventListener('scroll', updateHeaderScrollState, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();

;
/* js/nav-fix.js */
/* =========================================================
   nav-fix.js  —  ناوبری یکپارچه و دقیق سایت اترک

   این فایل باید «آخرین» اسکریپت پروژه در index.html باشد.

   مشکل قبلی:
   • صفحه‌های پویا (سوالات، فیلم‌ها، جزوه‌ها، ...) داخل views نبودند؛
     renderCurrentView برای آن‌ها «صفحه اصلی» را نشان می‌داد و دکمه‌ی بک
     کاربر را به صفحه‌ی اول می‌فرستاد.
   • بعضی صفحه‌ها اصلاً در تاریخچه ثبت نمی‌شدند (currentView عوض نمی‌شد).
   • دکمه‌های «بازگشت» داخل صفحه‌ها با location.reload() یا با برگرداندن
     HTML ذخیره‌شده کار می‌کردند و تاریخچه را به‌هم می‌ریختند.
   • تاریخچه در localStorage مشترک بین تب‌ها بود و بعد از باز کردن دوباره‌ی
     سایت با صفحه‌ی نمایش‌داده‌شده هماهنگ نبود.

   راه‌حل:
   هر صفحه (ثابت یا پویا) به‌صورت یک «ورودی» با راه‌ساز خودش
   (نام تابع بازکننده + آرگومان‌ها) در یک پشته‌ی تاریخچه ثبت می‌شود.
   بک / فوروارد / بک مرورگر / دکمه‌های «بازگشت» داخل صفحه / F5
   همه از همین یک پشته استفاده می‌کنند و صفحه را با همان راه‌ساز
   دوباره می‌سازند.
   ========================================================= */
(function () {
    'use strict';
    if (window.AtrakNav) return;

    var STORE_KEY = 'atrak_nav_v2';       // sessionStorage (مخصوص هر تب)
    var OLD_STORE_KEY = 'atrak_navigation_history_v1';
    var MAX_ENTRIES = 60;
    var SENTINEL = 'atrakNav';

    /* تابع‌هایی که یک «صفحه‌ی کامل» داخل #mainAppContent می‌سازند.
       مقدار true یعنی فقط برای دانش‌آموز/مدیر واردشده در دسترس است. */
    var PAGE_OPENERS = {
        openQuestionCategories: true,
        openQuestionCategory: true,
        openQuestionChapter: true,
        openLessonQuestions: true,
        showQuestionList: true,
        openM1QuestionList: true,
        showLessonContent: true,
        openLessonVideos: true,
        openLessonVideoChapter: true,
        openLessonNotes: true,
        openAtrakNews: false
    };

    var stack = [];          // ورودی‌ها: {k, fn, args, sig, cv, scroll}
    var idx = 0;             // اندیس صفحه‌ی فعلی
    var ready = true;        // آیا پشته با چیزی که روی صفحه است هماهنگ است؟
    var restoreCancelled = false;
    var restoreStarted = false;
    var savedForRestore = null;

    var busy = 0;            // پنجره‌ی «این تغییر محتوا کار خود ماست»
    var syncDepth = 0;       // فراخوانی تو در توی بازکننده‌ها
    var replaying = 0;       // در حال بازسازی یک ورودی از تاریخچه
    var contentSets = 0;     // تعداد دفعاتی که محتوای اصلی عوض شده
    var dirty = false;       // صفحه‌ای ثبت‌نشده (مثلاً پنل مدیریت) روی صفحه است

    var browserHistoryOk = true;

    /* ---------------------------------------------------------
       ابزارهای کمکی
       --------------------------------------------------------- */

    function $(id) { return document.getElementById(id); }

    function homeEntry() {
        return { k: 'home', fn: null, args: [], sig: 'v:home', cv: 'home', scroll: 0 };
    }

    function isPrimitive(v) {
        return v == null || typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean';
    }

    function cleanArgs(list) {
        var out = [];
        for (var i = 0; i < list.length; i++) out.push(isPrimitive(list[i]) ? (list[i] == null ? null : list[i]) : null);
        while (out.length && out[out.length - 1] === null) out.pop();
        return out;
    }

    function sigOf(fn, args) {
        return fn ? ('f:' + fn + ':' + JSON.stringify(args)) : null;
    }

    function allowed() {
        try {
            return !!(state && state.isAdmin) ||
                (typeof isStudentLoggedIn === 'function' && isStudentLoggedIn());
        } catch (e) { return false; }
    }

    function needsLogin(entry) {
        if (!entry) return false;
        if (entry.fn) return PAGE_OPENERS[entry.fn] !== false;
        try {
            return typeof isStudentProtectedView === 'function' && isStudentProtectedView(entry.k);
        } catch (e) { return false; }
    }

    function toast(msg) {
        if (typeof showToast === 'function') { try { showToast(msg); } catch (e) {} }
    }

    function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

    /* ---------------------------------------------------------
       ذخیره و خواندن (برای F5)
       --------------------------------------------------------- */

    function persist() {
        try {
            var slim = stack.map(function (e) {
                return { k: e.k, fn: e.fn, args: e.args, cv: e.cv, scroll: e.scroll || 0 };
            });
            sessionStorage.setItem(STORE_KEY, JSON.stringify({ v: 2, idx: idx, stack: slim }));
        } catch (e) { /* ذخیره‌سازی در دسترس نیست */ }
    }

    function readStore() {
        try {
            var raw = JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null');
            if (!raw || raw.v !== 2 || !Array.isArray(raw.stack) || !raw.stack.length) return null;
            var list = [];
            raw.stack.forEach(function (e) {
                if (!e || typeof e.k !== 'string') return;
                var args = Array.isArray(e.args) ? e.args : [];
                if (e.fn) {
                    if (!Object.prototype.hasOwnProperty.call(PAGE_OPENERS, e.fn)) return;
                } else if (e.k !== 'home' && !(typeof views !== 'undefined' && views[e.k])) {
                    return;
                }
                list.push({
                    k: e.k, fn: e.fn || null, args: args,
                    sig: e.fn ? sigOf(e.fn, args) : 'v:' + e.k,
                    cv: e.cv || e.k, scroll: Number(e.scroll) || 0
                });
            });
            if (!list.length) return null;
            if (list[0].fn || list[0].k !== 'home') list.unshift(homeEntry());
            var i = Math.max(0, Math.min(Number(raw.idx) || 0, list.length - 1));
            return { stack: list, idx: i };
        } catch (e) { return null; }
    }

    /* ---------------------------------------------------------
       دکمه‌های قبلی / بعدی در هدر
       --------------------------------------------------------- */

    function updateButtons() {
        var b = $('btnBack');
        var f = $('btnForward');
        if (b) b.disabled = !(idx > 0 || dirty);
        if (f) f.disabled = !(idx < stack.length - 1);
    }

    function mirrorState() {
        try {
            state.history = stack.map(function (e) { return e.fn || e.k; });
            state.historyIndex = idx;
        } catch (e) {}
    }

    function afterNav() {
        mirrorState();
        persist();
        updateButtons();
        ensureSentinel();
    }

    /* ---------------------------------------------------------
       ثبت یک صفحه در پشته
       --------------------------------------------------------- */

    function ensureReady() {
        if (ready) return;
        // کاربر قبل از بازگردانی خودکار، خودش جایی رفته: صفحه‌ی نمایش‌داده‌شده «خانه» است.
        stack = [homeEntry()];
        idx = 0;
        ready = true;
        restoreCancelled = true;
    }

    /* data: {k, fn, args, sig, cv} ؛ leaveScroll: اسکرول صفحه‌ای که ترک می‌شود */
    function commit(data, leaveScroll) {
        ensureReady();
        var cur = stack[idx];
        if (cur) cur.scroll = leaveScroll || 0;

        // همان صفحه‌ی فعلی (تازه‌سازی): ورودی جدید نمی‌سازیم
        if (cur && cur.sig === data.sig) {
            cur.args = data.args;
            cur.cv = data.cv;
            dirty = false;
            afterNav();
            return 'refresh';
        }

        // صفحه‌ای که قبلاً در تاریخچه بوده (مثلاً دکمه‌ی «بازگشت» داخل صفحه یا مسیر
        // breadcrumb): یعنی کاربر به عقب برگشته، نه این‌که صفحه‌ی جدیدی باز کرده.
        for (var j = idx - 1; j >= 0; j--) {
            if (stack[j].sig === data.sig) {
                stack.length = j + 1;
                idx = j;
                stack[j].args = data.args;
                stack[j].cv = data.cv;
                dirty = false;
                afterNav();
                return 'back';
            }
        }

        stack.length = idx + 1;                    // آینده‌ی قبلی حذف می‌شود
        stack.push({ k: data.k, fn: data.fn, args: data.args, sig: data.sig, cv: data.cv, scroll: 0 });
        if (stack.length > MAX_ENTRIES) stack.splice(1, 1);   // «خانه» همیشه اولین ورودی می‌ماند
        idx = stack.length - 1;
        dirty = false;
        afterNav();
        return 'push';
    }

    /* ---------------------------------------------------------
       ساخت دوباره‌ی یک ورودی از تاریخچه
       --------------------------------------------------------- */

    var origRender = window.renderCurrentView;      // نسخه‌ی نهایی (با لایه‌ی lms-fix)

    function renderPassThrough() {
        busy++;
        try { return origRender.apply(window, arguments); }
        finally { busy--; }
    }

    function holdBusy(promise) {
        // تا پایان کار بازکننده‌ی ناهمگام، تغییر محتوا «کار خود ماست»
        busy++;
        var released = false;
        function release() { if (!released) { released = true; busy--; } }
        var timer = setTimeout(release, 15000);
        promise.then(function () { clearTimeout(timer); release(); },
                     function () { clearTimeout(timer); release(); });
    }

    function replay(entry, opts) {
        opts = opts || {};
        var result;
        replaying++;
        busy++;
        try {
            if (entry.fn) {
                var f = window[entry.fn];
                if (typeof f !== 'function') throw new Error('بازکننده‌ی صفحه پیدا نشد: ' + entry.fn);
                var args = (entry.args || []).slice();
                if (entry.fn === 'openQuestionChapter') {
                    while (args.length < 5) args.push(null);
                    args[5] = { silent: true };
                }
                result = f.apply(window, args);
            } else {
                state.currentView = entry.k;
                result = origRender.call(window);
            }
        } catch (err) {
            busy--;
            throw err;
        } finally {
            replaying--;
        }
        var p = Promise.resolve(result);
        var released = false;
        function release() { if (!released) { released = true; busy--; } }
        var timer = setTimeout(release, 15000);
        return p.then(function (v) { clearTimeout(timer); release(); return v; },
                      function (e) { clearTimeout(timer); release(); throw e; });
    }

    function restoreScroll(y) {
        var top = Number(y) || 0;
        try { window.scrollTo({ top: top, behavior: 'instant' }); } catch (e) { window.scrollTo(0, top); }
        setTimeout(function () {
            try { window.scrollTo({ top: top, behavior: 'instant' }); } catch (e) { window.scrollTo(0, top); }
        }, 150);
    }

    function fallbackHome() {
        stack = [homeEntry()];
        idx = 0;
        dirty = false;
        try {
            return replay(stack[0]).then(function () { afterNav(); restoreScroll(0); });
        } catch (e) {
            afterNav();
            return Promise.resolve();
        }
    }

    /* رفتن به ورودی t از پشته */
    function moveTo(t) {
        ensureReady();
        if (t < 0 || t >= stack.length) return Promise.resolve();

        var cur = stack[idx];
        if (cur) cur.scroll = window.scrollY || 0;

        // صفحه‌ی نیازمند ورود، ولی کاربر دیگر وارد نیست: به نزدیک‌ترین صفحه‌ی عمومی قبل از آن برو
        if (needsLogin(stack[t]) && !allowed()) {
            var k = t;
            while (k > 0 && needsLogin(stack[k])) k--;
            stack.length = k + 1;
            t = k;
        }

        var entry = stack[t];
        idx = t;
        dirty = false;
        afterNav();

        var p;
        try {
            p = replay(entry);
        } catch (err) {
            return failEntry(t, err);
        }
        return p.then(function () {
            restoreScroll(entry.scroll);
            afterNav();
        }, function (err) { return failEntry(t, err); });
    }

    function failEntry(t, err) {
        try { console.warn('[nav-fix] بازسازی صفحه ناموفق بود:', err); } catch (e) {}
        // ورودی خراب حذف می‌شود و به ورودی سالم قبلی می‌رویم
        stack.splice(t, 1);
        idx = Math.max(0, Math.min(t - 1, stack.length - 1));
        if (!stack.length || (stack[0].fn || stack[0].k !== 'home')) stack.unshift(homeEntry());
        var entry = stack[idx];
        afterNav();
        try {
            return replay(entry).then(function () { restoreScroll(entry.scroll); afterNav(); },
                                      function () { return fallbackHome(); });
        } catch (e2) { return fallbackHome(); }
    }

    /* ---------------------------------------------------------
       عملیات عمومی: back / forward / refresh
       --------------------------------------------------------- */

    function canBack() { return ready ? (idx > 0 || dirty) : true; }

    function back() {
        ensureReady();
        // صفحه‌ای ثبت‌نشده (مثل پنل مدیریت) روی صفحه است: به صفحه‌ی ثبت‌شده‌ی زیرِ آن برگرد
        if (dirty) {
            dirty = false;
            return moveTo(idx);
        }
        if (idx > 0) return moveTo(idx - 1);
        return Promise.resolve();
    }

    function forward() {
        ensureReady();
        if (idx < stack.length - 1) return moveTo(idx + 1);
        return Promise.resolve();
    }

    function refreshCurrent() {
        if (!ready || dirty) return Promise.resolve();
        var cur = stack[idx];
        if (!cur) return Promise.resolve();
        var y = window.scrollY || 0;
        try {
            return replay(cur).then(function () { restoreScroll(y); }, function () {});
        } catch (e) { return Promise.resolve(); }
    }

    /* ---------------------------------------------------------
       جایگزین navigateTo (صفحه‌های ثابت)
       --------------------------------------------------------- */

    function goStatic(viewKey) {
        var leave = window.scrollY || 0;
        commit({ k: viewKey, fn: null, args: [], sig: 'v:' + viewKey, cv: viewKey }, leave);
        state.currentView = viewKey;
        renderPassThrough();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    window.navigateTo = function (viewKey) {
        /* خدمات روی همان بخش خدمات صفحه‌ی اصلی باز می‌شود */
        if (viewKey === 'services') {
            goStatic('home');
            setTimeout(function () {
                var services = document.getElementById('homeServicesGrid');
                if (services) services.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 140);
            return;
        }

        if (!views[viewKey]) {
            toast('این صفحه در حال حاضر در دسترس نیست.');
            return;
        }

        if (isStudentProtectedView(viewKey) && !isStudentLoggedIn()) {
            promptStudentLogin();
            var error = document.getElementById('studentLoginError');
            if (error) {
                error.textContent = 'ابتدا از بخش «ورود» در هدر بالای صفحه وارد حساب دانش آموز شوید.';
                error.style.display = 'block';
            }
            return;
        }

        goStatic(viewKey);
    };

    window.navGoBack = function () { return back(); };
    window.navGoForward = function () { return forward(); };
    window.updateNavHistoryButtons = updateButtons;

    /* هر جای سایت که renderCurrentView را مستقیم صدا بزند (Realtime، تغییر تم، ...)
       صفحه‌ی پویا به صفحه‌ی اصلی تبدیل نمی‌شود و صفحه‌ی ثابتِ جدید هم ثبت می‌شود. */
    window.renderCurrentView = function () {
        if (busy > 0 || replaying > 0 || !ready) return renderPassThrough.apply(this, arguments);

        var cur = stack[idx];
        var key = state.currentView;

        if (cur && cur.fn && key === cur.cv) {
            if (dirty) return;            // مثلاً پنل مدیریت باز است؛ آن را خراب نکن
            return refreshCurrent();      // تازه‌سازی همان صفحه‌ی پویا
        }

        if (views[key] && (!cur || cur.sig !== 'v:' + key)) {
            commit({ k: key, fn: null, args: [], sig: 'v:' + key, cv: key }, window.scrollY || 0);
        }
        return renderPassThrough.apply(this, arguments);
    };

    /* ---------------------------------------------------------
       پوشاندن بازکننده‌های صفحه‌های پویا
       --------------------------------------------------------- */

    function wrapOpener(name) {
        var orig = window[name];
        if (typeof orig !== 'function' || orig.__atrakNav) return;

        var wrapped = function () {
            var args = Array.prototype.slice.call(arguments);

            // بازسازی از تاریخچه یا فراخوانی تو در توی بازکننده‌ها: ثبت جدید نداریم
            if (replaying > 0 || syncDepth > 0) return orig.apply(this, args);

            var leave = window.scrollY || 0;
            var cvBefore = state.currentView;
            var setsBefore = contentSets;
            var result;

            syncDepth++;
            busy++;
            try {
                result = orig.apply(this, args);
            } catch (err) {
                busy--;
                throw err;
            } finally {
                syncDepth--;
            }

            var thenable = !!(result && typeof result.then === 'function');
            if (thenable) { busy--; holdBusy(Promise.resolve(result)); }
            else { busy--; }

            var navigated = thenable || contentSets !== setsBefore || state.currentView !== cvBefore;
            if (navigated) {
                var clean = cleanArgs(args);
                commit({
                    k: name, fn: name, args: clean, sig: sigOf(name, clean),
                    cv: state.currentView
                }, leave);
            }
            return result;
        };
        wrapped.__atrakNav = true;
        window[name] = wrapped;
    }

    Object.keys(PAGE_OPENERS).forEach(wrapOpener);

    /* «بازگشت از فیلم‌ها» قبلاً location.reload() می‌کرد (= صفحه اصلی) */
    (function () {
        var origBack = window.openLessonVideosBack;
        window.openLessonVideosBack = function () {
            if (canBack()) return back();
            if (typeof origBack === 'function') return origBack.apply(this, arguments);
        };
    })();

    /* ---------------------------------------------------------
       تشخیص صفحه‌ی ثبت‌نشده (مثل پنل‌های مدیریت)
       هر تغییر محتوای اصلی که «کار ما» نباشد، یعنی صفحه‌ی ثبت‌نشده.
       --------------------------------------------------------- */

    (function hookContent() {
        var container = $('mainAppContent');
        if (!container) return;
        var desc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
        if (!desc || !desc.set) return;
        Object.defineProperty(container, 'innerHTML', {
            configurable: true,
            get: function () { return desc.get.call(this); },
            set: function (value) {
                contentSets++;
                dirty = busy > 0 ? false : true;
                desc.set.call(this, value);
                updateButtons();
            }
        });
    })();

    /* ---------------------------------------------------------
       دکمه‌های «← بازگشت» داخل صفحه‌ها = دقیقاً همان بک تاریخچه
       --------------------------------------------------------- */

    document.addEventListener('click', function (e) {
        if (!e.target || !e.target.closest) return;
        var btn = e.target.closest('button, a, [role="button"]');
        var container = $('mainAppContent');
        if (!btn || !container || !container.contains(btn)) return;
        if (btn.hasAttribute('data-nav-native')) return;
        if (dirty || !ready || idx <= 0) return;

        var text = (btn.textContent || '').replace(/\s+/g, ' ').trim();
        if (!/^[←➔→⬅↩\s]*بازگشت/.test(text)) return;
        if (/صفحه اصلی|خانه/.test(text)) return;

        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        back();
    }, true);

    /* ---------------------------------------------------------
       دکمه‌ی بک / فوروارد مرورگر و موبایل
       --------------------------------------------------------- */

    function stateObj(kind) { var o = {}; o[SENTINEL] = kind; return o; }

    function ensureSentinel() {
        if (!browserHistoryOk) return;
        try {
            if (!history.state || history.state[SENTINEL] !== 'top') {
                history.pushState(stateObj('top'), '');
            }
        } catch (e) { browserHistoryOk = false; }
    }

    function initBrowserHistory() {
        try {
            var st = history.state;
            if (!(st && st[SENTINEL] === 'top')) {
                history.replaceState(stateObj('base'), '');
                history.pushState(stateObj('top'), '');
            }
        } catch (e) { browserHistoryOk = false; return; }

        window.addEventListener('popstate', function (ev) {
            if (!browserHistoryOk) return;
            var kind = ev.state && ev.state[SENTINEL];
            if (kind === 'top') return; // فوروارد مرورگر روی نگهبان: نادیده

            /*
             * دکمه‌ی Back مرورگر دقیقاً از همان پشته‌ای استفاده می‌کند که
             * دکمه‌ی بازگشت سایت استفاده می‌کند. پس از هر گام، نگهبان مرورگر
             * دوباره ساخته می‌شود تا کلیک بعدی نیز یک صفحه‌ی داخلی دیگر برگردد.
             */
            if (canBack()) {
                back();
                ensureSentinel();
                return;
            }

            /*
             * وقتی به ابتدای تاریخچه‌ی داخلی رسیدیم، هرگز history.back() نزن؛
             * آن کار کاربر را از سایت خارج می‌کرد. به‌جای آن نگهبان را دوباره
             * قرار می‌دهیم تا Backهای بعدی هم سایت را ترک نکنند.
             */
            ensureSentinel();
        });
    }

    /* ---------------------------------------------------------
       بازگردانی بعد از F5 (با کل تاریخچه)
       --------------------------------------------------------- */

    async function restoreOnLoad() {
        if (restoreStarted) return;
        restoreStarted = true;
        if (ready || !savedForRestore) { ready = true; return; }

        var entry = stack[idx];

        // اگر مدیر بوده، صبر کن نشست مدیر برگردد (حداکثر ۴ ثانیه)
        var hasToken = false;
        try { hasToken = !!sessionStorage.getItem('atrak_admin_access_token'); } catch (e) {}
        if (hasToken) {
            for (var i = 0; i < 40 && !(state && state.isAdmin); i++) await sleep(100);
        }

        if (restoreCancelled || ready) return;   // کاربر خودش جای دیگری رفته

        if (!entry || (!entry.fn && entry.k === 'home')) {
            ready = true; afterNav(); return;
        }

        if (needsLogin(entry) && !allowed()) {
            stack = [homeEntry()]; idx = 0; ready = true; afterNav(); return;
        }

        ready = true;
        try {
            await replay(entry);
            restoreScroll(entry.scroll);
            afterNav();
        } catch (err) {
            try { console.warn('[nav-fix] بازگردانی بعد از F5 ناموفق بود:', err); } catch (e) {}
            await failEntry(idx, err);
        }
    }

    /* main.js پس از بارگذاری کامل سایت، startAtrakRealtime را صدا می‌زند؛
       همان‌جا بهترین زمان بازگردانی صفحه است. */
    (function () {
        var origStart = window.startAtrakRealtime;
        window.startAtrakRealtime = async function () {
            try { await restoreOnLoad(); } catch (e) { console.warn('[nav-fix]', e); }
            if (typeof origStart === 'function') return origStart.apply(this, arguments);
        };
    })();

    /* ---------------------------------------------------------
       راه‌اندازی
       --------------------------------------------------------- */

    try { localStorage.removeItem(OLD_STORE_KEY); } catch (e) {}

    var loaded = readStore();
    if (loaded && (loaded.idx > 0 || loaded.stack.length > 1)) {
        stack = loaded.stack;
        idx = loaded.idx;
        savedForRestore = loaded;
        ready = false;             // تا بازگردانی کامل شود (یا کاربر خودش حرکت کند)
    } else {
        stack = [homeEntry()];
        idx = 0;
        ready = true;
    }

    // اگر هیچ‌وقت startAtrakRealtime صدا زده نشد، بعد از چند ثانیه خودمان بازگردانی کنیم
    window.addEventListener('load', function () {
        setTimeout(function () { restoreOnLoad(); }, 6000);
    });

    initBrowserHistory();
    mirrorState();
    updateButtons();

    window.AtrakNav = {
        back: back,
        forward: forward,
        refreshCurrent: refreshCurrent,
        restoreOnLoad: restoreOnLoad,
        get stack() { return stack.map(function (e) { return e.sig; }); },
        get index() { return idx; },
        get dirty() { return dirty; }
    };

    console.log('[nav-fix] ناوبری یکپارچه فعال شد');
})();

;
/* js/chat.js — consultation form reliability update */
(function () {
  'use strict';

  var STORAGE_MSG = 'FORM_CHAT_MESSAGES_MODULAR';
  var STORAGE_DATA = 'FORM_CHAT_USER_DATA_MODULAR';
  var STORAGE_SESSION = 'form_chat_session_id';
  var SUPABASE_URL = 'https://ynbtegberxjesxvjevoi.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_IO2OKA-9uPneVIDfL3avJg_fsKbPlHG';
  var BALE_EDGE_FUNCTION_URL = SUPABASE_URL + '/functions/v1/super-handler';
  var MAX_MESSAGES = 100;
  var MAX_TEXT = 2000;

  function storageGet(key) {
    try { return window.localStorage.getItem(key); }
    catch (e) { return null; }
  }

  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); return true; }
    catch (e) { return false; }
  }

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try { return JSON.parse(raw); }
    catch (e) { return fallback; }
  }

  function faDigitsToEn(value) {
    return String(value == null ? '' : value)
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  }

  function normalizeIranMobile(value) {
    var digits = faDigitsToEn(value).replace(/\D/g, '');
    if (digits.indexOf('0098') === 0) digits = '0' + digits.slice(4);
    else if (digits.indexOf('98') === 0 && digits.length === 12) digits = '0' + digits.slice(2);
    else if (digits.length === 10 && digits.charAt(0) === '9') digits = '0' + digits;
    return /^09\d{9}$/.test(digits) ? digits : '';
  }

  function defaultUserData() {
    return {
      formVersion: 2,
      step: 1,
      name: '',
      phone: '',
      messenger: '',
      messengerId: '',
      contactPref: '',
      deliveryStatus: 'idle'
    };
  }

  function normalizeUserData(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return defaultUserData();
    var step = Number(raw.step);
    if ([1, 2, 2.5, 3, 4].indexOf(step) === -1) return defaultUserData();
    var result = defaultUserData();
    result.step = step;
    ['name', 'phone', 'messenger', 'messengerId', 'contactPref'].forEach(function (key) {
      result[key] = typeof raw[key] === 'string' ? raw[key].slice(0, 120) : '';
    });
    result.phone = normalizeIranMobile(result.phone) || result.phone;
    if (raw.formVersion === 2 && ['idle', 'sending', 'sent', 'failed', 'unknown'].indexOf(raw.deliveryStatus) !== -1) {
      result.deliveryStatus = raw.deliveryStatus;
    } else if (step === 4) {
      // Older versions showed a success message before the server result was known.
      result.deliveryStatus = 'unknown';
    }
    if (result.deliveryStatus === 'sending') result.deliveryStatus = 'failed';
    result.formVersion = 2;
    return result;
  }

  var messages = safeParse(storageGet(STORAGE_MSG), []);
  if (!Array.isArray(messages)) messages = [];
  messages = messages.slice(-MAX_MESSAGES).map(function (item) {
    return {
      sender: item && item.sender === 'شما' ? 'شما' : 'سیستم',
      text: String(item && item.text != null ? item.text : '').slice(0, MAX_TEXT)
    };
  });

  var userData = normalizeUserData(safeParse(storageGet(STORAGE_DATA), null));
  var logsEl = null;
  var controlsEl = null;
  var currentError = '';
  var sendingPromise = null;

  function randomSessionId() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return 'form_' + window.crypto.randomUUID();
      }
    } catch (e) {}
    return 'form_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 12);
  }

  var formSessionId = storageGet(STORAGE_SESSION);
  if (!formSessionId || !/^form_[a-zA-Z0-9_-]{4,80}$/.test(formSessionId)) {
    formSessionId = randomSessionId();
    storageSet(STORAGE_SESSION, formSessionId);
  }

  function saveMessages() {
    storageSet(STORAGE_MSG, JSON.stringify(messages.slice(-MAX_MESSAGES)));
  }

  function saveData() {
    userData.formVersion = 2;
    storageSet(STORAGE_DATA, JSON.stringify(userData));
  }

  function renderMessages() {
    if (!logsEl) return;
    logsEl.textContent = '';
    messages.forEach(function (message) {
      var row = document.createElement('div');
      row.className = 'form-msg ' + (message.sender === 'شما' ? 'form-msg-user' : 'form-msg-system');
      var sender = document.createElement('strong');
      sender.textContent = message.sender + ': ';
      var text = document.createElement('span');
      // User input is rendered as text, never interpreted as HTML.
      text.textContent = message.text;
      row.appendChild(sender);
      row.appendChild(text);
      logsEl.appendChild(row);
    });
    logsEl.scrollTop = logsEl.scrollHeight;
  }

  function sendMsg(sender, text) {
    messages.push({
      sender: sender === 'شما' ? 'شما' : 'سیستم',
      text: String(text == null ? '' : text).slice(0, MAX_TEXT)
    });
    if (messages.length > MAX_MESSAGES) messages = messages.slice(-MAX_MESSAGES);
    saveMessages();
    renderMessages();
  }

  function setControlError(message) {
    currentError = String(message || '');
    if (controlsEl) {
      var errorEl = controlsEl.querySelector('#fc-error');
      if (errorEl) errorEl.textContent = currentError;
    }
  }

  function makeButton(id, label) {
    var button = document.createElement('button');
    button.type = 'button';
    button.id = id;
    button.textContent = label;
    return button;
  }

  function renderControls() {
    if (!controlsEl) return;
    controlsEl.textContent = '';

    if (userData.step === 1) {
      controlsEl.innerHTML =
        '<input type="text" id="fc-name" maxlength="80" autocomplete="name" placeholder="نام و نام خانوادگی">' +
        '<input type="tel" id="fc-phone" inputmode="tel" maxlength="18" autocomplete="tel" placeholder="شماره تماس" dir="ltr">' +
        '<button id="fc-btn1" type="button">تأیید و ادامه</button>' +
        '<small id="fc-error" role="alert" aria-live="polite"></small>';
      var firstButton = controlsEl.querySelector('#fc-btn1');
      firstButton.onclick = function () {
        var nameInput = controlsEl.querySelector('#fc-name');
        var phoneInput = controlsEl.querySelector('#fc-phone');
        var name = nameInput ? nameInput.value.trim().replace(/\s+/g, ' ') : '';
        var phone = normalizeIranMobile(phoneInput ? phoneInput.value : '');
        if (name.length < 2) return setControlError('لطفاً نام و نام خانوادگی را وارد کنید.');
        if (!phone) return setControlError('شماره همراه معتبر وارد کنید؛ مانند ۰۹۱۲۱۲۳۴۵۶۷.');
        userData.name = name;
        userData.phone = phone;
        userData.step = 2;
        userData.deliveryStatus = 'idle';
        saveData();
        currentError = '';
        sendMsg('شما', name + ' - ' + phone);
        sendMsg('سیستم', 'پیام‌رسان مورد نظر خود را انتخاب کنید:');
        renderControls();
      };
    } else if (userData.step === 2) {
      controlsEl.innerHTML =
        '<button class="fc-mbtn" type="button" data-m="بله">بله</button>' +
        '<button class="fc-mbtn" type="button" data-m="تلگرام">تلگرام</button>' +
        '<button class="fc-mbtn" type="button" data-m="شاد">شاد</button>' +
        '<small id="fc-error" role="alert" aria-live="polite"></small>';
      Array.prototype.forEach.call(controlsEl.querySelectorAll('.fc-mbtn'), function (button) {
        button.onclick = function () {
          userData.messenger = this.getAttribute('data-m') || '';
          userData.step = 2.5;
          saveData();
          currentError = '';
          sendMsg('شما', userData.messenger);
          sendMsg('سیستم', 'آیدی خود در ' + userData.messenger + ' را وارد کنید:');
          renderControls();
        };
      });
    } else if (userData.step === 2.5) {
      controlsEl.innerHTML =
        '<input type="text" id="fc-id" maxlength="80" placeholder="آیدی پیام‌رسان">' +
        '<button id="fc-btn2" type="button">ثبت آیدی</button>' +
        '<small id="fc-error" role="alert" aria-live="polite"></small>';
      controlsEl.querySelector('#fc-btn2').onclick = function () {
        var idInput = controlsEl.querySelector('#fc-id');
        var idValue = idInput ? idInput.value.trim() : '';
        if (idValue.length < 2) return setControlError('لطفاً آیدی پیام‌رسان را کامل وارد کنید.');
        userData.messengerId = idValue;
        userData.step = 3;
        saveData();
        currentError = '';
        sendMsg('شما', idValue);
        sendMsg('سیستم', 'ترجیح می‌دهید چگونه با شما در ارتباط باشیم؟');
        renderControls();
      };
    } else if (userData.step === 3) {
      controlsEl.innerHTML =
        '<button class="fc-pbtn" type="button" data-k="call" data-t="تماس تلفنی">تماس تلفنی</button>' +
        '<button class="fc-pbtn" type="button" data-k="messenger" data-t="پیام‌رسان انتخابی">پیام‌رسان انتخابی</button>' +
        '<button class="fc-pbtn" type="button" data-k="sms" data-t="پیامک">پیامک</button>';
      Array.prototype.forEach.call(controlsEl.querySelectorAll('.fc-pbtn'), function (button) {
        button.onclick = function () {
          var key = this.getAttribute('data-k');
          var label = this.getAttribute('data-t');
          userData.contactPref = key;
          userData.step = 4;
          userData.deliveryStatus = 'idle';
          saveData();
          sendMsg('شما', label);
          renderControls();
          sendFormDataToBale();
        };
      });
    } else if (userData.step === 4) {
      var status = userData.deliveryStatus;
      var statusText = status === 'sending' ? 'در حال ارسال درخواست به سامانه مدرسه…' :
        status === 'sent' ? 'درخواست شما با موفقیت به سامانه مدرسه ارسال شد.' :
        status === 'failed' ? 'ارسال درخواست تأیید نشد. اطلاعات شما در همین مرورگر حفظ شده است.' :
        'وضعیت ارسال درخواست قبلی مشخص نیست. برای ثبت درخواست تازه، دکمه زیر را بزنید.';
      var statusBox = document.createElement('div');
      statusBox.style.textAlign = 'center';
      statusBox.style.padding = '8px';
      statusBox.style.fontSize = '12px';
      statusBox.style.lineHeight = '1.9';
      statusBox.textContent = statusText;
      controlsEl.appendChild(statusBox);

      if (status === 'failed') {
        var retryButton = makeButton('fc-retry', 'تلاش دوباره برای ارسال');
        retryButton.onclick = function () { sendFormDataToBale(); };
        controlsEl.appendChild(retryButton);
      }
      if (status !== 'sending') {
        var newButton = makeButton('fc-new-request', 'ثبت درخواست جدید');
        newButton.onclick = startNewRequest;
        controlsEl.appendChild(newButton);
      }
    }
  }

  function contactPreferenceLabel() {
    if (userData.contactPref === 'call') return 'تماس تلفنی';
    if (userData.contactPref === 'messenger') return 'پیام در ' + userData.messenger;
    if (userData.contactPref === 'sms') return 'پیامک';
    return userData.contactPref || 'نامشخص';
  }

  async function sendFormDataToBale() {
    if (sendingPromise) return sendingPromise;
    if (userData.deliveryStatus === 'sent') return true;
    if (userData.step !== 4) return false;

    userData.deliveryStatus = 'sending';
    saveData();
    renderControls();

    var payload =
      '📋 درخواست مشاوره جدید از سایت\n' +
      'نام: ' + userData.name + '\n' +
      'شماره تماس: ' + userData.phone + '\n' +
      'پیام‌رسان: ' + (userData.messenger || 'انتخاب نشده') + '\n' +
      'آیدی پیام‌رسان: ' + (userData.messengerId || 'ثبت نشده') + '\n' +
      'نحوه ارتباط ترجیحی: ' + contactPreferenceLabel();

    sendingPromise = (async function () {
      var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timeoutId = controller ? setTimeout(function () { controller.abort(); }, 20000) : null;
      try {
        if (typeof fetch !== 'function') throw new Error('اتصال به سرویس ارسال در این مرورگر در دسترس نیست.');
        var response = await fetch(BALE_EDGE_FUNCTION_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': 'Bearer ' + SUPABASE_ANON_KEY
          },
          body: JSON.stringify({ session_id: formSessionId, message: payload }),
          signal: controller ? controller.signal : undefined
        });
        var responseBody = '';
        try { responseBody = await response.text(); } catch (e) {}
        var result = null;
        if (responseBody) {
          try { result = JSON.parse(responseBody); } catch (e) { result = null; }
        }
        if (!response.ok || (result && result.ok === false)) {
          throw new Error(result && (result.message || result.error) ? String(result.message || result.error) : 'سرور درخواست را نپذیرفت.');
        }

        userData.deliveryStatus = 'sent';
        saveData();
        sendMsg('سیستم', userData.name + ' عزیز، درخواست شما با موفقیت به سامانه مدرسه ارسال شد.');
        renderControls();
        return true;
      } catch (error) {
        userData.deliveryStatus = 'failed';
        saveData();
        sendMsg('سیستم', 'ارسال درخواست به سامانه تأیید نشد. اطلاعات شما در این مرورگر باقی مانده است؛ می‌توانید دوباره تلاش کنید.');
        renderControls();
        return false;
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
        sendingPromise = null;
      }
    })();
    return sendingPromise;
  }

  function startNewRequest() {
    messages = [];
    userData = defaultUserData();
    currentError = '';
    formSessionId = randomSessionId();
    storageSet(STORAGE_SESSION, formSessionId);
    saveMessages();
    saveData();
    sendMsg('سیستم', 'درخواست تازه مشاوره؛ لطفاً نام، نام خانوادگی و شماره تماس خود را وارد کنید:');
    renderControls();
  }

  function initFormChat(logsContainerId, controlsContainerId) {
    logsEl = document.getElementById(logsContainerId || 'form-chat-logs');
    controlsEl = document.getElementById(controlsContainerId || 'form-chat-controls');
    if (!logsEl || !controlsEl) return;
    saveData();
    renderMessages();
    if (messages.length === 0) {
      sendMsg('سیستم', 'لطفاً نام، نام خانوادگی و شماره تماس خود را وارد کنید:');
    }
    renderControls();
  }

  window.initFormChat = initFormChat;
  window.startNewAtrakConsultationRequest = startNewRequest;
  // Test hooks are exposed only in an explicitly enabled local test harness.
  if (window.__ATRAK_TEST__ === true) {
    window.__ATRAK_FORM_TEST__ = {
      normalizeIranMobile: normalizeIranMobile,
      normalizeUserData: normalizeUserData,
      getState: function () { return { userData: JSON.parse(JSON.stringify(userData)), messages: messages.slice() }; },
      send: sendFormDataToBale,
      startNew: startNewRequest,
      renderMessages: renderMessages
    };
  }

  function startFormChat() { initFormChat(); }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startFormChat, { once: true });
  } else {
    startFormChat();
  }
})();

;
/* js/header-theme-repair.js */
/* Atrak header/theme/menu reliability patch */
(function(){
  'use strict';
  function dark(){ return document.body.getAttribute('data-theme') === 'dark'; }
  function applyHeaderTheme(){
    var isDark=dark();
    var bar=document.getElementById('pageNavigationBar');
    if(bar){
      bar.style.background=isDark?'rgba(24, 20, 43, .78)':'rgba(255,255,255,.52)';
      bar.style.color=isDark?'#f8eaf7':'#3e1745';
      bar.querySelectorAll('button,a').forEach(function(el){
        el.style.color=isDark?'#f8eaf7':'#3e1745';
      });
    }
    document.querySelectorAll('.theme-toggle-btn,.admin-quick-btn,.student-login-btn,.nav-social-link,#compactThemeToggleBtn,#compactThemeToggle').forEach(function(el){
      el.style.color=isDark?'#fff0fa':'#98265f';
      el.style.background=isDark?'rgba(255,255,255,.09)':'rgba(255,255,255,.82)';
      el.style.borderColor=isDark?'rgba(255,220,245,.2)':'rgba(219,39,119,.16)';
    });
    var second=document.getElementById('atrakSecondNavbar');
    if(second){
      second.style.background=isDark?'rgba(35,25,48,.94)':'rgba(255,246,251,.94)';
      second.querySelectorAll('button').forEach(function(el){el.style.color=isDark?'#fff0fa':'#75204f';});
    }
  }
  function refreshTheme(){
    applyHeaderTheme();
    [0,80,250].forEach(function(ms){setTimeout(applyHeaderTheme,ms);});
  }
  document.addEventListener('DOMContentLoaded',function(){
    refreshTheme();
    var themeBtn=document.getElementById('themeToggleBtn');
    if(themeBtn) themeBtn.addEventListener('click',function(){setTimeout(refreshTheme,0);});
    document.addEventListener('click',function(e){
      var t=e.target.closest('#compactThemeToggleBtn,#compactThemeToggle,[data-action="toggle-theme"]');
      if(t && typeof window.toggleTheme==='function') setTimeout(refreshTheme,0);
    });
    /* Robust click behavior for the nested grade menus */
    document.querySelectorAll('.atrak-maghta-title').forEach(function(btn){
      btn.setAttribute('aria-haspopup','true');
      btn.setAttribute('aria-expanded','false');
      btn.addEventListener('click',function(e){
        e.preventDefault(); e.stopPropagation();
        var item=btn.closest('.atrak-maghta-item');
        if(!item) return;
        var was=item.classList.contains('submenu-open');
        item.parentElement.querySelectorAll('.atrak-maghta-item').forEach(function(other){
          other.classList.remove('submenu-open');
          var b=other.querySelector('.atrak-maghta-title'); if(b)b.setAttribute('aria-expanded','false');
        });
        if(!was){item.classList.add('submenu-open');btn.setAttribute('aria-expanded','true');}
      });
    });
    document.addEventListener('click',function(e){
      if(!e.target.closest('.atrak-second-dropdown')){
        document.querySelectorAll('.atrak-second-dropdown.open').forEach(function(d){d.classList.remove('open');});
        document.querySelectorAll('.atrak-maghta-item.submenu-open').forEach(function(d){d.classList.remove('submenu-open');});
      }
    });
    /* Atrak v72: keep all three header rows in normal document flow.
       The browser therefore scrolls them out naturally in visual order:
       brand header, main navigation, then page navigation. */
    var topNav=document.querySelector('.top-navbar');
    var secondNav=document.getElementById('atrakSecondNavbar');
    if(topNav) topNav.classList.remove('atrak-header-away');
    if(secondNav) secondNav.classList.remove('atrak-header-away', 'second-nav-scrolled');
  });
  document.addEventListener('click',function(e){
    if(e.target.closest('#themeToggleBtn,.theme-toggle-btn')){
      setTimeout(refreshTheme,0);
    }
  });
  var observer=new MutationObserver(function(){refreshTheme();});
  function watch(){if(document.body)observer.observe(document.body,{attributes:true,attributeFilter:['data-theme']});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
})();
;
/* js/responsive-header-final.js */
/* Atrak v6: final click state and zoom-aware dropdown positioning. */
(function () {
  'use strict';

  var nav = document.getElementById('atrakSecondNavbar');
  if (!nav) return;

  function closeGradeAccordions(dropdown) {
    (dropdown || nav).querySelectorAll('.atrak-maghta-item.submenu-open').forEach(function (item) {
      item.classList.remove('submenu-open');
      var b = item.querySelector('.atrak-maghta-title');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }

  function clearMenuPosition(menu) {
    if (!menu) return;
    ['position', 'top', 'left', 'right', 'width', 'max-width', 'max-height', 'overflow-y'].forEach(function (property) {
      menu.style.removeProperty(property);
    });
  }

  function menuFor(dropdown) {
    return dropdown && dropdown.querySelector(':scope > .atrak-maghta-menu, :scope > .atrak-services-menu, :scope > .atrak-remote-menu');
  }

  function placeOpenMenu(dropdown) {
    var menu = menuFor(dropdown);
    if (!menu || !dropdown.classList.contains('open')) return;

    /* Compact panel positioned directly under the clicked category. The
       panel is deliberately narrower than the old full-width sheet. */
    var trigger = dropdown.querySelector(':scope > .atrak-second-dropdown-button');
    if (!trigger) return;
    /* v60: on desktop the panel is anchored by CSS directly under its trigger
       (absolute, right-aligned, 320px). Inline fixed placement is mobile-only. */
    if ((window.innerWidth || 0) > 700) { clearMenuPosition(menu); return; }
    var triggerRect = trigger.getBoundingClientRect();
    var viewportWidth = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
    var viewportHeight = Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);
    var panelWidth = Math.min(390, Math.max(260, viewportWidth - 28));
    var left = triggerRect.left + (triggerRect.width / 2) - (panelWidth / 2);
    left = Math.max(14, Math.min(left, viewportWidth - panelWidth - 14));
    var navRect = nav.getBoundingClientRect();
    var top = Math.max(8, Math.round(Math.max(triggerRect.bottom, navRect.bottom) + 3));
    var maxHeight = Math.max(140, viewportHeight - top - 16);

    menu.style.setProperty('position', 'fixed', 'important');
    menu.style.setProperty('top', top + 'px', 'important');
    menu.style.setProperty('left', Math.round(left) + 'px', 'important');
    menu.style.setProperty('right', 'auto', 'important');
    menu.style.setProperty('width', Math.round(panelWidth) + 'px', 'important');
    menu.style.setProperty('max-width', 'calc(100vw - 28px)', 'important');
    menu.style.setProperty('max-height', Math.round(maxHeight) + 'px', 'important');
    menu.style.setProperty('overflow-y', 'auto', 'important');
    /* v60: a backdrop-filter ancestor turns position:fixed into a local
       coordinate space; measure the real position and correct the offset. */
    menu.style.setProperty('transform', 'none', 'important');
    var placed = menu.getBoundingClientRect();
    menu.style.removeProperty('transform');
    if (Math.abs(placed.top - top) > 1) menu.style.setProperty('top', Math.round(top - (placed.top - top)) + 'px', 'important');
    if (Math.abs(placed.left - left) > 1) menu.style.setProperty('left', Math.round(left - (placed.left - left)) + 'px', 'important');
  }

  window.addEventListener('resize', function () {
    nav.querySelectorAll('.atrak-second-dropdown.open').forEach(function (dropdown) {
      window.requestAnimationFrame(function () { placeOpenMenu(dropdown); });
    });
  }, { passive: true });

  window.addEventListener('scroll', function () {
    nav.querySelectorAll('.atrak-second-dropdown.open').forEach(function (dropdown) {
      dropdown.classList.remove('open');
      var btn = dropdown.querySelector(':scope > .atrak-second-dropdown-button');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      closeGradeAccordions(dropdown);
      clearMenuPosition(menuFor(dropdown));
    });
  }, { passive: true });

  window.toggleAtrakDropdown = function (id) {
    var target = document.getElementById(id);
    if (!target) return;
    var wasOpen = target.classList.contains('open');

    nav.querySelectorAll('.atrak-second-dropdown').forEach(function (dropdown) {
      dropdown.classList.remove('open');
      var btn = dropdown.querySelector(':scope > .atrak-second-dropdown-button');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      closeGradeAccordions(dropdown);
      clearMenuPosition(menuFor(dropdown));
    });

    if (wasOpen) return;
    target.classList.add('open');
    var trigger = target.querySelector(':scope > .atrak-second-dropdown-button');
    if (trigger) {
      trigger.setAttribute('aria-expanded', 'true');
      trigger.setAttribute('aria-haspopup', 'true');
    }
    requestAnimationFrame(function () { placeOpenMenu(target); });
  };

  /* Capture the grade click before legacy hover/focus listeners can reveal all submenus. */
  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('#atrakSecondNavbar .atrak-maghta-title');
    if (!button) return;
    if (/کاردانش/.test(button.textContent || '')) return; // This row is a direct navigation action.
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    var item = button.closest('.atrak-maghta-item');
    if (!item) return;
    var menu = item.closest('.atrak-maghta-menu');
    if (!menu) return;
    var wasOpen = item.classList.contains('submenu-open');
    menu.querySelectorAll('.atrak-maghta-item').forEach(function (other) {
      other.classList.remove('submenu-open');
      var otherButton = other.querySelector(':scope > .atrak-maghta-title');
      if (otherButton) otherButton.setAttribute('aria-expanded', 'false');
    });
    if (!wasOpen) {
      item.classList.add('submenu-open');
      button.setAttribute('aria-expanded', 'true');
    }
  }, true);

  document.addEventListener('click', function (event) {
    if (event.target.closest && event.target.closest('#atrakSecondNavbar .atrak-second-dropdown')) return;
    nav.querySelectorAll('.atrak-second-dropdown.open').forEach(function (dropdown) {
      dropdown.classList.remove('open');
      var btn = dropdown.querySelector(':scope > .atrak-second-dropdown-button');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      closeGradeAccordions(dropdown);
      clearMenuPosition(menuFor(dropdown));
    });
  });

  /* After a grade/resource choice, close the floating card so it cannot cover the next view. */
  document.addEventListener('click', function (event) {
    var choice = event.target.closest && event.target.closest('#atrakSecondNavbar .atrak-maghta-submenu > button, #atrakSecondNavbar .atrak-services-menu > button, #atrakSecondNavbar .atrak-remote-menu > button');
    if (!choice) return;
    window.setTimeout(function () {
      nav.querySelectorAll('.atrak-second-dropdown.open').forEach(function (dropdown) {
        dropdown.classList.remove('open');
        var btn = dropdown.querySelector(':scope > .atrak-second-dropdown-button');
        if (btn) btn.setAttribute('aria-expanded', 'false');
        closeGradeAccordions(dropdown);
        clearMenuPosition(menuFor(dropdown));
      });
    }, 0);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    nav.querySelectorAll('.atrak-second-dropdown.open').forEach(function (dropdown) {
      dropdown.classList.remove('open');
      var btn = dropdown.querySelector(':scope > .atrak-second-dropdown-button');
      if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
      closeGradeAccordions(dropdown);
      clearMenuPosition(menuFor(dropdown));
    });
  });

  window.addEventListener('resize', function () {
    nav.querySelectorAll('.atrak-second-dropdown.open').forEach(placeOpenMenu);
  }, { passive: true });
  window.addEventListener('scroll', function () {
    nav.querySelectorAll('.atrak-second-dropdown.open').forEach(placeOpenMenu);
  }, { passive: true });
})();

;
/* js/smooth-wheel-lenis-inspired-v45.js */
/* ATRAK v45 — Lenis-inspired wheel glide with a soft edge finish.
   Local implementation; keeps native nested scrollers, keyboard navigation and reduced-motion support. */
(function () {
  'use strict';

  if (window.__atrakSmoothWheelV45Installed) return;
  window.__atrakSmoothWheelV45Installed = true;

  var root = document.documentElement;
  var reduceMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  var rafId = 0;
  var targetY = window.scrollY || 0;
  // Logical position retains fractions between frames even where Chromium paints whole pixels.
  var animatedY = targetY;
  var lastFrameTime = 0;
  var active = false;

  var WHEEL_GAIN = 1.08;
  var MAX_INPUT_STEP = 180;
  // A longer time constant gives the final part of the movement a gentler brake.
  var EASE_TIME_MS = 168;
  // Stop with less than half a pixel of residual distance; never snap to the target at the end.
  var STOP_DISTANCE_PX = 0.38;

  function canAnimate() {
    return !(reduceMotion && reduceMotion.matches);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function currentScrollY() {
    return window.scrollY || root.scrollTop || 0;
  }

  function maxScrollY() {
    var scroller = document.scrollingElement || root;
    return Math.max(0, scroller.scrollHeight - window.innerHeight);
  }

  function cancelGlide() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
    active = false;
    lastFrameTime = 0;
    // Resync internal fractional position only when an actual interaction interrupts the glide.
    animatedY = currentScrollY();
    targetY = animatedY;
    root.classList.remove('atrak-smooth-wheel-active');
  }

  function asElement(target) {
    if (!target) return null;
    if (target.nodeType === 1) return target;
    return target.parentElement || null;
  }

  function hasNativeScrollArea(target, deltaY) {
    var node = asElement(target);
    while (node && node !== document.body && node !== root) {
      if (node.matches && node.matches(
        'textarea, select, input, [contenteditable="true"], #studentLoginModal, ' +
        '#consultationModal, .form-chat-wrapper, .chat-modal-window, [role="dialog"]'
      )) {
        return true;
      }

      var style = window.getComputedStyle(node);
      var overflowY = style.overflowY;
      var scrollable = (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
        node.scrollHeight > node.clientHeight + 3;

      if (scrollable) {
        var canScrollDown = node.scrollTop + node.clientHeight < node.scrollHeight - 2;
        var canScrollUp = node.scrollTop > 2;
        if ((deltaY > 0 && canScrollDown) || (deltaY < 0 && canScrollUp) ||
            style.overscrollBehaviorY === 'contain' || style.overscrollBehaviorY === 'none') {
          return true;
        }
      }
      node = node.parentElement;
    }
    return false;
  }

  function normalizeDelta(event) {
    if (event.deltaMode === 1) return event.deltaY * 18;
    if (event.deltaMode === 2) return event.deltaY * Math.max(1, window.innerHeight * 0.9);
    return event.deltaY;
  }

  function animate(now) {
    rafId = 0;
    if (!active || !canAnimate()) {
      cancelGlide();
      return;
    }

    var maxY = maxScrollY();
    targetY = clamp(targetY, 0, maxY);
    animatedY = clamp(animatedY, 0, maxY);

    var elapsed = lastFrameTime ? Math.min(40, Math.max(1, now - lastFrameTime)) : 16.67;
    lastFrameTime = now;
    var distance = targetY - animatedY;

    // Finish without an exact-target scrollTo: that was the small, perceptible snap at the end.
    if (Math.abs(distance) <= STOP_DISTANCE_PX) {
      cancelGlide();
      return;
    }

    var blend = 1 - Math.exp(-elapsed / EASE_TIME_MS);
    var nextY = clamp(animatedY + distance * blend, 0, maxY);
    animatedY = nextY;
    window.scrollTo(0, nextY);

    // Do not terminate just because the browser paints the same whole pixel this frame.
    // animatedY keeps the fractional progress so the next frame can continue smoothly.
    rafId = window.requestAnimationFrame(animate);
  }

  function onWheel(event) {
    if (!canAnimate() || !event.cancelable) {
      if (active) cancelGlide();
      return;
    }

    if (event.ctrlKey || event.metaKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
      if (active) cancelGlide();
      return;
    }

    var deltaY = normalizeDelta(event);
    if (!isFinite(deltaY) || Math.abs(deltaY) < 0.1) return;

    if (hasNativeScrollArea(event.target, deltaY)) {
      if (active) cancelGlide();
      return;
    }

    var currentY = currentScrollY();
    var maxY = maxScrollY();
    if (maxY < 2) return;

    if (!active) {
      animatedY = currentY;
      targetY = currentY;
    }

    var inputStep = clamp(deltaY, -MAX_INPUT_STEP, MAX_INPUT_STEP);
    var newTarget = clamp(targetY + inputStep * WHEEL_GAIN, 0, maxY);

    // At a page edge, never cancel a glide that is already approaching the edge.
    // Ignore excess input but let the existing animation brake naturally to its target.
    if (Math.abs(newTarget - targetY) < 0.1) {
      if (active) event.preventDefault();
      return;
    }

    event.preventDefault();
    targetY = newTarget;
    active = true;
    root.classList.add('atrak-smooth-wheel-active');
    if (!rafId) rafId = window.requestAnimationFrame(animate);
  }

  window.addEventListener('wheel', onWheel, { passive: false, capture: true });

  document.addEventListener('pointerdown', function () {
    if (active) cancelGlide();
  }, true);
  document.addEventListener('keydown', function (event) {
    if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(event.key) && active) {
      cancelGlide();
    }
  }, true);
  window.addEventListener('resize', function () {
    if (active) {
      targetY = clamp(targetY, 0, maxScrollY());
      animatedY = clamp(animatedY, 0, maxScrollY());
    }
  }, { passive: true });
})();

;
/* js/zz-enhancements-v46.js */
/* Atrak enhancements v46: image resilience + lazy loading (no dependencies) */
(function(){
  'use strict';
  var PLACEHOLDER='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbcfe8"/><stop offset="1" stop-color="#e9d5ff"/></linearGradient></defs><rect width="400" height="260" fill="url(#g)"/><g fill="none" stroke="#a855f7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"><path d="M120 170l50-55 40 40 25-28 45 43z"/><circle cx="165" cy="92" r="14"/></g></svg>');
  function prep(img){
    if(!img || img.__atrakPrep) return; img.__atrakPrep=1; if(img.hasAttribute('onerror')) img.removeAttribute('onerror');
    if(!img.hasAttribute('decoding')) img.decoding='async';
    if(!img.hasAttribute('loading') && !img.hasAttribute('fetchpriority') && !img.closest('header,.top-navbar')) img.loading='lazy';
  }
  function scan(root){ (root.querySelectorAll?root.querySelectorAll('img'):[]).forEach(prep); }
  document.addEventListener('error',function(e){
    var t=e.target;
    if(t && t.tagName==='IMG' && !t.__atrakFailed){
      t.__atrakFailed=1; t.classList.add('atrak-img-fallback'); t.src=PLACEHOLDER;
    }
  },true);
  function start(){
    scan(document);
    new MutationObserver(function(ms){ ms.forEach(function(m){ m.addedNodes.forEach(function(n){ if(n.nodeType===1){ if(n.tagName==='IMG') prep(n); else scan(n);} }); }); })
      .observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();


/* ATRAK v53 — refined site motion, sequential headers and consistent honors design. */
(function () {
  'use strict';
  function initAtrakMotion() {
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    var main = document.getElementById('mainAppContent');
    if (!main) return;

    var selector = [
      '#mainAppContent > section',
      '#mainAppContent .service-card',
      '#mainAppContent .four-feature-card',
      '#mainAppContent .atrak-news-card',
      '#mainAppContent .atrak-honor-card',
      '#mainAppContent .laser-box-wrapper',
      '#mainAppContent .atrak-banner-wrapper',
      '#mainAppContent .atrak-home-intro',
      '#mainAppContent .glass-card'
    ].join(',');

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('atrak-in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { root: null, rootMargin: '0px 0px -7% 0px', threshold: 0.08 });

    function bindReveal(root) {
      var nodes = [];
      if (root && root.nodeType === 1 && root.matches && root.matches(selector)) nodes.push(root);
      if (root && root.querySelectorAll) nodes = nodes.concat(Array.prototype.slice.call(root.querySelectorAll(selector)));
      nodes.forEach(function (el) {
        if (el.dataset.atrakMotionBound === '1') return;
        el.dataset.atrakMotionBound = '1';
        el.classList.add('atrak-motion-item');
        observer.observe(el);
      });
    }

    bindReveal(main);
    document.body.classList.add('atrak-motion-enabled');

    var mutationObserver = new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) bindReveal(node);
        });
      });
    });
    mutationObserver.observe(main, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAtrakMotion, { once: true });
  } else {
    initAtrakMotion();
  }
})();


/* =========================================================
   Atrak SEO v55
   - Per-view titles/descriptions/canonicals and structured data
   - Crawlable query URLs for the client-rendered pages
   - Exactly one H1 in the active main content view
   - Protected learning portal routes are excluded from indexing
   ========================================================= */
(function () {
  'use strict';

  var SITE_NAME = 'مدرسه آموزش از راه دور اترک';
  var BASE_DESCRIPTION = 'مدرسه آموزش از راه دور اترک در بجنورد، خراسان شمالی؛ معرفی مقاطع هفتم تا دوازدهم، آموزش مجازی و سامانه LMS، منابع درسی، مشاوره و راهنمای ثبت‌نام.';
  var SEO_DATA = {
    store: { title:'فروشگاه اشتراک‌های اترک | عضویت آموزشی', heading:'اشتراک‌های اترک', description:'آشنایی با رده‌های عضویت فروشگاه آموزشی اترک، نام عنصرها، نمادهای شیمیایی و انواع دسترسی به منابع آموزشی.', keywords:['فروشگاه آموزشی اترک','اشتراک آموزشی اترک','خدمات آموزشی','منابع آموزشی','مدرسه اترک'], noindex:true },
    home: { title:'مدرسه آموزش از راه دور اترک | مدرسه آنلاین بجنورد', heading:'مدرسه آموزش از راه دور اترک', description:BASE_DESCRIPTION, keywords:['مدرسه آموزش از راه دور اترک','مدرسه اترک بجنورد','مدرسه آموزش از راه دور در بجنورد','مدرسه آنلاین بجنورد','آموزش مجازی بجنورد','ادامه تحصیل','متوسطه اول','متوسطه دوم','پایه هفتم تا دوازدهم','کاردانش','سامانه LMS','مشاوره تحصیلی'] },
    school: { title:'درباره مدرسه اترک | آموزش از راه دور در بجنورد', heading:'درباره مدرسه آموزش از راه دور اترک', description:'با مدرسه آموزش از راه دور اترک در بجنورد، شیوه فعالیت آموزشی، مقاطع تحصیلی، خدمات پشتیبانی و امکانات یادگیری مجازی آشنا شوید.', keywords:['معرفی مدرسه اترک','آموزش از راه دور بجنورد','مدرسه خراسان شمالی','خدمات آموزشی','سامانه یادگیری'] },
    'online-school': { title:'مدرسه آنلاین اترک | آموزش و یادگیری مجازی', heading:'مدرسه آنلاین اترک', description:'با مفهوم مدرسه آنلاین، شیوه یادگیری مجازی، امکانات آموزش از راه دور و مسیر ادامه تحصیل در مدرسه اترک آشنا شوید.', keywords:['مدرسه آنلاین','یادگیری مجازی','تحصیل آنلاین','آموزش الکترونیکی','آموزش از راه دور'] },
    faq: { title:'سؤالات متداول | مدرسه آموزش از راه دور اترک', heading:'سؤالات متداول مدرسه اترک', description:'پاسخ پرسش‌های رایج درباره مدرسه آنلاین اترک، آموزش از راه دور، مقاطع تحصیلی، منابع آموزشی و شیوه دریافت راهنمایی.', keywords:['سؤالات متداول مدرسه آنلاین','آموزش از راه دور','راهنمای ثبت‌نام','مدرسه اترک'] },
    'news-archive': { title:'اخبار و اطلاعیه‌های مدرسه اترک', heading:'اخبار و اطلاعیه‌های مدرسه اترک', description:'آخرین خبرها، اطلاعیه‌ها و مطالب منتشرشده درباره فعالیت‌ها و برنامه‌های مدرسه آموزش از راه دور اترک را دنبال کنید.', keywords:['اخبار مدرسه اترک','اطلاعیه مدرسه','خبرهای آموزشی','برنامه‌های مدرسه'] },
    'news-detail': { title:'اخبار مدرسه اترک', heading:'خبر مدرسه اترک', description:'جزئیات خبرها و اطلاعیه‌های مدرسه آموزش از راه دور اترک.', keywords:['خبر مدرسه اترک','اطلاعیه آموزشی','اخبار آموزش از راه دور'] },
    honors: { title:'افتخارآفرینان مدرسه اترک | موفقیت‌های تحصیلی', heading:'افتخارآفرینان مدرسه آموزش از راه دور اترک', description:'آشنایی با افتخارآفرینان مدرسه اترک و موفقیت‌های تحصیلی دانش‌آموزان و فارغ‌التحصیلان این مجموعه.', keywords:['افتخارآفرینان مدرسه اترک','موفقیت تحصیلی','دانش‌آموزان موفق','فارغ‌التحصیلان'] },
    'distance-history': { title:'تاریخچه آموزش از راه دور | مدرسه اترک', heading:'تاریخچه آموزش از راه دور', description:'مروری آموزشی بر شکل‌گیری و تحول آموزش از راه دور، از آموزش مکاتبه‌ای تا روش‌های یادگیری آنلاین و مجازی.', keywords:['تاریخچه آموزش از راه دور','آموزش مکاتبه‌ای','یادگیری آنلاین','آموزش مجازی'] },
    services: { title:'خدمات آموزشی اترک | پشتیبانی و مشاوره تحصیلی', heading:'خدمات آموزشی مدرسه اترک', description:'با خدمات آموزشی مدرسه اترک شامل آموزش مجازی، پشتیبانی تحصیلی، نظارت آموزشی، منابع درسی و راهنمایی دانش‌آموزان آشنا شوید.', keywords:['خدمات آموزشی','پشتیبانی تحصیلی','مشاوره آموزشی','منابع درسی','مدرسه اترک'] },
    'virtual-edu': { title:'آموزش مجازی | مدرسه آموزش از راه دور اترک', heading:'آموزش مجازی در مدرسه اترک', description:'آشنایی با آموزش مجازی، بستر یادگیری الکترونیکی، منابع آموزشی و مسیر دسترسی دانش‌آموزان به امکانات آموزشی اترک.', keywords:['آموزش مجازی','یادگیری الکترونیکی','سامانه آموزش','منابع آموزشی آنلاین','مدرسه اترک'] },
    monitoring: { title:'نظارت و ارزشیابی آموزشی | مدرسه اترک', heading:'نظارت و ارزشیابی مستمر آموزشی', description:'اطلاعات مربوط به پیگیری روند یادگیری، ارزشیابی و همراهی آموزشی دانش‌آموزان در مدرسه آموزش از راه دور اترک.', keywords:['نظارت آموزشی','ارزشیابی تحصیلی','پیگیری پیشرفت تحصیلی','پشتیبانی دانش‌آموز'] },
    support: { title:'مشاوره و پشتیبانی تحصیلی | مدرسه اترک', heading:'مشاوره و پشتیبانی تحصیلی', description:'با بخش مشاوره و پشتیبانی و شیوه دریافت راهنمایی و پشتیبانی آموزشی برای مسیر تحصیلی در مدرسه آموزش از راه دور اترک آشنا شوید.', keywords:['مشاوره تحصیلی','پشتیبان آموزشی','راهنمایی دانش‌آموز','برنامه‌ریزی درسی'] },
    'support-center': { title:'مرکز ارتباط و پشتیبانی اترک | تماس، گفت‌وگو و گزارش خطا', heading:'مرکز ارتباط و پشتیبانی اترک', description:'راه‌های رسمی ارتباط با مدرسه اترک شامل تماس تلفنی، گفت‌وگوی آنلاین، درخواست مشاوره، دستیار هوشمند، شبکه‌های اجتماعی و ثبت و پیگیری گزارش خطای فنی.', keywords:['پشتیبانی اترک','ارتباط با پشتیبانی','تماس با اترک','گزارش خطا','پیگیری گزارش فنی','چت پشتیبانی'] },
    'contact-us': { title:'تماس با مدرسه اترک | آدرس و شماره‌های تماس', heading:'تماس با مدرسه آموزش از راه دور اترک', description:'راه‌های ارتباط با مدرسه آموزش از راه دور اترک در بجنورد، نشانی، شماره‌های تماس و شبکه‌های اجتماعی رسمی مدرسه.', keywords:['تماس مدرسه اترک','آدرس مدرسه اترک','شماره تماس مدرسه','بجنورد','خراسان شمالی'] },
    'report-problem': { title:'گزارش مشکل فنی وب‌سایت | تیم فنی اترک', heading:'گزارش مشکل فنی وب‌سایت', description:'راه‌های گزارش نقص فنی، اختلال‌ها و مشکلات وب‌سایت آموزش از راه دور اترک و ارتباط با تیم فنی، پشتیبانی و هوش مصنوعی اترک.', keywords:['گزارش مشکل فنی اترک','پشتیبانی فنی سایت','ارتباط با تیم فنی','مشکل وب‌سایت'] },
    'footer-terms': { title:'شرایط استفاده از وب‌سایت | آموزش از راه دور اترک', heading:'شرایط استفاده از وب‌سایت', description:'شرایط و راهنمای استفاده مسئولانه از وب‌سایت و خدمات آموزش از راه دور اترک.', keywords:['شرایط استفاده سایت اترک','قوانین وب‌سایت اترک'] },
    'footer-privacy': { title:'حریم خصوصی کاربران | آموزش از راه دور اترک', heading:'حریم خصوصی کاربران', description:'اطلاعاتی درباره حریم خصوصی، استفاده از فرم‌ها و گفت‌وگو با هوش مصنوعی در وب‌سایت اترک.', keywords:['حریم خصوصی اترک','حفاظت اطلاعات کاربران'] },
    'footer-registration': { title:'شرایط و راهنمای ثبت‌نام | آموزش از راه دور اترک', heading:'شرایط و راهنمای ثبت‌نام', description:'راهنمای عمومی آشنایی با مراحل، مدارک و شرایط ثبت‌نام در مدرسه آموزش از راه دور اترک.', keywords:['ثبت‌نام مدرسه اترک','راهنمای ثبت‌نام','مدارک ثبت‌نام'] },
    'footer-content-rights': { title:'حقوق محتوای آموزشی | آموزش از راه دور اترک', heading:'حقوق محتوای آموزشی', description:'راهنمای رعایت حقوق پدیدآورندگان و نحوه استفاده و بازنشر محتوای آموزشی وب‌سایت اترک.', keywords:['حقوق محتوای آموزشی','مالکیت محتوا اترک','بازنشر محتوای آموزشی'] },
    'footer-trust': { title:'اطلاعات اعتبار و نظارت | آموزش از راه دور اترک', heading:'اطلاعات اعتبار و نظارت', description:'اطلاعات معرفی‌شده درباره مجموعه آموزش از راه دور اترک و راه دریافت مدارک مستند و قابل استعلام.', keywords:['اعتبار مدرسه اترک','نظارت آموزشی','مدارک مدرسه اترک'] },
    resources: { title:'منابع آموزشی و کتاب‌های درسی | مدرسه اترک', heading:'منابع آموزشی مدرسه اترک', description:'معرفی منابع آموزشی و راهنمای دسترسی به کتاب‌های درسی و محتوای موردنیاز برای مسیر تحصیلی دانش‌آموزان.', keywords:['منابع آموزشی','کتاب‌های درسی','منابع کمک‌آموزشی','آموزش از راه دور'] },
    certificate: { title:'راهنمای صدور مدرک تحصیلی | مدرسه اترک', heading:'راهنمای مدارک تحصیلی', description:'اطلاعات و راهنمای عمومی مربوط به مدارک تحصیلی و پیگیری فرایندهای آموزشی از طریق مدرسه اترک.', keywords:['مدرک تحصیلی','راهنمای مدارک','ادامه تحصیل','مدرسه اترک'] },
    maghta: { title:'مقاطع و پایه‌های تحصیلی | مدرسه اترک', heading:'مقاطع و پایه‌های تحصیلی', description:'مسیرهای تحصیلی متوسطه اول، متوسطه دوم و شاخه کاردانش را بررسی کنید و به اطلاعات پایه موردنظر خود در مدرسه اترک برسید.', keywords:['مقاطع تحصیلی','پایه هفتم تا دوازدهم','متوسطه اول','متوسطه دوم','کاردانش'] },
    'maghta-m1': { title:'متوسطه اول | پایه‌های هفتم، هشتم و نهم در اترک', heading:'متوسطه اول در مدرسه اترک', description:'اطلاعات مسیر تحصیلی متوسطه اول و پایه‌های هفتم، هشتم و نهم در مدرسه آموزش از راه دور اترک.', keywords:['متوسطه اول','پایه هفتم','پایه هشتم','پایه نهم','مدرسه اترک'] },
    'maghta-m2': { title:'متوسطه دوم | پایه‌های دهم تا دوازدهم در اترک', heading:'متوسطه دوم در مدرسه اترک', description:'آشنایی با مسیر تحصیلی متوسطه دوم و پایه‌های دهم، یازدهم و دوازدهم در مدرسه آموزش از راه دور اترک.', keywords:['متوسطه دوم','پایه دهم','پایه یازدهم','پایه دوازدهم','مدرسه اترک'] },
    'maghta-kardanesh': { title:'کاردانش و مهارت‌آموزی | مدرسه اترک', heading:'کاردانش و مهارت‌آموزی', description:'اطلاعات عمومی درباره شاخه کاردانش، مسیرهای مهارتی و منابع مرتبط با مهارت‌آموزی در مدرسه اترک.', keywords:['کاردانش','مهارت‌آموزی','شاخه مهارتی','ادامه تحصیل'] },
    'maghta-m1-p7': { title:'پایه هفتم | مدرسه آموزش از راه دور اترک', heading:'پایه هفتم', description:'معرفی مسیر تحصیلی پایه هفتم و راهنمای مرتبط با متوسطه اول در مدرسه آموزش از راه دور اترک.', keywords:['پایه هفتم','متوسطه اول','راهنمای تحصیلی','مدرسه اترک'] },
    'maghta-m1-p8': { title:'پایه هشتم | مدرسه آموزش از راه دور اترک', heading:'پایه هشتم', description:'معرفی مسیر تحصیلی پایه هشتم و راهنمای مرتبط با متوسطه اول در مدرسه آموزش از راه دور اترک.', keywords:['پایه هشتم','متوسطه اول','راهنمای تحصیلی','مدرسه اترک'] },
    'maghta-m1-p9': { title:'پایه نهم | مدرسه آموزش از راه دور اترک', heading:'پایه نهم', description:'معرفی مسیر تحصیلی پایه نهم و راهنمای مرتبط با متوسطه اول در مدرسه آموزش از راه دور اترک.', keywords:['پایه نهم','متوسطه اول','راهنمای تحصیلی','مدرسه اترک'] },
    'maghta-m2-p10': { title:'پایه دهم | مدرسه آموزش از راه دور اترک', heading:'پایه دهم', description:'معرفی مسیر تحصیلی پایه دهم، آشنایی با متوسطه دوم و اطلاعات مرتبط با انتخاب رشته در مدرسه اترک.', keywords:['پایه دهم','متوسطه دوم','انتخاب رشته','مدرسه اترک'] },
    'maghta-m2-p11': { title:'پایه یازدهم | مدرسه آموزش از راه دور اترک', heading:'پایه یازدهم', description:'اطلاعات و راهنمای تحصیلی پایه یازدهم در مسیر متوسطه دوم مدرسه آموزش از راه دور اترک.', keywords:['پایه یازدهم','متوسطه دوم','راهنمای تحصیلی','مدرسه اترک'] },
    'maghta-m2-p12': { title:'پایه دوازدهم | مدرسه آموزش از راه دور اترک', heading:'پایه دوازدهم', description:'اطلاعات و راهنمای تحصیلی پایه دوازدهم و مسیر ادامه تحصیل در مدرسه آموزش از راه دور اترک.', keywords:['پایه دوازدهم','متوسطه دوم','ادامه تحصیل','مدرسه اترک'] },
    'lms-portal': { title:'سامانه محتوای آموزشی اترک | ورود دانش‌آموزان', heading:'سامانه محتوای آموزشی اترک', description:'ورود دانش‌آموزان مجاز به فضای اختصاصی محتوای آموزشی مدرسه اترک.', keywords:['سامانه محتوا','ورود دانش‌آموز','آموزش اترک'], noindex:true },
    'lms-theory': { title:'دروس نظری | سامانه آموزشی اترک', heading:'دروس نظری', description:'انتخاب مقطع تحصیلی در فضای آموزشی اختصاصی اترک.', keywords:['دروس نظری','سامانه آموزشی'], noindex:true },
    'lms-theory-m1': { title:'متوسطه اول | سامانه آموزشی اترک', heading:'دروس متوسطه اول', description:'انتخاب پایه متوسطه اول در سامانه آموزشی اترک.', keywords:['متوسطه اول','سامانه آموزشی'], noindex:true },
    'lms-theory-m2': { title:'متوسطه دوم | سامانه آموزشی اترک', heading:'دروس متوسطه دوم', description:'انتخاب رشته و پایه متوسطه دوم در سامانه آموزشی اترک.', keywords:['متوسطه دوم','سامانه آموزشی'], noindex:true },
    'lms-kardanesh': { title:'کاردانش | سامانه آموزشی اترک', heading:'سامانه آموزشی کاردانش', description:'بخش آموزشی کاردانش در سامانه محتوای اترک.', keywords:['کاردانش','سامانه آموزشی'], noindex:true }
  };

  var PRIVATE_PREFIXES = ['lms-', 'm2-'];
  var SITE_KEYWORDS = ['مدرسه آموزش از راه دور اترک','مدرسه اترک بجنورد','آموزش از راه دور بجنورد','مدرسه آنلاین بجنورد','آموزش مجازی','متوسطه اول','متوسطه دوم','پایه هفتم تا دوازدهم','کاردانش','سامانه LMS','خراسان شمالی'];
  var previousView = null;
  var originalRender = window.renderCurrentView;
  var originalNavigate = window.navigateTo;
  var originalOpenNews = window.openAtrakNews;

  function getRouteKey() {
    try { return (typeof state !== 'undefined' && state.currentView) || 'home'; } catch (e) { return 'home'; }
  }
  function isPrivateRoute(key) {
    if (!key) return false;
    if (PRIVATE_PREFIXES.some(function (prefix) { return key.indexOf(prefix) === 0; })) return true;
    if (/^m1-p[789]/.test(key) || /^m2-/.test(key) || /^m1-p[789]-lesson/.test(key)) return true;
    if (['lesson-videos','lesson-video-chapter','content'].indexOf(key) >= 0) return true;
    try { if (typeof isStudentProtectedView === 'function' && isStudentProtectedView(key)) return true; } catch (e) {}
    return false;
  }
  function getData(key) {
    if (SEO_DATA[key]) return SEO_DATA[key];
    var grade = key.match(/^m1-p([789])-lesson(\d+)$/);
    if (grade) {
      var subjects = ['قرآن','پیام‌های آسمانی','فارسی','ریاضی','علوم','مطالعات اجتماعی','عربی','انگلیسی'];
      var gradeName = ({7:'هفتم',8:'هشتم',9:'نهم'}[grade[1]] || grade[1]);
      var subject = subjects[Number(grade[2]) - 1] || 'درس';
      return { title:'درس ' + subject + ' پایه ' + gradeName + ' | سامانه آموزشی اترک', heading:'پایه ' + gradeName + ' - ' + subject, description:'نمای آموزشی ' + subject + ' برای پایه ' + gradeName + ' در سامانه محتوای مدرسه اترک.', keywords:['درس ' + subject,'پایه ' + gradeName,'منابع آموزشی'], noindex:true };
    }
    var middleGrade = key.match(/^m1-p([789])$/);
    if (middleGrade) {
      var middleName = ({7:'هفتم',8:'هشتم',9:'نهم'}[middleGrade[1]] || middleGrade[1]);
      return { title:'پایه ' + middleName + ' - انتخاب درس | سامانه آموزشی اترک', heading:'پایه ' + middleName + ' - انتخاب درس', description:'انتخاب درس‌های پایه ' + middleName + ' در فضای آموزشی اختصاصی مدرسه اترک.', keywords:['پایه ' + middleName,'انتخاب درس','سامانه آموزشی'], noindex:true };
    }
    var upperTrack = key.match(/^m2-(riazi|tajrobi|ensani)$/);
    if (upperTrack) {
      var tracks = {riazi:'ریاضی',tajrobi:'تجربی',ensani:'انسانی'};
      return { title:'رشته ' + tracks[upperTrack[1]] + ' | سامانه آموزشی اترک', heading:'رشته ' + tracks[upperTrack[1]] + ' - انتخاب پایه', description:'انتخاب پایه‌های دهم تا دوازدهم رشته ' + tracks[upperTrack[1]] + ' در سامانه آموزشی اختصاصی اترک.', keywords:['رشته ' + tracks[upperTrack[1]],'متوسطه دوم','انتخاب پایه'], noindex:true };
    }
    var upperGrade = key.match(/^m2-p(10|11|12)-(riazi|tajrobi|ensani)$/);
    if (upperGrade) {
      var tracks2 = {riazi:'ریاضی',tajrobi:'تجربی',ensani:'انسانی'};
      var grade2 = ({10:'دهم',11:'یازدهم',12:'دوازدهم'}[upperGrade[1]] || upperGrade[1]);
      return { title:'پایه ' + grade2 + ' ' + tracks2[upperGrade[2]] + ' | سامانه آموزشی اترک', heading:'پایه ' + grade2 + ' ' + tracks2[upperGrade[2]] + ' - انتخاب درس', description:'انتخاب درس‌های پایه ' + grade2 + ' رشته ' + tracks2[upperGrade[2]] + ' در سامانه محتوای آموزشی اترک.', keywords:['پایه ' + grade2,'رشته ' + tracks2[upperGrade[2]],'انتخاب درس'], noindex:true };
    }
    if (key === 'lesson-videos' || key === 'lesson-video-chapter' || key === 'content') {
      var lessonName = safeText(typeof window.currentLessonName !== 'undefined' ? window.currentLessonName : '') || 'محتوای درس';
      return { title:lessonName + ' | محتوای آموزشی اترک', heading:lessonName, description:'محتوای آموزشی اختصاصی درس در سامانه مدرسه اترک.', keywords:[lessonName,'محتوای آموزشی','سامانه اترک'], noindex:true };
    }
    var human = String(key || 'home').replace(/-/g, ' ');
    return { title: human + ' | ' + SITE_NAME, heading: SITE_NAME, description:BASE_DESCRIPTION, keywords:SITE_KEYWORDS, noindex:true };
  }
  function safeText(value) { return String(value || '').replace(/\s+/g, ' ').trim(); }
  function baseURL() {
    var path = location.pathname || '/';
    path = path.replace(/index\.html?$/i, '');
    if (!path.endsWith('/')) path += '/';
    return location.origin + path;
  }
  function routeURL(key, newsId) {
    var base = baseURL();
    if (key === 'home' || !key) return base;
    var out = base + '?page=' + encodeURIComponent(key);
    if (key === 'news-detail' && newsId) out += '&news=' + encodeURIComponent(newsId);
    return out;
  }
  function syncBrowserURL(key, mode) {
    if (!/^https?:$/.test(location.protocol)) return;
    var url = routeURL(key, key === 'news-detail' ? (typeof atrakSelectedNewsId !== 'undefined' ? atrakSelectedNewsId : '') : '');
    var current = location.pathname + location.search;
    var target = new URL(url).pathname + new URL(url).search;
    if (current === target) return;
    try {
      if (mode === 'push') history.pushState({ atrakSeoRoute: key }, '', target);
      else history.replaceState({ atrakSeoRoute: key }, '', target);
    } catch (e) {}
  }
  function meta(selector, attr, value) {
    var el = document.head.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      var match = selector.match(/\[([^=]+)="([^"]+)"\]/);
      if (match) el.setAttribute(match[1], match[2]);
      document.head.appendChild(el);
    }
    el.setAttribute(attr, value);
    return el;
  }
  function headingTitle(key, data) {
    var root = document.getElementById('mainAppContent');
    if (key === 'news-detail' && root) {
      var articleH1 = root.querySelector('.atrak-news-detail-title');
      if (articleH1 && safeText(articleH1.textContent)) return safeText(articleH1.textContent);
    }
    return data.heading || data.title || SITE_NAME;
  }
  function canonicalFor(key, data) {
    if (data.noindex || isPrivateRoute(key)) return '';
    if (key === 'news-detail' && !(new URLSearchParams(location.search).get('news'))) return '';
    if (!/^https?:$/.test(location.protocol)) return '';
    return routeURL(key, key === 'news-detail' ? new URLSearchParams(location.search).get('news') : '');
  }
  function addSchema(key, data, title, description, canonical) {
    var rootUrl = baseURL();
    var school = {
      '@type':'School', '@id':rootUrl + '#school', name:SITE_NAME,
      description:'مدرسه آموزش از راه دور اترک در بجنورد، خراسان شمالی؛ معرفی مقاطع متوسطه اول و دوم، آموزش مجازی، سامانه یادگیری الکترونیکی، منابع آموزشی و پشتیبانی تحصیلی.',
      url:rootUrl, logo:rootUrl + "assets/images/atrak-school-logo.webp", image:rootUrl + "assets/images/atrak-social-preview.jpg", telephone:'+989905117017',
      sameAs:['https://instagram.com/atrak_rahdor','https://t.me/atrak_rahdor','https://shad.ir/atrakrahdor'],
      contactPoint:[{'@type':'ContactPoint',telephone:'+989905117017',contactType:'اطلاعات و راهنمایی آموزشی',availableLanguage:['fa']},{'@type':'ContactPoint',telephone:'+989397069089',contactType:'تماس با مدرسه',availableLanguage:['fa']}],
      address:{'@type':'PostalAddress',streetAddress:'بجنورد، صد متر بالاتر از میدان شهید به سمت هفده شهریور، سمت راست حاشیه اصلی خیابان، پنج متر مانده به کوچه جاجرمی، طبقه دوم',addressLocality:'بجنورد',addressRegion:'خراسان شمالی',addressCountry:'IR'},
      geo:{'@type':'GeoCoordinates',latitude:37.47547164046012,longitude:57.333713283678286},
      hasMap:'https://www.google.com/maps/place/%D8%A2%D9%85%D9%88%D8%B2%D8%B4+%D8%A7%D8%B2+%D8%B1%D8%A7%D9%87+%D8%AF%D9%88%D8%B1+%D8%A7%D8%AA%D8%B1%DA%A9/@37.47547164046012,57.333713283678286,18z',
      educationalLevel:['متوسطه اول','متوسطه دوم'], areaServed:{'@type':'AdministrativeArea',name:'خراسان شمالی'}
    };
    var graph = [school, {'@type':'WebSite','@id':rootUrl+'#website',url:rootUrl,name:SITE_NAME,inLanguage:'fa-IR',publisher:{'@id':rootUrl+'#school'}}];
    if (canonical && !(data.noindex || isPrivateRoute(key))) {
      graph.push({'@type':'WebPage','@id':canonical+'#webpage',url:canonical,name:title,description:description,inLanguage:'fa-IR',isPartOf:{'@id':rootUrl+'#website'},about:{'@id':rootUrl+'#school'}});
      graph.push({'@type':'BreadcrumbList','@id':canonical+'#breadcrumb','itemListElement':[
        {'@type':'ListItem',position:1,name:'صفحه اصلی',item:rootUrl},
        {'@type':'ListItem',position:2,name:title,item:canonical}
      ]});
      if (key === 'faq') {
        var questions = Array.prototype.slice.call(document.querySelectorAll('#mainAppContent .faq-item')).map(function (item) {
          var q = item.querySelector('.faq-question'); var a = item.querySelector('.faq-answer');
          var question = q ? safeText(q.textContent.replace(/[▼⌄]/g,'')) : '';
          var answer = a ? safeText(a.textContent) : '';
          return question && answer ? {'@type':'Question',name:question,acceptedAnswer:{'@type':'Answer',text:answer}} : null;
        }).filter(Boolean);
        if (questions.length) graph.push({'@type':'FAQPage','@id':canonical+'#faq','mainEntity':questions});
      }
      if (key === 'news-detail') {
        var art = document.querySelector('#mainAppContent .atrak-news-detail-title');
        var articleText = document.querySelector('#mainAppContent .atrak-news-detail-text');
        var articleRecord = null;
        try { articleRecord = (typeof getAtrakNews === 'function' ? getAtrakNews() : []).find(function (item) { return String(item.id) === String(typeof atrakSelectedNewsId !== 'undefined' ? atrakSelectedNewsId : ''); }) || null; } catch (e) {}
        if (art) {
          var newsSchema = {'@type':'NewsArticle','@id':canonical+'#article',headline:safeText(art.textContent),description:(articleText ? safeText(articleText.textContent) : description).slice(0,300),mainEntityOfPage:canonical,publisher:{'@id':rootUrl+'#school'},author:{'@id':rootUrl+'#school'},inLanguage:'fa-IR'};
          var articleImage = articleRecord && articleRecord.image ? String(articleRecord.image) : (document.querySelector('#mainAppContent .atrak-news-detail-image') ? document.querySelector('#mainAppContent .atrak-news-detail-image').src : '');
          if (articleImage) newsSchema.image = [/^https?:/.test(articleImage) ? articleImage : (rootUrl + articleImage.replace(/^\//,''))];
          if (articleRecord && /^\d{4}-\d{2}-\d{2}/.test(String(articleRecord.date || ''))) newsSchema.datePublished = String(articleRecord.date).slice(0,10);
          graph.push(newsSchema);
        }
      }
    }
    var script = document.getElementById('atrakSeoStructuredData');
    if (!script) { script=document.createElement('script'); script.id='atrakSeoStructuredData'; script.type='application/ld+json'; document.head.appendChild(script); }
    script.textContent = JSON.stringify({'@context':'https://schema.org','@graph':graph});
  }
  function preserveComputedStyle(from, to) {
    try {
      var c = getComputedStyle(from);
      ['fontSize','fontWeight','lineHeight','marginTop','marginRight','marginBottom','marginLeft','color','textAlign','letterSpacing'].forEach(function (p) {
        if (c[p]) to.style[p] = c[p];
      });
    } catch (e) {}
  }
  function enforceOneH1(key, data) {
    var root = document.getElementById('mainAppContent');
    if (!root) return;
    var headings = Array.prototype.slice.call(root.querySelectorAll('h1'));
    if (!headings.length) {
      var candidate = root.querySelector('section:not(#atrak-comments-root) h2, .online-school-header h2, section:not(#atrak-comments-root) h3, h2');
      if (candidate && !candidate.closest('#atrak-comments-root')) {
        var promoted = document.createElement('h1');
        Array.prototype.slice.call(candidate.attributes).forEach(function (a) { promoted.setAttribute(a.name,a.value); });
        promoted.classList.add('seo-promoted-h1');
        preserveComputedStyle(candidate, promoted);
        while (candidate.firstChild) promoted.appendChild(candidate.firstChild);
        candidate.parentNode.replaceChild(promoted,candidate);
        headings = [promoted];
      } else {
        var h1 = document.createElement('h1');
        h1.className = 'seo-generated-h1';
        h1.textContent = headingTitle(key,data);
        root.insertBefore(h1,root.firstChild);
        headings = [h1];
      }
    }
    if (headings.length > 1) {
      headings.slice(1).forEach(function (oldH1) {
        var h2 = document.createElement('h2');
        Array.prototype.slice.call(oldH1.attributes).forEach(function (a) { h2.setAttribute(a.name,a.value); });
        h2.classList.add('seo-demoted-h2');
        preserveComputedStyle(oldH1,h2);
        while (oldH1.firstChild) h2.appendChild(oldH1.firstChild);
        oldH1.parentNode.replaceChild(h2,oldH1);
      });
    }
  }
  function crawlableHref(key) { return key === 'home' ? baseURL() : '?page=' + encodeURIComponent(key); }
  function isPublicIndexRoute(key) {
    if (!key || isPrivateRoute(key) || key === 'news-detail') return false;
    var d = SEO_DATA[key];
    return !!d && !d.noindex;
  }
  function enhanceCrawlableNavigation() {
    var scopes = [document.getElementById('atrakSecondNavbar'), document.getElementById('mainAppContent')].filter(Boolean);
    var pattern = /^\s*navigateTo\(\s*(['"])([a-z0-9-]+)\1\s*\)\s*;?\s*$/i;
    scopes.forEach(function (scope) {
      Array.prototype.slice.call(scope.querySelectorAll('button[onclick]')).forEach(function (button) {
        var raw = button.getAttribute('onclick') || '';
        var match = raw.match(pattern);
        if (!match) return;
        var key = match[2];
        if (!isPublicIndexRoute(key) || key === 'services' || button.disabled) return;
        var link = document.createElement('a');
        Array.prototype.slice.call(button.attributes).forEach(function (attr) {
          if (attr.name !== 'onclick' && attr.name !== 'type' && attr.name !== 'disabled') link.setAttribute(attr.name,attr.value);
        });
        link.href = crawlableHref(key);
        link.classList.add('atrak-seo-route-link');
        link.setAttribute('data-seo-route-link', key);
        preserveComputedStyle(button,link);
        link.style.display = getComputedStyle(button).display === 'inline' ? 'inline-flex' : getComputedStyle(button).display;
        link.style.alignItems = 'center';
        link.style.justifyContent = 'center';
        link.style.textDecoration = 'none';
        link.onclick = function (event) { event.preventDefault(); window.navigateTo(key); return false; };
        link.innerHTML = button.innerHTML;
        button.parentNode.replaceChild(link,button);
      });
    });
    var trail = document.getElementById('breadcrumbTrail');
    if (trail) Array.prototype.slice.call(trail.querySelectorAll('.breadcrumb-item[onclick]')).forEach(function (node) {
      if (node.classList.contains('active')) return;
      var m = (node.getAttribute('onclick') || '').match(/navigateTo\(['"]([a-z0-9-]+)['"]\)/i);
      if (!m || !isPublicIndexRoute(m[1])) return;
      var a = document.createElement('a'); a.className = node.className; a.innerHTML = node.innerHTML;
      a.href = crawlableHref(m[1]); a.onclick = function(e){e.preventDefault();window.navigateTo(m[1]);return false;};
      node.parentNode.replaceChild(a,node);
    });
  }
  function refreshSEO(syncUrl) {
    var key = getRouteKey();
    var data = getData(key);
    var root = document.getElementById('mainAppContent');
    var staticSeoContent = document.getElementById('atrakSeoStaticContent');
    if (staticSeoContent) staticSeoContent.hidden = key !== 'home';
    var actualTitle = headingTitle(key,data);
    var title = data.title || (actualTitle + ' | ' + SITE_NAME);
    var description = data.description || BASE_DESCRIPTION;
    if (key === 'news-detail' && root) {
      var articleTitle = root.querySelector('.atrak-news-detail-title');
      var articleBody = root.querySelector('.atrak-news-detail-text');
      if (articleTitle && safeText(articleTitle.textContent)) title = safeText(articleTitle.textContent) + ' | اخبار مدرسه اترک';
      if (articleBody && safeText(articleBody.textContent)) description = safeText(articleBody.textContent).slice(0,155);
    }
    document.title = title;
    meta('meta[name="description"]','content',description);
    meta('meta[name="keywords"]','content',Array.from(new Set((data.keywords || []).concat(SITE_KEYWORDS))).join('، '));
    var newsExists = true;
    if (key === 'news-detail') {
      var newsParam = new URLSearchParams(location.search).get('news');
      try { newsExists = !!newsParam && (typeof getAtrakNews === 'function') && getAtrakNews().some(function (item) { return String(item.id) === String(newsParam); }); } catch (e) { newsExists = false; }
    }
    var isIndexable = !data.noindex && !isPrivateRoute(key) && (key !== 'news-detail' || newsExists);
    var robotsValue = isIndexable ? 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1' : 'noindex,nofollow';
    meta('meta[name="robots"]','content',robotsValue);
    meta('meta[name="googlebot"]','content',robotsValue);
    meta('meta[property="og:title"]','content',title);
    meta('meta[property="og:description"]','content',description);
    meta('meta[property="og:site_name"]','content',SITE_NAME);
    meta('meta[property="og:type"]','content',key === 'news-detail' ? 'article' : 'website');
    meta('meta[property="og:locale"]','content','fa_IR');
    meta('meta[name="twitter:title"]','content',title);
    meta('meta[name="twitter:description"]','content',description);
    meta('meta[name="twitter:card"]','content','summary_large_image');
    var imageUrl = /^https?:$/.test(location.protocol) ? baseURL() + 'assets/images/atrak-social-preview.jpg' : 'assets/images/atrak-social-preview.jpg';
    meta('meta[property="og:image"]','content',imageUrl);
    meta('meta[property="og:image:alt"]','content','بنر مدرسه آموزش از راه دور اترک');
    meta('meta[name="twitter:image"]','content',imageUrl);
    var canonical = canonicalFor(key,data);
    var can = document.getElementById('atrakCanonical');
    if (canonical) {
      if (!can) { can=document.createElement('link');can.id='atrakCanonical';can.rel='canonical';document.head.appendChild(can); }
      can.href=canonical;
      meta('meta[property="og:url"]','content',canonical);
    } else {
      if (can) can.remove();
      var ogurl=document.head.querySelector('meta[property="og:url"]'); if(ogurl) ogurl.removeAttribute('content');
    }
    if (syncUrl !== false) syncBrowserURL(key,'replace');
    enforceOneH1(key,data);
    enhanceCrawlableNavigation();
    addSchema(key,data,title,description,canonical);
  }
  function safeInitialRoute() {
    try {
      var params = new URLSearchParams(location.search);
      var key = params.get('page');
      if (!key) return;
      if (key === 'news-detail' && !params.get('news')) key = 'news-archive';
      if (!views[key] || isPrivateRoute(key)) {
        state.currentView = 'home';
        state.history = ['home'];
        state.historyIndex = 0;
        return;
      }
      state.currentView = key;
      state.history = [key];
      state.historyIndex = 0;
      if (key === 'news-detail' && typeof atrakSelectedNewsId !== 'undefined') atrakSelectedNewsId = params.get('news');
    } catch (e) {}
  }

  safeInitialRoute();
  if (typeof originalRender === 'function') {
    window.renderCurrentView = function () {
      var result = originalRender.apply(this, arguments);
      window.setTimeout(function(){ refreshSEO(true); }, 260);
      return result;
    };
  }
  if (typeof originalNavigate === 'function') {
    window.navigateTo = function (key) {
      var before = getRouteKey();
      var result = originalNavigate.apply(this, arguments);
      var after = getRouteKey();
      if (after !== before) syncBrowserURL(after,'push');
      window.setTimeout(function(){ refreshSEO(true); }, 80);
      return result;
    };
  }
  if (typeof originalOpenNews === 'function') {
    window.openAtrakNews = function (newsId) {
      var result = originalOpenNews.apply(this, arguments);
      if (getRouteKey() === 'news-detail') syncBrowserURL('news-detail','push');
      window.setTimeout(function(){ refreshSEO(true); }, 280);
      return result;
    };
  }
  window.addEventListener('popstate',function(){
    try {
      var params = new URLSearchParams(location.search);
      var key = params.get('page') || 'home';
      if (key === 'news-detail' && !params.get('news')) key='news-archive';
      if (!views[key] || isPrivateRoute(key)) key='home';
      state.currentView = key;
      state.history = [key];
      state.historyIndex = 0;
      if (key === 'news-detail' && typeof atrakSelectedNewsId !== 'undefined') atrakSelectedNewsId = params.get('news');
      if (typeof originalRender === 'function') originalRender.call(window);
      window.setTimeout(function(){refreshSEO(true);},280);
    } catch (e) {}
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',function(){window.setTimeout(function(){refreshSEO(true);},300);},{once:true});
  else window.setTimeout(function(){refreshSEO(true);},50);
})();


/* Atrak v70 — keep the utility bar directly below the pinned second navbar. */
(function(){
  function syncSecondNavHeight(){
    var nav=document.getElementById('atrakSecondNavbar');
    if(!nav) return;
    var rect=nav.getBoundingClientRect();
    var style=window.getComputedStyle(nav);
    var marginTop=parseFloat(style.marginTop)||0;
    var marginBottom=parseFloat(style.marginBottom)||0;
    var h=Math.ceil(rect.height+marginTop+marginBottom);
    document.documentElement.style.setProperty('--atrak-second-nav-sticky-height', h+'px');
  }
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',syncSecondNavHeight,{once:true});
  } else { syncSecondNavHeight(); }
  window.addEventListener('load',syncSecondNavHeight,{once:true});
  window.addEventListener('resize',syncSecondNavHeight,{passive:true});
  if('ResizeObserver' in window){
    var obs;
    function observeNav(){
      var nav=document.getElementById('atrakSecondNavbar');
      if(nav){obs=new ResizeObserver(syncSecondNavHeight);obs.observe(nav);syncSecondNavHeight();}
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observeNav,{once:true});
    else observeNav();
  }
})();


/* ATRAK AI assistant integration: expose the active SPA route without exposing private state. */
window.getAtrakCurrentViewKey = function () {
    try { return (typeof state !== "undefined" && state && state.currentView) ? String(state.currentView) : "home"; }
    catch (error) { return "home"; }
};
