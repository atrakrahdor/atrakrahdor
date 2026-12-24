/* js/main-views-05-middle-school-and-lesson-pages.js */
/* Page-view templates extracted from main.js in their original order. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
window.__ATRAK_VIEWS_MODULE_PARTS.push({
'm1-p7': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m1-p7-title">پایه هفتم - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید تا محتوای آن را مشاهده کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                <div class="service-card" onclick="navigateTo('m1-p7-lesson1')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-01.svg" class="zoom-img" alt="قرآن" id="img-m1-p7-1" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-1')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson1-name">قرآن</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson2')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-02.svg" class="zoom-img" alt="پیام‌های آسمانی" id="img-m1-p7-2" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-2')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson2-name">پیام‌های آسمانی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson3')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-04.svg" class="zoom-img" alt="فارسی" id="img-m1-p7-3" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-3')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson3-name">فارسی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson4')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-04.svg" class="zoom-img" alt="ریاضی" id="img-m1-p7-4" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-4')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson4-name">ریاضی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson5')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-01.svg" class="zoom-img" alt="علوم" id="img-m1-p7-5" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-5')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson5-name">علوم</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson6')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-04.svg" class="zoom-img" alt="مطالعات اجتماعی" id="img-m1-p7-6" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-6')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson6-name">مطالعات اجتماعی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson7')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-03.svg" class="zoom-img" alt="عربی" id="img-m1-p7-7" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-7')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson7-name">عربی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p7-lesson8')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-02.svg" class="zoom-img" alt="انگلیسی" id="img-m1-p7-8" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p7-8')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p7-lesson8-name">انگلیسی</h3>
                </div>
            </div>
        </section>
    `,

    'm1-p8': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m1-p8-title">پایه هشتم - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید تا محتوای آن را مشاهده کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                <div class="service-card" onclick="navigateTo('m1-p8-lesson1')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-01.svg" class="zoom-img" alt="قرآن" id="img-m1-p8-1" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-1')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson1-name">قرآن</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson2')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-02.svg" class="zoom-img" alt="پیام‌های آسمانی" id="img-m1-p8-2" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-2')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson2-name">پیام‌های آسمانی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson3')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-04.svg" class="zoom-img" alt="فارسی" id="img-m1-p8-3" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-3')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson3-name">فارسی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson4')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-04.svg" class="zoom-img" alt="ریاضی" id="img-m1-p8-4" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-4')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson4-name">ریاضی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson5')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-01.svg" class="zoom-img" alt="علوم" id="img-m1-p8-5" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-5')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson5-name">علوم</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson6')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-04.svg" class="zoom-img" alt="مطالعات اجتماعی" id="img-m1-p8-6" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-6')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson6-name">مطالعات اجتماعی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson7')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-03.svg" class="zoom-img" alt="عربی" id="img-m1-p8-7" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-7')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson7-name">عربی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p8-lesson8')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-02.svg" class="zoom-img" alt="انگلیسی" id="img-m1-p8-8" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p8-8')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p8-lesson8-name">انگلیسی</h3>
                </div>
            </div>
        </section>
    `,

    'm1-p9': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m1-p9-title">پایه نهم - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید تا محتوای آن را مشاهده کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                <div class="service-card" onclick="navigateTo('m1-p9-lesson1')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-01.svg" class="zoom-img" alt="قرآن" id="img-m1-p9-1" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-1')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson1-name">قرآن</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson2')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-02.svg" class="zoom-img" alt="پیام‌های آسمانی" id="img-m1-p9-2" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-2')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson2-name">پیام‌های آسمانی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson3')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-04.svg" class="zoom-img" alt="فارسی" id="img-m1-p9-3" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-3')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson3-name">فارسی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson4')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-04.svg" class="zoom-img" alt="ریاضی" id="img-m1-p9-4" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-4')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson4-name">ریاضی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson5')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-01.svg" class="zoom-img" alt="علوم" id="img-m1-p9-5" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-5')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson5-name">علوم</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson6')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-04.svg" class="zoom-img" alt="مطالعات اجتماعی" id="img-m1-p9-6" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-6')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson6-name">مطالعات اجتماعی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson7')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-03.svg" class="zoom-img" alt="عربی" id="img-m1-p9-7" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-7')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson7-name">عربی</h3>
                </div>
                <div class="service-card" onclick="navigateTo('m1-p9-lesson8')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <div class="img-frame-container"><img src="./assets/images/education-placeholder-02.svg" class="zoom-img" alt="انگلیسی" id="img-m1-p9-8" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-m1-p9-8')">تعویض عکس</div></div>
                    <h3 class="service-card-title" data-editable="m1-p9-lesson8-name">انگلیسی</h3>
                </div>
            </div>
        </section>
    `,

       // ====== صفحات محتوا دروس پایه هفتم ======
'm1-p7-lesson1': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson1-title">پایه هفتم - قرآن</span></h2>${lessonCards('m1-p7-lesson1', 'قرآن')}</section>`,

'm1-p7-lesson2': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson2-title">پایه هفتم - پیام‌های آسمانی</span></h2>${lessonCards('m1-p7-lesson2', 'پیام‌های آسمانی')}</section>`,

'm1-p7-lesson3': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson3-title">پایه هفتم - فارسی</span></h2>${lessonCards('m1-p7-lesson3', 'فارسی')}</section>`,

'm1-p7-lesson4': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson4-title">پایه هفتم - ریاضی</span></h2>${lessonCards('m1-p7-lesson4', 'ریاضی')}</section>`,

'm1-p7-lesson5': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson5-title">پایه هفتم - علوم</span></h2>${lessonCards('m1-p7-lesson5', 'علوم')}</section>`,

'm1-p7-lesson6': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson6-title">پایه هفتم - مطالعات اجتماعی</span></h2>${lessonCards('m1-p7-lesson6', 'مطالعات اجتماعی')}</section>`,

'm1-p7-lesson7': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson7-title">پایه هفتم - عربی</span></h2>${lessonCards('m1-p7-lesson7', 'عربی')}</section>`,

'm1-p7-lesson8': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p7-lesson8-title">پایه هفتم - انگلیسی</span></h2>${lessonCards('m1-p7-lesson8', 'انگلیسی')}</section>`,


// ====== صفحات محتوا دروس پایه هشتم ======
'm1-p8-lesson1': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson1-title">پایه هشتم - قرآن</span></h2>${lessonCards('m1-p8-lesson1', 'قرآن')}</section>`,

'm1-p8-lesson2': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson2-title">پایه هشتم - پیام‌های آسمانی</span></h2>${lessonCards('m1-p8-lesson2', 'پیام‌های آسمانی')}</section>`,

'm1-p8-lesson3': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson3-title">پایه هشتم - فارسی</span></h2>${lessonCards('m1-p8-lesson3', 'فارسی')}</section>`,

'm1-p8-lesson4': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson4-title">پایه هشتم - ریاضی</span></h2>${lessonCards('m1-p8-lesson4', 'ریاضی')}</section>`,

'm1-p8-lesson5': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson5-title">پایه هشتم - علوم</span></h2>${lessonCards('m1-p8-lesson5', 'علوم')}</section>`,

'm1-p8-lesson6': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson6-title">پایه هشتم - مطالعات اجتماعی</span></h2>${lessonCards('m1-p8-lesson6', 'مطالعات اجتماعی')}</section>`,

'm1-p8-lesson7': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson7-title">پایه هشتم - عربی</span></h2>${lessonCards('m1-p8-lesson7', 'عربی')}</section>`,

'm1-p8-lesson8': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p8-lesson8-title">پایه هشتم - انگلیسی</span></h2>${lessonCards('m1-p8-lesson8', 'انگلیسی')}</section>`,


// ====== صفحات محتوا دروس پایه نهم ======
'm1-p9-lesson1': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson1-title">پایه نهم - قرآن</span></h2>${lessonCards('m1-p9-lesson1', 'قرآن')}</section>`,

'm1-p9-lesson2': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson2-title">پایه نهم - پیام‌های آسمانی</span></h2>${lessonCards('m1-p9-lesson2', 'پیام‌های آسمانی')}</section>`,

'm1-p9-lesson3': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson3-title">پایه نهم - فارسی</span></h2>${lessonCards('m1-p9-lesson3', 'فارسی')}</section>`,

'm1-p9-lesson4': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson4-title">پایه نهم - ریاضی</span></h2>${lessonCards('m1-p9-lesson4', 'ریاضی')}</section>`,

'm1-p9-lesson5': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson5-title">پایه نهم - علوم</span></h2>${lessonCards('m1-p9-lesson5', 'علوم')}</section>`,

'm1-p9-lesson6': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson6-title">پایه نهم - مطالعات اجتماعی</span></h2>${lessonCards('m1-p9-lesson6', 'مطالعات اجتماعی')}</section>`,

'm1-p9-lesson7': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson7-title">پایه نهم - عربی</span></h2>${lessonCards('m1-p9-lesson7', 'عربی')}</section>`,

'm1-p9-lesson8': `<section class="glass-card fade-in-up"><h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="m1-p9-lesson8-title">پایه نهم - انگلیسی</span></h2>${lessonCards('m1-p9-lesson8', 'انگلیسی')}</section>`
});

;
