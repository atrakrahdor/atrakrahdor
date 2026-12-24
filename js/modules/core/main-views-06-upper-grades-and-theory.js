/* js/main-views-06-upper-grades-and-theory.js */
/* Page-view templates extracted from main.js in their original order. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
window.__ATRAK_VIEWS_MODULE_PARTS.push({
'lms-theory-m2': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
                <span data-editable="m2-main-title">مقطع متوسطه دوم</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">لطفاً رشته تحصیلی مورد نظر خود را انتخاب کنید:</p>
            <div class="drilldown-grid">
                <div class="drilldown-card" onclick="navigateTo('m2-riazi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                    <h3 data-editable="m2-riazi-title" style="font-size:18px; font-weight:800;">رشته ریاضی</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس تخصصی رشته ریاضی فیزیک</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-tajrobi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <h3 data-editable="m2-tajrobi-title" style="font-size:18px; font-weight:800;">رشته تجربی</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس تخصصی رشته علوم تجربی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-ensani')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-ensani-title" style="font-size:18px; font-weight:800;">رشته انسانی</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس تخصصی رشته علوم انسانی</p>
                </div>
            </div>
        </section>
    `,

    // ====== رشته ریاضی ======
    'm2-riazi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                <span data-editable="m2-riazi-page-title">رشته ریاضی - انتخاب پایه</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">لطفاً پایه تحصیلی مورد نظر خود را انتخاب کنید:</p>
            <div class="drilldown-grid">
                <div class="drilldown-card" onclick="navigateTo('m2-p10-riazi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p10-riazi" style="font-size:18px; font-weight:800;">پایه دهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه دهم رشته ریاضی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-p11-riazi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p11-riazi" style="font-size:18px; font-weight:800;">پایه یازدهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه یازدهم رشته ریاضی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-p12-riazi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p12-riazi" style="font-size:18px; font-weight:800;">پایه دوازدهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه دوازدهم رشته ریاضی</p>
                </div>
            </div>
        </section>
    `,

    // ====== رشته تجربی ======
    'm2-tajrobi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                <span data-editable="m2-tajrobi-page-title">رشته تجربی - انتخاب پایه</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">لطفاً پایه تحصیلی مورد نظر خود را انتخاب کنید:</p>
            <div class="drilldown-grid">
                <div class="drilldown-card" onclick="navigateTo('m2-p10-tajrobi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p10-tajrobi" style="font-size:18px; font-weight:800;">پایه دهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه دهم رشته تجربی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-p11-tajrobi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p11-tajrobi" style="font-size:18px; font-weight:800;">پایه یازدهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه یازدهم رشته تجربی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-p12-tajrobi')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p12-tajrobi" style="font-size:18px; font-weight:800;">پایه دوازدهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه دوازدهم رشته تجربی</p>
                </div>
            </div>
        </section>
    `,

    // ====== رشته انسانی ======
    'm2-ensani': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m2-ensani-page-title">رشته انسانی - انتخاب پایه</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">لطفاً پایه تحصیلی مورد نظر خود را انتخاب کنید:</p>
            <div class="drilldown-grid">
                <div class="drilldown-card" onclick="navigateTo('m2-p10-ensani')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p10-ensani" style="font-size:18px; font-weight:800;">پایه دهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه دهم رشته انسانی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-p11-ensani')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p11-ensani" style="font-size:18px; font-weight:800;">پایه یازدهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه یازدهم رشته انسانی</p>
                </div>
                <div class="drilldown-card" onclick="navigateTo('m2-p12-ensani')">
                    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <h3 data-editable="m2-p12-ensani" style="font-size:18px; font-weight:800;">پایه دوازدهم</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">دروس پایه دوازدهم رشته انسانی</p>
                </div>
            </div>
        </section>
    `,

    // ====== پایه دهم انسانی ======
    'm2-p10-ensani': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m2-p10-ensani-title">پایه دهم انسانی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('فارسی', 'm2-p10-ensani-farsi', './assets/images/education-placeholder-04.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('علوم و فنون ادبی', 'm2-p10-ensani-uloom', './assets/images/education-placeholder-01.svg', '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p10-ensani-din', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('عربی', 'm2-p10-ensani-arabi', './assets/images/education-placeholder-03.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('ریاضی و آمار', 'm2-p10-ensani-riazi', './assets/images/education-placeholder-04.svg', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('جغرافیای ایران', 'm2-p10-ensani-joghrafia', './assets/images/education-placeholder-01.svg', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تاریخ', 'm2-p10-ensani-tarikh', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('جامعه شناسی', 'm2-p10-ensani-jame', './assets/images/education-placeholder-03.svg', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>')}
                ${subjectCard('اقتصاد', 'm2-p10-ensani-eghtesad', './assets/images/education-placeholder-04.svg', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('منطق', 'm2-p10-ensani-mantegh', './assets/images/education-placeholder-01.svg', '<circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4M12 8h.01"></path>')}
                ${subjectCard('انگلیسی', 'm2-p10-ensani-english', './assets/images/education-placeholder-02.svg', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
            </div>
        </section>
    `,

    // ====== پایه یازدهم انسانی ======
    'm2-p11-ensani': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m2-p11-ensani-title">پایه یازدهم انسانی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('فارسی', 'm2-p11-ensani-farsi', './assets/images/education-placeholder-04.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('علوم و فنون ادبی', 'm2-p11-ensani-uloom', './assets/images/education-placeholder-01.svg', '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p11-ensani-din', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('عربی', 'm2-p11-ensani-arabi', './assets/images/education-placeholder-03.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('ریاضی و آمار', 'm2-p11-ensani-riazi', './assets/images/education-placeholder-04.svg', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('جغرافیای ایران', 'm2-p11-ensani-joghrafia', './assets/images/education-placeholder-01.svg', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تاریخ', 'm2-p11-ensani-tarikh', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('جامعه شناسی', 'm2-p11-ensani-jame', './assets/images/education-placeholder-03.svg', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>')}
                ${subjectCard('اقتصاد', 'm2-p11-ensani-eghtesad', './assets/images/education-placeholder-04.svg', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('منطق', 'm2-p11-ensani-mantegh', './assets/images/education-placeholder-01.svg', '<circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4M12 8h.01"></path>')}
                ${subjectCard('فلسفه', 'm2-p11-ensani-falsafe', './assets/images/education-placeholder-01.svg', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('روان شناسی', 'm2-p11-ensani-ravan', './assets/images/education-placeholder-03.svg', '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.78-8.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p11-ensani-english', './assets/images/education-placeholder-02.svg', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
            </div>
        </section>
    `,

    // ====== پایه دوازدهم انسانی ======
    'm2-p12-ensani': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span data-editable="m2-p12-ensani-title">پایه دوازدهم انسانی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('فارسی', 'm2-p12-ensani-farsi', './assets/images/education-placeholder-04.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('علوم و فنون ادبی', 'm2-p12-ensani-uloom', './assets/images/education-placeholder-01.svg', '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p12-ensani-din', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('عربی', 'm2-p12-ensani-arabi', './assets/images/education-placeholder-03.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('ریاضی و آمار', 'm2-p12-ensani-riazi', './assets/images/education-placeholder-04.svg', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('جغرافیای ایران', 'm2-p12-ensani-joghrafia', './assets/images/education-placeholder-01.svg', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تاریخ', 'm2-p12-ensani-tarikh', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('جامعه شناسی', 'm2-p12-ensani-jame', './assets/images/education-placeholder-03.svg', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>')}
                ${subjectCard('اقتصاد', 'm2-p12-ensani-eghtesad', './assets/images/education-placeholder-04.svg', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('منطق', 'm2-p12-ensani-mantegh', './assets/images/education-placeholder-01.svg', '<circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4M12 8h.01"></path>')}
                ${subjectCard('فلسفه', 'm2-p12-ensani-falsafe', './assets/images/education-placeholder-01.svg', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('روان شناسی', 'm2-p12-ensani-ravan', './assets/images/education-placeholder-03.svg', '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.78-8.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>')}
                ${subjectCard('سلامت و بهداشت', 'm2-p12-ensani-salamat', './assets/images/education-placeholder-04.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p12-ensani-english', './assets/images/education-placeholder-02.svg', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
            </div>
        </section>
    `,

    // ====== پایه دهم تجربی ======
    'm2-p10-tajrobi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                <span data-editable="m2-p10-tajrobi-title">پایه دهم تجربی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('فارسی', 'm2-p10-tajrobi-farsi', './assets/images/education-placeholder-04.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p10-tajrobi-din', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('عربی', 'm2-p10-tajrobi-arabi', './assets/images/education-placeholder-03.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('شیمی', 'm2-p10-tajrobi-shimi', './assets/images/education-placeholder-01.svg', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('ریاضی', 'm2-p10-tajrobi-riazi', './assets/images/education-placeholder-04.svg', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('فیزیک', 'm2-p10-tajrobi-fizik', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('زیست', 'm2-p10-tajrobi-zist', './assets/images/education-placeholder-03.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('آزمایشگاه', 'm2-p10-tajrobi-azmayesh', './assets/images/education-placeholder-04.svg', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('جغرافیای ایران', 'm2-p10-tajrobi-joghrafia', './assets/images/education-placeholder-01.svg', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تعلیمات ادیان الهی', 'm2-p10-tajrobi-adyan', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p10-tajrobi-english', './assets/images/education-placeholder-02.svg', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
                ${subjectCard('تاریخ', 'm2-p10-tajrobi-tarikh', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
            </div>
        </section>
    `,

    // ====== پایه یازدهم تجربی ======
    'm2-p11-tajrobi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                <span data-editable="m2-p11-tajrobi-title">پایه یازدهم تجربی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('فارسی', 'm2-p11-tajrobi-farsi', './assets/images/education-placeholder-04.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p11-tajrobi-din', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('عربی', 'm2-p11-tajrobi-arabi', './assets/images/education-placeholder-03.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('شیمی', 'm2-p11-tajrobi-shimi', './assets/images/education-placeholder-01.svg', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('ریاضی', 'm2-p11-tajrobi-riazi', './assets/images/education-placeholder-04.svg', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('فیزیک', 'm2-p11-tajrobi-fizik', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('زیست', 'm2-p11-tajrobi-zist', './assets/images/education-placeholder-03.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('آزمایشگاه', 'm2-p11-tajrobi-azmayesh', './assets/images/education-placeholder-04.svg', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('جغرافیای ایران', 'm2-p11-tajrobi-joghrafia', './assets/images/education-placeholder-01.svg', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تعلیمات ادیان الهی', 'm2-p11-tajrobi-adyan', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p11-tajrobi-english', './assets/images/education-placeholder-02.svg', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
                ${subjectCard('تاریخ', 'm2-p11-tajrobi-tarikh', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('زمین شناسی', 'm2-p11-tajrobi-zamin', './assets/images/education-placeholder-01.svg', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('انسان و محیط زیست', 'm2-p11-tajrobi-mohit', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
            </div>
        </section>
    `,

    // ====== پایه دوازدهم تجربی ======
    'm2-p12-tajrobi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                <span data-editable="m2-p12-tajrobi-title">پایه دوازدهم تجربی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('فارسی', 'm2-p12-tajrobi-farsi', './assets/images/education-placeholder-04.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p12-tajrobi-din', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('عربی', 'm2-p12-tajrobi-arabi', './assets/images/education-placeholder-03.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('شیمی', 'm2-p12-tajrobi-shimi', './assets/images/education-placeholder-01.svg', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('ریاضی', 'm2-p12-tajrobi-riazi', './assets/images/education-placeholder-04.svg', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('فیزیک', 'm2-p12-tajrobi-fizik', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('زیست', 'm2-p12-tajrobi-zist', './assets/images/education-placeholder-03.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('آزمایشگاه', 'm2-p12-tajrobi-azmayesh', './assets/images/education-placeholder-04.svg', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('جغرافیای ایران', 'm2-p12-tajrobi-joghrafia', './assets/images/education-placeholder-01.svg', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تعلیمات ادیان الهی', 'm2-p12-tajrobi-adyan', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p12-tajrobi-english', './assets/images/education-placeholder-02.svg', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
                ${subjectCard('تاریخ', 'm2-p12-tajrobi-tarikh', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('زمین شناسی', 'm2-p12-tajrobi-zamin', './assets/images/education-placeholder-01.svg', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('انسان و محیط زیست', 'm2-p12-tajrobi-mohit', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('سلامت و بهداشت', 'm2-p12-tajrobi-salamat', './assets/images/education-placeholder-04.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
            </div>
        </section>
    `,

    // ====== پایه دهم ریاضی ======
    'm2-p10-riazi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                <span data-editable="m2-p10-riazi-title">پایه دهم ریاضی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('ریاضی', 'm2-p10-riazi-riazi', './assets/images/education-placeholder-04.svg', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('فیزیک', 'm2-p10-riazi-fizik', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('شیمی', 'm2-p10-riazi-shimi', './assets/images/education-placeholder-01.svg', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('آزمایشگاه', 'm2-p10-riazi-azmayesh', './assets/images/education-placeholder-04.svg', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('هندسه', 'm2-p10-riazi-hendese', './assets/images/education-placeholder-01.svg', '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>')}
                ${subjectCard('فارسی', 'm2-p10-riazi-farsi', './assets/images/education-placeholder-04.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p10-riazi-din', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p10-riazi-english', './assets/images/education-placeholder-02.svg', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
                ${subjectCard('عربی', 'm2-p10-riazi-arabi', './assets/images/education-placeholder-03.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('جغرافیا', 'm2-p10-riazi-joghrafia', './assets/images/education-placeholder-01.svg', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
            </div>
        </section>
    `,

    // ====== پایه یازدهم ریاضی ======
    'm2-p11-riazi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                <span data-editable="m2-p11-riazi-title">پایه یازدهم ریاضی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('ریاضی', 'm2-p11-riazi-riazi', './assets/images/education-placeholder-04.svg', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('فیزیک', 'm2-p11-riazi-fizik', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('شیمی', 'm2-p11-riazi-shimi', './assets/images/education-placeholder-01.svg', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('آزمایشگاه', 'm2-p11-riazi-azmayesh', './assets/images/education-placeholder-04.svg', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('هندسه', 'm2-p11-riazi-hendese', './assets/images/education-placeholder-01.svg', '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>')}
                ${subjectCard('فارسی', 'm2-p11-riazi-farsi', './assets/images/education-placeholder-04.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p11-riazi-din', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p11-riazi-english', './assets/images/education-placeholder-02.svg', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
                ${subjectCard('عربی', 'm2-p11-riazi-arabi', './assets/images/education-placeholder-03.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('جغرافیا', 'm2-p11-riazi-joghrafia', './assets/images/education-placeholder-01.svg', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('حسابان', 'm2-p11-riazi-hesaban', './assets/images/education-placeholder-04.svg', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('آمار و احتمال', 'm2-p11-riazi-amar', './assets/images/education-placeholder-03.svg', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('زمین شناسی', 'm2-p11-riazi-zamin', './assets/images/education-placeholder-01.svg', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تاریخ', 'm2-p11-riazi-tarikh', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('انسان و محیط زیست', 'm2-p11-riazi-mohit', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
            </div>
        </section>
    `,

    // ====== پایه دوازدهم ریاضی ======
    'm2-p12-riazi': `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                <span data-editable="m2-p12-riazi-title">پایه دوازدهم ریاضی - انتخاب درس</span>
            </h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:20px; text-align:center;">روی هر درس کلیک کنید:</p>
            <div class="services-grid atrak-grade-subject-grid">
                ${subjectCard('ریاضی', 'm2-p12-riazi-riazi', './assets/images/education-placeholder-04.svg', '<line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>')}
                ${subjectCard('فیزیک', 'm2-p12-riazi-fizik', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>')}
                ${subjectCard('شیمی', 'm2-p12-riazi-shimi', './assets/images/education-placeholder-01.svg', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('آزمایشگاه', 'm2-p12-riazi-azmayesh', './assets/images/education-placeholder-04.svg', '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>')}
                ${subjectCard('هندسه', 'm2-p12-riazi-hendese', './assets/images/education-placeholder-01.svg', '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>')}
                ${subjectCard('فارسی', 'm2-p12-riazi-farsi', './assets/images/education-placeholder-04.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('دین و زندگی', 'm2-p12-riazi-din', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('انگلیسی', 'm2-p12-riazi-english', './assets/images/education-placeholder-02.svg', '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>')}
                ${subjectCard('عربی', 'm2-p12-riazi-arabi', './assets/images/education-placeholder-03.svg', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>')}
                ${subjectCard('جغرافیا', 'm2-p12-riazi-joghrafia', './assets/images/education-placeholder-01.svg', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('حسابان', 'm2-p12-riazi-hesaban', './assets/images/education-placeholder-04.svg', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('آمار و احتمال', 'm2-p12-riazi-amar', './assets/images/education-placeholder-03.svg', '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>')}
                ${subjectCard('زمین شناسی', 'm2-p12-riazi-zamin', './assets/images/education-placeholder-01.svg', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>')}
                ${subjectCard('تاریخ', 'm2-p12-riazi-tarikh', './assets/images/education-placeholder-02.svg', '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>')}
                ${subjectCard('انسان و محیط زیست', 'm2-p12-riazi-mohit', './assets/images/education-placeholder-02.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
                ${subjectCard('ریاضیات گسسته', 'm2-p12-riazi-gosaste', './assets/images/education-placeholder-04.svg', '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>')}
                ${subjectCard('هویت اجتماعی', 'm2-p12-riazi-hoviat', './assets/images/education-placeholder-03.svg', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>')}
                ${subjectCard('سلامت و بهداشت', 'm2-p12-riazi-salamat', './assets/images/education-placeholder-04.svg', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>')}
            </div>
        </section>
    `,

    // ====== سایر صفحات (همان قبلی) ======
    'lms-kardanesh': `
        <section class="glass-card fade-in-up" style="text-align:center; padding:40px 20px;">
            <h2 class="card-title" style="justify-content:center; margin-top:15px;">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                <span data-editable="kardanesh-title">شاخه کاردانش و مهارت‌آموزی</span>
            </h2>
            <p data-editable="kardanesh-sub" style="font-size:18px; color:#ef4444; font-weight:700; margin:20px 0;">این صفحه به‌زودی فعال می‌شود</p>
            <p data-editable="kardanesh-desc" style="font-size:14px; color:var(--text-muted);">پس از فعال‌شدن این بخش، اطلاعات دوره‌ها، منابع آموزشی و پروژه‌های مهارت‌آموزی در همین صفحه در دسترس خواهد بود.</p>
        </section>
    `
});

;
