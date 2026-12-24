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
