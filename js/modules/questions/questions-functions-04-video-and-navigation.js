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
