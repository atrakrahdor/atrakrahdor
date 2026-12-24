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
