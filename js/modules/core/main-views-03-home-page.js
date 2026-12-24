/* js/main-views-03-home-page.js */
/* Page-view templates extracted from main.js in their original order. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
window.__ATRAK_VIEWS_MODULE_PARTS.push({
honors: `
<section class="atrak-honors-page">

    <div class="atrak-honors-page-header">
        <h1>افتخارآفرینان مدرسه آموزش از راه دور اترک</h1>
        <p>دانش‌آموزان افتخارآفرین مدرسه اترک</p>
    </div>

    <div class="atrak-honors-admin-box" id="atrakHonorsAdminBox">
        <button
            type="button"
            class="atrak-honors-add-btn"
            onclick="openAtrakHonorAdmin()"
            id="atrakHonorsAddButton"
        >
            افزودن افتخارآفرین
        </button>
    </div>

    <div
        id="atrakHonorsPageGrid"
        class="atrak-honors-grid"
    ></div>

</section>
`,
    home: `

        <!-- هیروی اصلی صفحه خانه؛ بخش مستقل از معرفی مدرسه -->
        <section class="atrak-hero" id="atrakHero" aria-labelledby="atrakHeroTitle">
            <div class="atrak-hero-ambient" aria-hidden="true">
                <span class="atrak-ambient-orb orb-one"></span>
                <span class="atrak-ambient-orb orb-two"></span>
                <span class="atrak-ambient-grid"></span>
            </div>

            <div class="atrak-hero-content">
                <div class="atrak-hero-copy">
                    <div class="atrak-hero-eyebrow"><span class="atrak-eyebrow-dot"></span> آموزش از راه دور، با همراهی اترک</div>
                    <div class="atrak-quality-note" aria-label="شاخص کیفیت آموزشی">
                      <svg viewBox="0 0 36 30" aria-hidden="true"><path d="M2 27H34" stroke="#d1a4bc" stroke-width="1.4"/><rect x="4" y="17" width="5" height="10" rx="1.5" fill="#f9a8d4"/><rect x="13" y="12" width="5" height="15" rx="1.5" fill="#f472b6"/><rect x="22" y="6" width="5" height="21" rx="1.5" fill="#db2777"/><path d="m3 15 9-4 7 1 11-9" fill="none" stroke="#9333ea" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 3h5v5" fill="none" stroke="#9333ea" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                      <span><strong>آموزش از راه دور</strong>، منابع درسی و همراهی آموزشی در یک مسیر منظم</span>
                    </div>
                    <h1 id="atrakHeroTitle" data-editable="hero-main-title">مدرسه اترک؛ <span>آموزش از راه دور در بجنورد</span></h1>
                    <p class="atrak-hero-lead" data-editable="hero-main-subtitle">از انتخاب پایه و مسیر آموزشی تا یادگیری آنلاین و دریافت مدرک رسمی؛ اترک در هر قدم همراه شماست.</p>
                    <div class="atrak-hero-actions">
                        <button class="atrak-hero-primary" type="button" onclick="navigateTo('maghta')">
                            انتخاب مسیر تحصیلی
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                        </button>
                        <button class="atrak-hero-secondary" type="button" onclick="navigateTo('online-school')">آشنایی با مدرسه</button>
                        <button class="atrak-hero-secondary atrak-hero-store-btn" type="button" onclick="navigateTo('store')" aria-label="ورود به فروشگاه اشتراک‌های اترک">
                            فروشگاه اشتراک‌ها
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h2l2.2 10.1a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 1.9-1.4L21 9H8"/><circle cx="10.5" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>
                        </button>
                        <button class="atrak-hero-secondary atrak-hero-support-btn" type="button" onclick="navigateTo('support-center')" aria-label="ارتباط با پشتیبانی اترک">
                            ارتباط با پشتیبانی
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/><path d="M8.5 12h7M12 8.5v7"/></svg>
                        </button>
                    </div>
                    <div class="atrak-hero-trust-row">
                        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 7.7 7.5 9.5 4.3-1.8 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m8.5 12 2.2 2.2 4.8-4.8"/></svg> مدرک رسمی آموزش‌وپرورش</span>
                        <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 8h10M7 11h6"/></svg> دسترسی به آموزش مجازی</span>
                    </div>
                </div>

                <div class="atrak-hero-visual" aria-label="معرفی مدرسه اترک">
                    <div class="atrak-hero-visual-glow" aria-hidden="true"></div>
                    <div class="atrak-hero-emblem-wrap">
                        <span class="atrak-emblem-ring ring-a" aria-hidden="true"></span>
                        <span class="atrak-emblem-ring ring-b" aria-hidden="true"></span>
                        <div class="atrak-hero-emblem"><img src="./assets/images/55dec40a3a06df82.webp" alt="نشان مدرسه آموزش از راه دور اترک" width="512" height="512" decoding="async" loading="eager" fetchpriority="high"></div>
                    </div>
                    <span class="atrak-visual-spark spark-one" aria-hidden="true">✦</span>
                    <span class="atrak-visual-spark spark-two" aria-hidden="true">✧</span>
                </div>
            </div>

            <div class="atrak-hero-stats atrak-stats-premium" aria-label="آمار واقعی سامانه آموزشی اترک">
                <article class="atrak-stat-card stat-resources premium-stat stat-pulse">
                    <span class="atrak-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/><path d="m7 7 10 10M11 7l6 6M7 11l6 6"/></svg></span>
                    <div class="atrak-stat-copy"><div class="atrak-stat-value"><span data-count="33">۳۳</span></div><div class="atrak-stat-title">پیوند منبع آموزشی</div><div class="atrak-stat-detail">منابع برای یادگیری بیشتر</div></div>
                    <span class="stat-orbit" aria-hidden="true"></span>
                </article>
                <article class="atrak-stat-card stat-videos premium-stat stat-play">
                    <span class="atrak-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m8 5 12 7-12 7z"/></svg></span>
                    <div class="atrak-stat-copy"><div class="atrak-stat-value"><span data-count="24">۲۴</span></div><div class="atrak-stat-title">پیوند ویدیویی</div><div class="atrak-stat-detail">یادگیری با محتوای دیداری</div></div>
                    <span class="stat-orbit" aria-hidden="true"></span>
                </article>
                <article class="atrak-stat-card stat-map premium-stat stat-scan">
                    <span class="atrak-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg></span>
                    <div class="atrak-stat-copy"><div class="atrak-stat-value"><span data-count="1258">۱۲۵۸</span></div><div class="atrak-stat-title">بخش در نقشه آموزشی</div><div class="atrak-stat-detail">ساختار منظم محتوای آموزشی</div></div>
                    <span class="stat-orbit" aria-hidden="true"></span>
                </article>
                <article class="atrak-stat-card stat-books premium-stat stat-stack">
                    <span class="atrak-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 3h14v18H5z"/><path d="M8 7h8M8 11h8M8 15h8"/></svg></span>
                    <div class="atrak-stat-copy"><div class="atrak-stat-value"><span data-count="124">۱۲۴</span></div><div class="atrak-stat-title">کتاب و درس تعریف‌شده</div><div class="atrak-stat-detail">کتاب‌ها و درس‌های سامانه</div></div>
                    <span class="stat-orbit" aria-hidden="true"></span>
                </article>
                <article class="atrak-stat-card stat-paths premium-stat stat-diamond">
                    <span class="atrak-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 3 9 9-9 9-9-9z"/><circle cx="12" cy="12" r="2"/></svg></span>
                    <div class="atrak-stat-copy"><div class="atrak-stat-value"><span data-count="3">۳</span></div><div class="atrak-stat-title">مسیر آموزشی</div><div class="atrak-stat-detail">مسیر متناسب با نیاز شما</div></div>
                    <span class="stat-orbit" aria-hidden="true"></span>
                </article>
                <article class="atrak-stat-card stat-grades premium-stat stat-home">
                    <span class="atrak-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m3 11 9-8 9 8"/><path d="M5 10v11h14V10M9 21v-7h6v7"/></svg></span>
                    <div class="atrak-stat-copy"><div class="atrak-stat-value"><span data-count="6">۶</span></div><div class="atrak-stat-title">پایه تحصیلی</div><div class="atrak-stat-detail">از هفتم تا دوازدهم</div></div>
                    <span class="stat-orbit" aria-hidden="true"></span>
                </article>
            </div>
            <div class="atrak-hero-scroll-hint" aria-hidden="true"><span></span> برای ادامه، یک‌بار اسکرول کنید</div>
        </section>

        <section class="glass-card fade-in-up atrak-home-intro">
            <div class="grid-2col">
                <div>
                    <h2 class="card-title">
                        <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                        <span data-editable="intro-title">معرفی مدرسه آموزش از راه دور اترک</span>
                    </h2>
                    <p data-editable="intro-text" style="text-align:justify; font-size:15px; line-height:2;">
                        این آموزشگاه معتبر، اولین مدرسه از راه دور در کل خراسان شمالی مجهز به سامانه <strong>LMS</strong> است و این مدرسه مخصوص افرادی است که مایل به ادامه تحصیل هستند و ما در آنجا مدرک رسمی دیپلم از طرف آموزش و پرورش به شما می‌دهیم. این مدرسه، نقش بسزایی در توسعه علمی، فرهنگی و آموزشی داشته که علاوه بر تربیت دانش‌آموزان در جهت کسب مهارت یادگیری به‌صورت مجازی، همواره در زمینه حرکت‌های نوین آموزشی پیش‌قدم بوده است. این مجموعه با تیم آموزشی و پشتیبان تحصیلی در کلیه مقاطع فعالیت می‌کند و از وجوه متمایزی نسبت به دیگر مراکز آموزشی برخوردار است.
                    </p>
                    <a class="intro-online-school-link" href="#online-school" onclick="event.preventDefault(); navigateTo('online-school');" aria-label="آشنایی با مدرسه آنلاین">
                        <span>آشنایی با مدرسه آنلاین</span>
                        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H5M12 19l-7-7 7-7"></path></svg>
                    </a>
                </div>
                <div class="img-frame-container" id="frame-intro">
                    <img src="${defaultImages.intro}" class="zoom-img" alt="تصویر کتاب‌های آموزشی برای معرفی مدرسه اترک" id="img-intro" decoding="async" loading="eager" fetchpriority="high">
                    <div class="img-upload-overlay" onclick="triggerImageUpload('img-intro')">تعویض عکس</div>
                </div>
            </div>
        </section>

<!-- چهار کارت خدمات ویژه زیر بخش معرفی مدرسه -->
<div class="four-feature-cards" aria-label="امکانات و خدمات مدرسه">
    <!-- مشاوره رایگان -->
    <article class="four-feature-card">
        <svg class="topic-icon-svg four-feature-icon" viewBox="0 0 24 24" role="img" aria-label="گفت‌وگو و مشاوره" focusable="false">
            <path d="M20.5 11.2a7.7 7.7 0 0 1-8.1 7.7 8.5 8.5 0 0 1-3.4-.7L4 20l1.3-4.3a7.5 7.5 0 1 1 15.2-4.5Z"></path>
            <path class="icon-accent" d="M8 10h8M8 13.5h5" />
            <path d="M17.7 4.4v2.4M16.5 5.6h2.4" />
        </svg>
        <h3 data-editable="feature-box-1-title">مشاوره رایگان</h3>
        <div class="four-feature-divider" aria-hidden="true"></div>
        <p data-editable="feature-box-1-text">برای انتخاب مسیر تحصیلی و پاسخ به پرسش‌ها، از راهنمایی مشاوران مدرسه بهره‌مند شوید.</p>
    </article>

    <!-- کتابخانه مجهز -->
    <article class="four-feature-card">
        <svg class="topic-icon-svg four-feature-icon" viewBox="0 0 24 24" role="img" aria-label="کتابخانه و منابع" focusable="false">
            <path d="M3.5 5.2c3.2-.9 5.9-.4 8.5 1.4v13c-2.6-1.8-5.3-2.3-8.5-1.4z"></path>
            <path d="M20.5 5.2c-3.2-.9-5.9-.4-8.5 1.4v13c2.6-1.8 5.3-2.3 8.5-1.4z"></path>
            <path class="icon-accent" d="M6.5 9.2c1.4-.2 2.7 0 3.8.7M6.5 12.3c1.4-.2 2.7 0 3.8.7M17.5 9.2c-1.4-.2-2.7 0-3.8.7M17.5 12.3c-1.4-.2-2.7 0-3.8.7" />
        </svg>
        <h3 data-editable="feature-box-2-title">کتابخانه مجهز</h3>
        <div class="four-feature-divider" aria-hidden="true"></div>
        <p data-editable="feature-box-2-text">به منابع و محتوای آموزشی موردنیاز برای مطالعه و یادگیری آسان‌تر دسترسی داشته باشید.</p>
    </article>

    <!-- تجهیزات جدید -->
    <article class="four-feature-card">
        <svg class="topic-icon-svg four-feature-icon" viewBox="0 0 24 24" role="img" aria-label="تجهیزات آموزشی" focusable="false">
            <rect x="2.5" y="4" width="15.5" height="11.5" rx="1.8"></rect>
            <path d="M8 15.5v3M5.5 20h9.5M12 18.5h-4" />
            <path class="icon-accent" d="m19.2 3 .8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8zM19.2 11v3M17.7 12.5h3" />
        </svg>
        <h3 data-editable="feature-box-3-title">تجهیزات جدید</h3>
        <div class="four-feature-divider" aria-hidden="true"></div>
        <p data-editable="feature-box-3-text">امکانات و ابزارهای آموزشی به‌روز، یادگیری و استفاده از خدمات مدرسه را آسان‌تر می‌کند.</p>
    </article>

    <!-- اتاق کامپیوتر -->
    <article class="four-feature-card">
        <svg class="topic-icon-svg four-feature-icon" viewBox="0 0 24 24" role="img" aria-label="اتاق رایانه" focusable="false">
            <rect x="2.5" y="3.5" width="13" height="10" rx="1.8"></rect>
            <path d="M7 13.5v3M4.5 18h9M9.5 16.5h-5" />
            <rect x="17.5" y="8" width="4" height="8" rx="1" />
            <path class="icon-accent" d="M5.5 6.5h7M5.5 9.5h4M19.5 10.5v3" />
        </svg>
        <h3 data-editable="feature-box-4-title">اتاق کامپیوتر</h3>
        <div class="four-feature-divider" aria-hidden="true"></div>
        <p data-editable="feature-box-4-text">فضایی برای دسترسی به رایانه و استفاده از ابزارهای دیجیتال در مسیر یادگیری.</p>
    </article>
</div>

        <section class="glass-card fade-in-up atrak-announcements-shell" style="padding:15px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; padding:0 10px;">
                <h3 style="font-size:17px; font-weight:800; color:var(--primary-purple); display:flex; align-items:center; gap:6px;">
                    <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                    <span data-editable="carousel-header-title">جدیدترین اطلاعیه‌ها و برنامه‌ها</span>
                </h3>
                <span style="font-size:12px; color:var(--text-muted); display:flex; align-items:center; gap:4px;">
                    <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <span data-editable="carousel-header-sub">به‌روزرسانی روزانه مدرسه</span>
                </span>
            </div>
            <div class="carousel-container" id="announcementsCarousel">
                <div class="carousel-track" id="carouselTrack">
                    <div class="carousel-slide">
                        <img src="${defaultImages.slide1}" alt="اطلاعیه ۱" id="img-slide-1" decoding="async" loading="eager">
                        <div class="img-upload-overlay" onclick="triggerImageUpload('img-slide-1')">تعویض تصویر/ویدیو</div>
                    </div>
                    <div class="carousel-slide">
                        <img src="${defaultImages.slide2}" alt="اطلاعیه ۲" id="img-slide-2" decoding="async" loading="lazy">
                        <div class="img-upload-overlay" onclick="triggerImageUpload('img-slide-2')">تعویض تصویر/ویدیو</div>
                    </div>
                    <div class="carousel-slide">
                        <img src="${defaultImages.slide3}" alt="اطلاعیه ۳" id="img-slide-3" decoding="async" loading="lazy">
                        <div class="img-upload-overlay" onclick="triggerImageUpload('img-slide-3')">تعویض تصویر/ویدیو</div>
                    </div>
                    <div class="carousel-slide">
                        <img src="${defaultImages.slide4}" alt="اطلاعیه ۴" id="img-slide-4" decoding="async" loading="lazy">
                        <div class="img-upload-overlay" onclick="triggerImageUpload('img-slide-4')">تعویض تصویر/ویدیو</div>
                    </div>
                    <div class="carousel-slide">
                        <img src="${defaultImages.slide5}" alt="اطلاعیه ۵" id="img-slide-5" decoding="async" loading="lazy">
                        <div class="img-upload-overlay" onclick="triggerImageUpload('img-slide-5')">تعویض تصویر/ویدیو</div>
                    </div>
                </div>
                <button class="carousel-btn prev" aria-label="اسلاید قبلی" onclick="moveCarousel(-1)" type="button">❮</button>
                <button class="carousel-btn next" aria-label="اسلاید بعدی" onclick="moveCarousel(1)" type="button">❯</button>
                <div class="carousel-dots" id="carouselDots">
                    <span class="dot active" onclick="setSlide(0)" role="button" aria-label="نمایش اطلاعیه ۱" tabindex="0"></span>
                    <span class="dot" onclick="setSlide(1)" role="button" aria-label="نمایش اطلاعیه ۲" tabindex="0"></span>
                    <span class="dot" onclick="setSlide(2)" role="button" aria-label="نمایش اطلاعیه ۳" tabindex="0"></span>
                    <span class="dot" onclick="setSlide(3)" role="button" aria-label="نمایش اطلاعیه ۴" tabindex="0"></span>
                    <span class="dot" onclick="setSlide(4)" role="button" aria-label="نمایش اطلاعیه ۵" tabindex="0"></span>
                </div>
            </div>
        </section>

        
<!-- ATRAK v1069.27 — چرا اترک؟ چیدمان متوازن -->
<section class="atrak-finalwhy" aria-labelledby="atrakFinalWhyTitle" dir="rtl">
  <div class="atrak-finalwhy__inner">
    <div class="atrak-finalwhy__art" aria-label="دانش‌آموز در حال یادگیری با تبلت">
      <img class="atrak-finalwhy__blob" src="./assets/images/e03ef81821617e16.webp" alt="" aria-hidden="true" width="611" height="538" decoding="async" loading="lazy">
      <span class="atrak-finalwhy__ground" aria-hidden="true"></span>
      <img class="atrak-finalwhy__mascot" src="./assets/images/bdadc6f8703c7a2c.webp" alt="دانش‌آموز دختر در حال یادگیری با تبلت" width="766" height="1536" decoding="async" loading="lazy">
      <span class="atrak-finalwhy__art-label" aria-hidden="true">LEARN · GROW · SUCCEED</span>
    </div>

    <div class="atrak-finalwhy__content">
      <div class="atrak-finalwhy__eyebrow"><span></span> ATRAK · LEARN & GROW</div>
      <h2 id="atrakFinalWhyTitle">چرا اترک؟</h2>
      <p class="atrak-finalwhy__intro">در اترک، آموزش مجازی فقط شروع مسیر است؛ از یادگیری و پیگیری آموزشی تا پشتیبانی و دریافت مدرک رسمی، خدمات موردنیاز دانش‌آموز در یک مجموعه کنار هم قرار گرفته‌اند.</p>

      <div class="atrak-finalwhy__features" aria-label="خدمات اصلی اترک">
        <a class="atrak-finalwhy__feature" href="#virtual-edu" onclick="navigateTo('virtual-edu'); return false;">
          <span class="atrak-finalwhy__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M8 9h8M8 12h5"/></svg>
          </span>
          <span class="atrak-finalwhy__feature-copy">
            <strong>آموزش مجازی</strong>
            <small>کلاس‌ها و محتوای آموزشی، در دسترس از هرجا</small>
          </span>
          <span class="atrak-finalwhy__chevron" aria-hidden="true">↗</span>
        </a>

        <a class="atrak-finalwhy__feature" href="#monitoring" onclick="navigateTo('monitoring'); return false;">
          <span class="atrak-finalwhy__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 6-7"/><path d="M16 6h4v4"/></svg>
          </span>
          <span class="atrak-finalwhy__feature-copy">
            <strong>نظارت مستمر آموزشی</strong>
            <small>پیگیری روند تحصیل و ارزیابی پیشرفت دانش‌آموز</small>
          </span>
          <span class="atrak-finalwhy__chevron" aria-hidden="true">↗</span>
        </a>

        <a class="atrak-finalwhy__feature" href="#support" onclick="navigateTo('support'); return false;">
          <span class="atrak-finalwhy__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z"/><path d="M8 10h8M8 13h5"/></svg>
          </span>
          <span class="atrak-finalwhy__feature-copy">
            <strong>پشتیبان آموزشی</strong>
            <small>همراهی و پاسخ‌گویی در مسیر یادگیری</small>
          </span>
          <span class="atrak-finalwhy__chevron" aria-hidden="true">↗</span>
        </a>

        <a class="atrak-finalwhy__feature" href="#certificate" onclick="navigateTo('certificate'); return false;">
          <span class="atrak-finalwhy__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="5.5"/><path d="m8.5 12.5-1 9 4.5-2.7 4.5 2.7-1-9"/></svg>
          </span>
          <span class="atrak-finalwhy__feature-copy">
            <strong>صدور مدرک رسمی</strong>
            <small>مدرک آموزش‌وپرورش پس از تکمیل شرایط تحصیلی</small>
          </span>
          <span class="atrak-finalwhy__chevron" aria-hidden="true">↗</span>
        </a>
      </div>

      <div class="atrak-finalwhy__footer">
        <span>همراه شما، از یادگیری تا موفقیت</span>
        <span class="atrak-finalwhy__signature">ATRAK <i></i> LEARN & GROW</span>
      </div>
    </div>
  </div>
</section>
<!-- پایان بخش چرا اترک -->

<!-- =====================================================
     نوار سرتاسری افتخارآفرینان مدرسه آموزش از راه دور اترک
     ===================================================== -->
<section class="atrak-honors-home" aria-labelledby="atrakHonorsRibbonTitle">
    <div class="atrak-honors-ribbon">
        <div class="atrak-honors-ribbon-top">
            <div class="atrak-honors-ribbon-brand">
                <img
                    class="atrak-honors-ribbon-emblem"
                    src="./assets/images/1ee51e898fa06eb8.webp"
                    alt="نشان مدال و کلاه فارغ‌التحصیلی افتخارآفرینان اترک"
                    width="116"
                    height="116"
                    loading="lazy"
                    decoding="async"
                />
                <div class="atrak-honors-ribbon-copy">
                    <span class="atrak-honors-ribbon-kicker">ATRAK  ·  HONORS</span>
                    <h2 id="atrakHonorsRibbonTitle">افتخارآفرینان اترک</h2>
                    <p>نام‌هایی که با تلاش و پشتکار، به افتخار مدرسه تبدیل شده‌اند</p>
                </div>
            </div>

            <div class="atrak-honors-ribbon-actions">
                <div class="atrak-honors-ribbon-count" aria-live="polite">
                    <strong id="atrakHonorsTotalCount">۰</strong>
                    <span>افتخار ثبت‌شده</span>
                </div>
                <div class="atrak-honors-admin-box" id="atrakHonorsAdminBox">
                    <button type="button" class="atrak-honors-add-btn" onclick="openAtrakHonorAdmin()">
                        <span aria-hidden="true">＋</span>
                        افزودن افتخار
                    </button>
                </div>
                <button type="button" class="atrak-honors-more" onclick="navigateTo('honors')">
                    مشاهده همه افتخارها
                    <span aria-hidden="true">←</span>
                </button>
            </div>
        </div>

        <div class="atrak-honors-ribbon-lane">
            <div class="atrak-honors-ribbon-lane-label">
                <span class="atrak-honors-live-dot" aria-hidden="true"></span>
                <span>افتخارهای ثبت‌شده مدرسه</span>
            </div>
            <div id="atrakHonorsHomeGrid" class="atrak-honors-grid" aria-label="نوار افتخارآفرینان"></div>
        </div>
    </div>
</section>
                <!-- Atrak home: complete virtual-learning overview before services -->
        <section class="atrak-home-learning-overview" aria-labelledby="atrakHomeLearningTitle">
            <div class="atrak-home-learning-head">
                <div class="atrak-home-learning-heading">
                    <span class="atrak-home-learning-kicker"><span aria-hidden="true"></span> فضای یادگیری یکپارچه اترک</span>
                    <h2 id="atrakHomeLearningTitle" data-editable="home-virtual-overview-title">تمام امکانات آموزش مجازی، در یک مسیر</h2>
                    <p data-editable="home-virtual-overview-subtitle">از حضور در کلاس و دسترسی به منابع تا تمرین، آزمایش، سنجش و پشتیبانی؛ ابزارهای موردنیاز دانش‌آموز در محیط آموزش مجازی اترک کنار هم قرار گرفته‌اند.</p>
                </div>
                <button class="atrak-home-learning-more" type="button" onclick="navigateTo('virtual-edu')">
                    آشنایی با آموزش مجازی
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                </button>
            </div>

            <div class="atrak-home-learning-grid">
                <article class="atrak-home-learning-group">
                    <div class="atrak-home-learning-group-head">
                        <span class="atrak-home-learning-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 8h10M7 11h6"/></svg>
                        </span>
                        <div><h3 data-editable="home-virtual-group-classes">کلاس و منابع درسی</h3><p>یادگیری و دسترسی منظم به محتوای هر درس</p></div>
                    </div>
                    <ul>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="3" y="4.5" width="18" height="12.5" rx="2"/><path d="M8 21h8M12 17v4M10 9l2 2 3-3"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-classes-title">کلاس‌های آنلاین و آفلاین</strong><span data-editable="home-virtual-feature-classes-desc">شرکت در کلاس‌ها و دسترسی به محتوای آموزشی ارائه‌شده.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10.5h6"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-library-title">کتابخانهٔ اختصاصی هر درس</strong><span data-editable="home-virtual-feature-library-desc">جزوه‌ها، متن کتاب و پرسش‌های همان درس.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v18H7.5A2.5 2.5 0 0 1 5 17.5z"/><path d="M5 17.5A2.5 2.5 0 0 1 7.5 15H20M9 6h7M9 9.5h5"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-resources-title">منابع و کتاب‌های درسی</strong><span data-editable="home-virtual-feature-resources-desc">دسترسی به فایل‌ها و منابع آموزشی ثبت‌شدهٔ مدرسه.</span></div></li>
                    </ul>
                </article>

                <article class="atrak-home-learning-group">
                    <div class="atrak-home-learning-group-head">
                        <span class="atrak-home-learning-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24"><path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M7 8h10M7 12h7M7 16h5"/><path d="m16.5 15.5 1.5 1.5 3-3"/></svg>
                        </span>
                        <div><h3 data-editable="home-virtual-group-exams">تمرین و ارزیابی</h3><p>برای تمرین هدفمند و سنجش آموخته‌ها</p></div>
                    </div>
                    <ul>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h4M8 16h3"/><circle cx="17" cy="16" r="2.2"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-exam-title">بانک سؤال</strong><span data-editable="home-virtual-feature-exam-desc">تمرین‌های درس‌به‌درس و موضوعی برای مرور و تسلط.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h2M14 11l1.5 1.5L18 10M9 16h6"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-exam-builder-title">آزمون‌ساز</strong><span data-editable="home-virtual-feature-exam-builder-desc">آزمون‌های مبحثی و جامع برای سنجش آموخته‌ها.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M5 5h14M5 10h8M5 15h7M5 20h8"/><path d="m15 15 2 2 4-5"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-exam-answer-title">پاسخ‌نامه و مرور</strong><span data-editable="home-virtual-feature-exam-answer-desc">بررسی پاسخ‌ها و مرور نکته‌های هر آزمون.</span></div></li>
                    </ul>
                </article>

                <article class="atrak-home-learning-group">
                    <div class="atrak-home-learning-group-head">
                        <span class="atrak-home-learning-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/><path d="M8 7h8M8 11h5"/><path d="m9 15 2 2 4-4"/></svg>
                        </span>
                        <div><h3 data-editable="home-virtual-group-tools">ابزارهای علمی و محاسباتی</h3><p>ابزارهای تعاملی برای فهم بهتر مفاهیم</p></div>
                    </div>
                    <ul>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M9 3h6M10 3v6l-5.5 9.2A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.8L14 9V3"/><path d="M8 15h8M10 12h4"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-lab-title">آزمایشگاه سه‌بعدی</strong><span data-editable="home-virtual-feature-lab-desc">محیطی تعاملی برای مشاهده و تجربهٔ مفاهیم علمی.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M4 19V5M4 19h17"/><path d="m7 15 4-5 3 2 5-7"/><circle cx="7" cy="15" r="1"/><circle cx="11" cy="10" r="1"/><circle cx="14" cy="12" r="1"/><circle cx="19" cy="5" r="1"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-math-title">استودیوی ریاضی</strong><span data-editable="home-virtual-feature-math-desc">ابزارهای آمار، نمودار، معادله، ماتریس و بردار.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 6h8v3H8zM8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-calculator-title">ماشین‌حساب و تبدیل واحد</strong><span data-editable="home-virtual-feature-calculator-desc">محاسبات علمی، درصد، کسر، تبدیل واحد و عدد به حروف.</span></div></li>
                    </ul>
                </article>

                <article class="atrak-home-learning-group">
                    <div class="atrak-home-learning-group-head">
                        <span class="atrak-home-learning-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 9h18M8 13h3M8 17h2"/><path d="M16 14v4M14 16h4"/></svg>
                        </span>
                        <div><h3 data-editable="home-virtual-group-companion">همراهی و پشتیبانی آموزشی</h3><p>مدیریت مسیر یادگیری و دسترسی به راهنمایی</p></div>
                    </div>
                    <ul>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M7 14h3M7 17h2"/><circle cx="17" cy="16" r="3"/><path d="M17 14.5v1.7l1.1.7"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-calendar-title">تقویم آموزشی و ساعت ایران</strong><span data-editable="home-virtual-feature-calendar-desc">تقویم شمسی، مناسبت‌ها و ساعت رسمی ایران.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M8 2.8 6.5 4M16 2.8 17.5 4"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-age-title">محاسبه‌گر سن</strong><span data-editable="home-virtual-feature-age-desc">محاسبهٔ سن با تاریخ‌های شمسی، میلادی و قمری.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8zM5 2l.6 1.5L7 4l-1.4.5L5 6l-.6-1.5L3 4l1.4-.5z"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-ai-title">دستیار هوشمند اترک</strong><span data-editable="home-virtual-feature-ai-desc">راهنمایی هوشمند برای پرسش‌های آموزشی و استفاده از سایت.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M3 19V5M3 19h18"/><path d="m6 15 4-4 3 2 5-6"/><path d="M15 7h3v3"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-monitoring-title">نظارت و پیگیری آموزشی</strong><span data-editable="home-virtual-feature-monitoring-desc">پیگیری روند تحصیل و وضعیت آموزشی دانش‌آموز.</span></div></li>
                        <li><span class="atrak-home-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M4 13v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="12" width="4" height="7" rx="2"/><rect x="17" y="12" width="4" height="7" rx="2"/><path d="M17 19a4 4 0 0 1-4 3h-1"/></svg></span><div class="atrak-home-feature-copy"><strong data-editable="home-virtual-feature-support-title">مشاوره و پشتیبانی</strong><span data-editable="home-virtual-feature-support-desc">دسترسی به راهنمایی و راه‌های ارتباط با مدرسه.</span></div></li>
                    </ul>
                </article>
            </div>
        </section>

        <!-- One independent store invitation card; clay icon is a single transparent image. -->
        <section class="atrak-home-store-entry" aria-labelledby="atrakHomeStoreTitle">
            <div class="atrak-home-store-copy">
                <span class="atrak-home-store-kicker">فروشگاه آموزشی اترک</span>
                <h2 id="atrakHomeStoreTitle" data-editable="home-store-entry-title">منابع آموزشی، متناسب با مسیر تو</h2>
                <p data-editable="home-store-entry-desc">اشتراک پایهٔ تحصیلی‌ات را انتخاب کن و به مجموعه‌ای از جزوه‌ها، آزمون‌ها و منابع آموزشی اترک دسترسی بگیر.</p>
                <div class="atrak-home-store-meta" aria-label="ویژگی‌های فروشگاه">
                    <span>۵ سطح دسترسی</span><span>پایه‌های ۷ تا ۱۲</span><span>اعتبار ۱ تا ۱۲ ماهه</span>
                </div>
                <button class="atrak-home-store-button" type="button" onclick="navigateTo('store')">
                    مشاهده اشتراک‌ها
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h2l2.2 10.1a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 1.9-1.4L21 9H8"/><circle cx="10.5" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>
                </button>
            </div>
            <div class="atrak-home-store-art" aria-hidden="true">
                <img src="./assets/images/de1915a477b3582c.webp" alt="" width="640" height="600" loading="lazy" decoding="async" />
            </div>
        </section>

<div class="services-header fade-in-up">
            <div class="diamonds-group diamonds-left">
                <span class="diamond small"></span>
                <span class="diamond medium"></span>
                <span class="diamond large"></span>
            </div>
            <h2 class="services-title-text" style="display:flex; align-items:center; gap:8px;">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                <span data-editable="services-main-title">خدمات ما</span>
            </h2>
            <div class="diamonds-group diamonds-right">
                <span class="diamond small"></span>
                <span class="diamond medium"></span>
                <span class="diamond large"></span>
            </div>
        </div>

        <div class="services-grid fade-in-up" id="homeServicesGrid">
            <div class="service-card large-card" onclick="navigateTo('maghta')">
    <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24">
        <path d="M3 5h18v14H3z"></path>
        <path d="M7 9h10"></path>
        <path d="M7 13h6"></path>
        <path d="M7 17h8"></path>
    </svg>

    <div class="img-frame-container">
        <img
            src="./assets/images/education-placeholder-03.svg"
            class="zoom-img"
            alt="مقاطع تحصیلی"
            id="img-srv-maghta"
         decoding="async" loading="lazy">
        <div
            class="img-upload-overlay"
            onclick="event.stopPropagation(); triggerImageUpload('img-srv-maghta')"
        >
            تعویض عکس
        </div>
    </div>

    <h3 class="service-card-title" data-editable="srv-title-maghta">
        مقاطع تحصیلی
    </h3>
</div>
    <div class="service-card large-card" onclick="navigateTo('virtual-edu')">
        <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
        <div class="img-frame-container">
            <img src="${defaultImages.srvVirtual}" class="zoom-img" alt="آموزش مجازی" id="img-srv-1" decoding="async" loading="lazy">
            <div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-srv-1')">تعویض عکس</div>
        </div>
        <h3 class="service-card-title" data-editable="srv-title-1">آموزش مجازی</h3>
    </div>
    <div class="service-card large-card" onclick="navigateTo('monitoring')">
        <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
        <div class="img-frame-container">
            <img src="${defaultImages.srvMonitor}" class="zoom-img" alt="نظارت مستمر" id="img-srv-2" decoding="async" loading="lazy">
            <div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-srv-2')">تعویض عکس</div>
        </div>
        <h3 class="service-card-title" data-editable="srv-title-2">نظارت مستمر آموزشی</h3>
    </div>
    <div class="service-card large-card" onclick="navigateTo('support')">
        <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
        <div class="img-frame-container">
            <img src="${defaultImages.srvSupport}" class="zoom-img" alt="پشتیبان آموزشی" id="img-srv-3" decoding="async" loading="lazy">
            <div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-srv-3')">تعویض عکس</div>
        </div>
        <h3 class="service-card-title" data-editable="srv-title-3">پشتیبان آموزشی</h3>
    </div>
    <div class="service-card large-card" onclick="navigateTo('resources')">
        <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
        <div class="img-frame-container">
            <img src="${defaultImages.srvResources}" class="zoom-img" alt="منابع آموزشی" id="img-srv-4" decoding="async" loading="lazy">
            <div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-srv-4')">تعویض عکس</div>
        </div>
        <h3 class="service-card-title" data-editable="srv-title-4">منابع آموزشی</h3>
    </div>
    <div class="service-card large-card" onclick="navigateTo('certificate')">
        <svg class="topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"></path></svg>
        <div class="img-frame-container">
            <img src="${defaultImages.srvCert}" class="zoom-img" alt="صدور مدرک" id="img-srv-5" decoding="async" loading="lazy">
            <div class="img-upload-overlay" onclick="event.stopPropagation(); triggerImageUpload('img-srv-5')">تعویض عکس</div>
        </div>
        <h3 class="service-card-title" data-editable="srv-title-5">صدور مدرک رسمی از آموزش و پرورش</h3>
    </div>
</div>
        <section class="atrak-advantages-section fade-in-up" id="atrakAdvantagesSection" dir="rtl" aria-labelledby="atrakAdvantagesTitle">
            <header class="atrak-advantages-heading">
                <span class="atrak-advantages-kicker">چرا اترک؟</span>
                <h2 class="atrak-advantages-title" id="atrakAdvantagesTitle">
                    <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                    <span data-editable="adv-title">مزایای آموزش از راه دور اترک</span>
                </h2>
                <p class="atrak-advantages-intro">سه گام ساده برای یادگیری منعطف‌تر و ادامه مسیر تحصیلی</p>
            </header>

            <div class="atrak-advantages-layout">
                <div class="atrak-advantages-tree" id="atrakAdvantagesTree" aria-label="مسیر مزایای آموزش از راه دور اترک">
                    <div class="atrak-advantages-track" aria-hidden="true"><span class="atrak-advantages-track-fill"></span></div>
                    <div class="atrak-advantages-list">
                        <article class="atrak-advantage-step" data-advantage-step="1">
                            <span class="atrak-advantage-node" aria-hidden="true">۱</span>
                            <div class="atrak-advantage-card">
                                <h3 data-editable="advantage-1-title">بهترین کیفیت با کمترین هزینه</h3>
                                <p data-editable="advantage-1-description">با صرف هزینه کمتر و با بالاترین کیفیت، از هرجای دنیا که هستید به‌صورت آنلاین آموزش ببینید و تمامی مطالب آموزشی را به‌صورت آفلاین چندین بار بازبینی کنید.</p>
                            </div>
                        </article>
                        <article class="atrak-advantage-step" data-advantage-step="2">
                            <span class="atrak-advantage-node" aria-hidden="true">۲</span>
                            <div class="atrak-advantage-card">
                                <h3 data-editable="advantage-2-title">منعطف بودن آموزش از راه دور</h3>
                                <p data-editable="advantage-2-description">وقت خودتون رو هرطور که می‌خواین تنظیم کنید تا به تمام کارهاتون برسید.</p>
                            </div>
                        </article>
                        <article class="atrak-advantage-step" data-advantage-step="3">
                            <span class="atrak-advantage-node" aria-hidden="true">۳</span>
                            <div class="atrak-advantage-card">
                                <h3 data-editable="advantage-3-title">دسترسی آسان</h3>
                                <p data-editable="advantage-3-description">در هر موقعیت جغرافیایی که قرار دارید به راحتی می‌تونید ادامه تحصیل بدید.</p>
                            </div>
                        </article>
                    </div>
                </div>

                <div class="img-frame-container atrak-advantages-visual" id="frame-classroom">
                    <img src="${defaultImages.classroom}" class="zoom-img" alt="کلاس مدرن مینیمال" id="img-classroom" decoding="async" loading="lazy">
                    <div class="img-upload-overlay" onclick="triggerImageUpload('img-classroom')">تعویض عکس</div>
                    <span class="atrak-advantages-visual-caption">یادگیری، قدم‌به‌قدم و در مسیر دلخواه شما</span>
                </div>
            </div>
        </section>
        <!-- =========================================================
     اخبار مدرسه آموزش از راه دور اترک
     ========================================================= -->

<section class="atrak-news-section fade-in-up" id="atrakNewsSection">
    <div class="atrak-news-header">
        <div class="atrak-news-heading-group">
            <div class="atrak-news-eyebrow">
                <span class="atrak-news-eyebrow-dot"></span>
                <span>ATRAK / JOURNAL</span>
                <span class="atrak-news-eyebrow-line"></span>
                <span class="atrak-news-eyebrow-local">رسانه مدرسه اترک</span>
            </div>
            <h2 class="atrak-news-title">
                <span data-editable="atrak-news-title">آخرین اخبار مدرسه</span>
            </h2>
            <p class="atrak-news-subtitle">
                <span data-editable="atrak-news-subtitle">رویدادها، خبرها و اطلاعیه‌های مدرسه آموزش از راه دور اترک</span>
            </p>
        </div>
        <button type="button" class="atrak-news-admin-btn" id="atrakNewsAdminButton" data-admin-visible="false" aria-hidden="true" onclick="openAtrakNewsAdmin()">
            <span aria-hidden="true">⚙</span> مدیریت اخبار
        </button>
    </div>

    <div class="atrak-news-slider-wrap">
        <div class="atrak-news-slider" id="atrakNewsSlider">
            <div class="atrak-news-track" id="atrakNewsTrack" role="region" aria-label="آخرین اخبار مدرسه اترک"></div>
        </div>
    </div>

    <div class="atrak-news-bottom">
        <span class="atrak-news-bottom-note">تازه‌ترین روایت‌ها و اطلاعیه‌های مدرسه</span>
        <button type="button" class="atrak-news-archive-btn" onclick="navigateTo('news-archive')">
            <span>مشاهده همه خبرها</span><b aria-hidden="true">←</b>
        </button>
    </div>
</section>
    `
});

;
