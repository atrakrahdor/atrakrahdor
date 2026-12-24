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
