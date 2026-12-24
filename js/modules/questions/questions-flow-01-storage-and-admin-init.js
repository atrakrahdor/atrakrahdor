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
