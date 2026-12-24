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
