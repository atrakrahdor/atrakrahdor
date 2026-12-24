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
