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
