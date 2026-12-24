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

            if (Array.isArray(parsed) && parsed.length > 0) {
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
            image: './assets/images/education-placeholder-01.svg',
            content:
                'برای اطلاع از تازه‌ترین برنامه‌ها و اطلاعیه‌های مدرسه، خبرهای منتشرشده را در همین بخش دنبال کنید.'
        },

        {
            id: 'news-2',
            title: 'شروع برنامه‌های آموزشی جدید مدرسه',
            date: '2026-09-12',
            image: './assets/images/education-placeholder-03.svg',
            content:
                'جزئیات برنامه‌های آموزشی و فعالیت‌های مدرسه در این بخش منتشر می‌شود.'
        },

        {
            id: 'news-3',
            title: 'اطلاعیه آموزشی برای دانش‌آموزان',
            date: '2026-09-10',
            image: './assets/images/education-placeholder-02.svg',
            content:
                'اطلاعیه‌های مربوط به کلاس‌ها و برنامه‌های آموزشی در این بخش قرار می‌گیرند.'
        },

        {
            id: 'news-4',
            title: 'خبر جدید مدرسه اترک',
            date: '2026-09-08',
            image: './assets/images/education-placeholder-01.svg',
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

function safeAtrakNewsImageURL(value) {
    const raw = String(value || '').trim();
    if (!raw) return defaultImages.slide1;
    if (/^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(raw)) return raw;
    try {
        const url = new URL(raw, document.baseURI);
        if (url.protocol === 'https:' || (url.protocol === 'http:' && url.origin === location.origin)) return url.href;
    } catch (error) {}
    return defaultImages.slide1;
}

function formatAtrakNewsDate(dateValue) {
    if (!dateValue) return '';
    try {
        const parts = String(dateValue).split('-');
        if (parts.length === 3) {
            return escapeAtrakNewsHTML(parts[2] + '/' + parts[1] + '/' + parts[0]);
        }
    } catch (e) {}
    return escapeAtrakNewsHTML(dateValue);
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
        const editButton = event.target.closest('[data-news-admin-edit]');
        if (editButton && container.contains(editButton)) {
            event.preventDefault();
            event.stopPropagation();
            if (typeof openAtrakNewsAdmin === 'function') openAtrakNewsAdmin(editButton.dataset.newsAdminEdit || '');
            return;
        }
        const deleteButton = event.target.closest('[data-news-admin-delete]');
        if (deleteButton && container.contains(deleteButton)) {
            event.preventDefault();
            event.stopPropagation();
            if (typeof deleteAtrakNews === 'function') deleteAtrakNews(deleteButton.dataset.newsAdminDelete || '');
            return;
        }
        const card = event.target.closest('[data-news-id]');
        if (!card || !container.contains(card)) return;
        openAtrakNews(card.dataset.newsId);
    });
    container.addEventListener('keydown', function(event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const card = event.target.closest('[data-news-id]');
        if (!card || !container.contains(card) || event.target.closest('button,a,input,textarea,select')) return;
        event.preventDefault();
        openAtrakNews(card.dataset.newsId);
    });
    container.addEventListener('error', function(event) {
        const img = event.target;
        if (!img || img.tagName !== 'IMG' || img.dataset.atrakFallbackUsed === 'true') return;
        img.dataset.atrakFallbackUsed = 'true';
        img.src = defaultImages.slide1;
    }, true);
    container.dataset.atrakNewsEventsBound = 'true';
}

function bindAtrakNewsAdminListEvents(container) {
    if (!container || container.dataset.atrakNewsAdminEventsBound === 'true') return;
    container.addEventListener('click', function(event) {
        const edit = event.target.closest('[data-news-admin-edit]');
        if (edit && container.contains(edit)) {
            event.preventDefault();
            openAtrakNewsAdmin(edit.dataset.newsAdminEdit || '');
            return;
        }
        const remove = event.target.closest('[data-news-admin-delete]');
        if (remove && container.contains(remove)) {
            event.preventDefault();
            deleteAtrakNews(remove.dataset.newsAdminDelete || '');
        }
    });
    container.addEventListener('error', function(event) {
        const img = event.target;
        if (!img || img.tagName !== 'IMG' || img.dataset.atrakFallbackUsed === 'true') return;
        img.dataset.atrakFallbackUsed = 'true';
        img.src = defaultImages.slide1;
    }, true);
    container.dataset.atrakNewsAdminEventsBound = 'true';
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
                        src="${escapeAtrakNewsHTML(safeAtrakNewsImageURL(featured.image || defaultImages.slide1))}"
                        alt="${escapeAtrakNewsHTML(featured.title)}"
                        decoding="async"
                        fetchpriority="high">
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
                                        src="${escapeAtrakNewsHTML(safeAtrakNewsImageURL(item.image || defaultImages.slide1))}"
                                        alt=""
                                        loading="lazy"
                                        decoding="async">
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
                        src="${escapeAtrakNewsHTML(safeAtrakNewsImageURL(item.image || defaultImages.slide1))}"
                        alt="${escapeAtrakNewsHTML(item.title)}"
                        loading="lazy"
                        decoding="async">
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
                    src="${escapeAtrakNewsHTML(safeAtrakNewsImageURL(news.image || defaultImages.slide1))}"
                    alt="${escapeAtrakNewsHTML(news.title)}"
                    decoding="async"
                    fetchpriority="high">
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
                        <button type="button" class="btn-primary" data-news-admin-edit="${escapeAtrakNewsHTML(news.id)}">✏️ ویرایش این خبر</button>
                    </div>
                ` : ''}
            </div>
        </article>
    `;
    bindAtrakNewsCardEvents(container);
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
                src="${escapeAtrakNewsHTML(safeAtrakNewsImageURL(editing.image))}"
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
                        src="${escapeAtrakNewsHTML(safeAtrakNewsImageURL(item.image))}"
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
                        data-news-admin-edit="${escapeAtrakNewsHTML(item.id)}">
                        ویرایش
                    </button>


                    <button
                        type="button"
                        class="atrak-news-admin-delete"
                        data-news-admin-delete="${escapeAtrakNewsHTML(item.id)}">
                        حذف
                    </button>

                </div>

            `;

        }).join('');
    bindAtrakNewsAdminListEvents(container);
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

        if (index !== -1) {

            news[index] = {

                ...news[index],

                title,
                date,
                image:
                    image ||
                    defaultImages.slide1,
                content

            };
        }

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


const saved = await saveAtrakNews(news);

    if (!saved) {
        alert('ذخیره خبر انجام نشد. احتمالاً حجم تصویر انتخاب‌شده زیاد است.');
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

function deleteAtrakNews(newsId) {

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


    saveAtrakNews(filtered);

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
