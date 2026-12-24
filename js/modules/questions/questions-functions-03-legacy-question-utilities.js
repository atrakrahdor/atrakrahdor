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
