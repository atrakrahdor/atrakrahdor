/* js/main-views-02-news-history-services.js */
/* Page-view templates extracted from main.js in their original order. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
window.__ATRAK_VIEWS_MODULE_PARTS.push({
'news-detail': `

<section class="glass-card fade-in-up atrak-news-detail-page">

    <div class="atrak-news-detail-topbar">

        <button
            type="button"
            class="atrak-news-detail-back"
            onclick="navigateTo('news-archive')">

            →
            <span>
                بازگشت به آرشیو اخبار
            </span>

        </button>

    </div>


    <article
        id="atrakNewsDetailContainer"
        class="atrak-news-detail-container">

        <div class="atrak-news-detail-loading">
            در حال بارگذاری خبر...
        </div>

    </article>

</section>

`,
    'distance-history': `
        <section class="glass-card fade-in-up distance-history-page">

            <div class="distance-history-header">
                <div class="distance-history-icon">
                    <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="9"></circle>
                        <path d="M3 12h18"></path>
                        <path d="M12 3c3 3 4.5 6 4.5 9s-1.5 6-4.5 9"></path>
                        <path d="M12 3c-3 3-4.5 6-4.5 9s1.5 6 4.5 9"></path>
                    </svg>
                </div>

                <div>
                    <h1 data-editable="distance-history-title">
                        تاریخچه آموزش از راه دور در جهان
                    </h1>

                    <p>
                        نگاهی کوتاه به شکل‌گیری و گسترش آموزش از راه دور
                    </p>
                </div>
            </div>

            <div class="distance-history-image-card">
                <img
                    src="./assets/images/education-placeholder-03.svg"
                    alt="آموزش از راه دور" decoding="async" loading="lazy">
            </div>

            <article class="distance-history-card">

                <h2 data-editable="distance-history-world-title">
                    تاریخچه آموزش از راه دور
                </h2>

                <p>
                    <strong>آموزش از راه دور</strong> (Distance Learning) به یادگیری ای گفته می شود که طی آن دانش‌آموز و دبیر از نظر بعد مکانی از یکدیگر دور باشند.
                    <strong>آموزش از راه دور</strong> با استفاده از امکاناتی مانند پست الکترونیکی، فیلم‌های آموزشی، رسانه‌ها و یا هر نوع تکنولوژی مرتبط با اینترنت از قبیل تابلوی پیغام‌ها، اتاق گفتگو و کنفرانس‌های کامپیوتری یا ویدیویی قابل اجراست.
                    در واقع <strong>آموزش از راه دور</strong> فرآیندی است که فراگیرندگان را به منابع دور دست متصل می کند.
                </p>

                <p>
                    درواقع <strong>آموزش از راه دور</strong> نوعی فرایند آموزشی است که در آن آموزش از فردی که درحال آموزش دادن است نسبت به فردی که در حال آموزش گرفتن می باشد، فارغ از زمان و مکان مشخصی انجام می گیرد.
                    به این طریق که تمامی یا بخشی از ارتباط بین دبیران و دانش‌آموزان از طریق یک رسانه مصنوعی، یه بصورت الکترونیکی و یا بصورت چاپی صورت می پذیرد.
                    بنابرتعریف، در آموزش از راه دور ابزار اصلی ارتباط، فناوری است.
                </p>

                <p>
                    آموزش از راه دور یا غیر حضوری در دهه اول سال 1700 میلادی آغاز و تا کنون در سراسر جهان از جمله ایران به عنوان یکی از شیوه های یاددهی – یادگیری مورد استفاده قرار گرفته است.
                </p>

                <p>
                    به عقیده برخی از صاحب‌نظران افلاطون و شاگردش دیونسیس از جمله افرادی بودند که برای اولین بار از شیوه آموزش از راه دور استفاده کردند.
                </p>

                <p>
                    در سال 1800 میلادی شیوه آموزش مجازی به صورت آموزش مکاتبه‌ای بود.
                    در این روش دانش‌آموزان و دانشجویان از طریق مدرسه با نامه‌نگاری آموزش داده می شدند که این شیوه آموزشی مورد استقبال همگان قرار گرفته بود.
                </p>

                <p>
                    اولین آموزش از راه دور به شیوه پستی در سال‌های 1728 میلادی انجام گرفته است.
                    از آن زمان تا به حال شکل‌های مختلفی از آموزش به شیوه‌های مختلف دیگری انجام شده است.
                    اما آموزش از راه دور به شیوه‌ای جدید و با استفاده از فناوری‌های روز، کامپیوتر و اینترنت، به عنوان ابزاری جدید برای انتقال مفاهیم آموزشی و روند امر یاددهی – یادگیری مورد استفاده قرار گرفته است.
                </p>

                <p>
                    همزمان با ایالات متحده آمریکا که در زمینه آموزش از راه دور فعالیت داشت، کشورهای اروپایی نیز دوره‌های آموزشی را به صورت ارائه چکیده و خلاصه مطالب درسی در قالب جزوات آغاز کرده بودند.
                    در ادامه آن اولین دوره آموزشی از راه دور دانشگاهی در سال 1892 تأسیس و توسط اداره پست اداره می شد.
                </p>

                <p>
                    با بهره‌گیری از ساختار برنامه‌سازی تلویزیون و رادیو، متصدیان سیستم آموزش از راه دور به تکنولوژی جدیدتری نسبت به پست دست یافتند که منجر به تأسیس اولین رادیوی آموزشی دانشگاهی در سال 1921 شد.
                    در ادامه، دانشگاه‌ها توانستند با استفاده از ابزارهای مختلف ترکیبی و چندرسانه‌ای، آموزش الکترونیک را توسعه دهند.
                </p>

                <p>
                    با ظهور اینترنت اولین دوره دروس دوره کارشناسی به صورت آنلاین توسط انستیتوی فناوری نیوجرسی در سال 1984 به دانشجویان ارائه شد.
                    در ادامه دانشگاه فونیکس در سال 1989 اقدام به برگزاری کلاس‌های آنلاین کرد.
                </p>

            </article>

            <div class="distance-history-timeline">

                <div class="distance-history-event">
                    <div class="distance-history-year">1728</div>
                    <div>
                        <h3>آموزش از راه دور به شیوه پستی</h3>
                        <p>اولین آموزش از راه دور به شیوه پستی در سال 1728 میلادی انجام گرفته است.</p>
                    </div>
                </div>

                <div class="distance-history-event">
                    <div class="distance-history-year">1800</div>
                    <div>
                        <h3>آموزش مکاتبه‌ای</h3>
                        <p>در سال 1800 میلادی آموزش به صورت مکاتبه‌ای و از طریق نامه‌نگاری انجام می شد.</p>
                    </div>
                </div>

                <div class="distance-history-event">
                    <div class="distance-history-year">1892</div>
                    <div>
                        <h3>آموزش دانشگاهی از راه دور</h3>
                        <p>اولین دوره آموزشی از راه دور دانشگاهی در سال 1892 تأسیس شد.</p>
                    </div>
                </div>

                <div class="distance-history-event">
                    <div class="distance-history-year">1921</div>
                    <div>
                        <h3>ورود رادیو به آموزش</h3>
                        <p>اولین رادیوی آموزشی دانشگاهی در سال 1921 شکل گرفت.</p>
                    </div>
                </div>

                <div class="distance-history-event">
                    <div class="distance-history-year">1984</div>
                    <div>
                        <h3>ورود آموزش آنلاین</h3>
                        <p>اولین دوره دروس کارشناسی به صورت آنلاین در سال 1984 ارائه شد.</p>
                    </div>
                </div>

                <div class="distance-history-event">
                    <div class="distance-history-year">1989</div>
                    <div>
                        <h3>گسترش کلاس‌های آنلاین</h3>
                        <p>دانشگاه فونیکس در سال 1989 اقدام به برگزاری کلاس‌های آنلاین کرد.</p>
                    </div>
                </div>

            </div>

            <article class="distance-history-card iran-history-card">

                <div class="distance-history-section-icon">
                    <svg viewBox="0 0 24 24">
                        <path d="M3 21h18"></path>
                        <path d="M5 21V9l7-5 7 5v12"></path>
                        <path d="M9 21v-6h6v6"></path>
                        <path d="M9 10h.01"></path>
                        <path d="M15 10h.01"></path>
                    </svg>
                </div>

                <h2 data-editable="distance-history-iran-title">
                    تاریخچه آموزش از راه دور در ایران
                </h2>

                <p>
                    سابقه آموزش از راه دور در ایران به زمان استفاده از ابزارهای کمک آموزشی شامل نمایش اسلاید و فیلم‌های آموزشی در کلاس درس باز می‌گردد.
                    پس از آن تلویزیون نیز رسماً به عنوان آموزش همگانی از طریق این رسانه در سراسر کشور پرداخت.
                    سپس دانشگاه ابوریحان بیرونی در سال 1350 برای اولین بار آموزش‌های مجازی را به صورت مکاتبه‌ای در هشت رشته تحصیلی برگزار کرد.
                </p>

                <p>
                    در ادامه بهره‌مندی دانشگاه‌ها از این شیوه آموزشی، دانشگاه پیام نور پس از تأسیس در سال 1366 و دانشگاه تهران در پایان دهه هفتاد آموزش مجازی را در دستور کار خود قرار داد.
                </p>

                <p>
                    به همین ترتیب برخی از دانشگاه‌ها آموزش الکترونیکی را راه‌اندازی کرده و اکنون در برخی از آنان تعدادی از دروس خود را به صورت تک درس به دانشجویان ارائه می دهند.
                </p>

                <p>
                    به طور کلی آموزش از راه دور از سنوات بسیار دور در کشورهایی همچون آلمان، سوئد، انگلستان و ایالات متحده وجود داشته است.
                </p>

                <p>
                    و در حال حاضر با گذر زمان و توسعه امکانات و نیاز بشر به این فرایند آموزشی، مدارس و سایر مراکز آموزشی و حتی ادارات و سازمان‌ها بر این باور هستند تا با استفاده از ارتباطات و آموزش‌های خود را گسترش دهند.
                </p>

            </article>

            <div class="distance-history-image-grid">

                <div class="distance-history-small-image">
                    <img
                        src="./assets/images/education-placeholder-01.svg"
                        alt="کلاس آموزشی" decoding="async" loading="lazy">
                </div>

                <div class="distance-history-small-image">
                    <img
                        src="./assets/images/education-placeholder-02.svg"
                        alt="فناوری و آموزش" decoding="async" loading="lazy">
                </div>

            </div>

        </section>
    `,

    services: `
        <section class="glass-card fade-in-up services-my-page">

            <div class="services-header fade-in-up">
                <div class="diamonds-group diamonds-left">
                    <span class="diamond small"></span>
                    <span class="diamond medium"></span>
                    <span class="diamond large"></span>
                </div>

                <h2 class="services-title-text" style="display:flex; align-items:center; gap:8px;">
                    <svg class="inline-icon topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>

                    <span data-editable="services-my-title">
                        خدمات ما
                    </span>
                </h2>

                <div class="diamonds-group diamonds-right">
                    <span class="diamond small"></span>
                    <span class="diamond medium"></span>
                    <span class="diamond large"></span>
                </div>
            </div>


            <!-- =================================================
                 ۱- آموزش مجازی
            ================================================== -->

            <div class="glass-card fade-in-up services-my-text-card">

                <h2 class="card-title">
                    <svg class="inline-icon topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                        <line x1="8" y1="21" x2="16" y2="21"></line>
                        <line x1="12" y1="17" x2="12" y2="21"></line>
                    </svg>

                    <span data-editable="services-my-1-title">
                        ۱- آموزش مجازی
                    </span>
                </h2>

                <div class="services-my-text"
                     data-editable="services-my-1-text">

                    <h3>برگزاری کلاس‌های درسی آنلاین و رفع اشکال در طول ترم:</h3>

                    <p>
                        با شروع هر ترم، شما می‌توانید طبق برنامه هفتگی و انتخاب واحد ارائه‌شده
                        از جانب مدرسه، در کلاس‌های آنلاین ما شرکت کنید و مطالب درسی خود را
                        به‌صورت منظم دنبال کنید.
                    </p>

                    <p>
                        همچنین تمامی کلاس‌های آنلاین پس از ۴۸ ساعت به‌صورت آفلاین روی سایت
                        قرار می‌گیرند تا شما بتوانید در زمان مناسب، بارها و بارها کلاس‌ها را
                        بازبینی کرده و مطالبی را که نیاز به مرور بیشتری دارند دوباره مشاهده کنید.
                    </p>

                    <p>
                        علاوه بر این، در طول ترم می‌توانید با شرکت در کلاس‌های آنلاین و ارتباط
                        مستقیم با دبیر از طریق سایت مدرسه، سؤالات و اشکالات درسی خود را مطرح
                        کرده و برای یادگیری بهتر مطالب، راهنمایی‌های لازم را دریافت کنید.
                    </p>

                </div>

            </div>


            <!-- =================================================
                 ۲- نظارت مستمر آموزشی
            ================================================== -->

            <div class="glass-card fade-in-up services-my-text-card">

                <h2 class="card-title">
                    <svg class="inline-icon topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>

                    <span data-editable="services-my-2-title">
                        ۲- نظارت مستمر آموزشی
                    </span>
                </h2>

                <div class="services-my-text"
                     data-editable="services-my-2-text">

                    <p>
                        در طول ترم، با شرکت در آزمون‌های میان‌ترم و آزمون‌های آزمایشی آنلاین،
                        می‌توانید میزان عملکرد و میزان آمادگی خود را بسنجید و نقاط قوت و
                        ضعف درسی خود را بهتر شناسایی کنید.
                    </p>

                    <p>
                        علاوه بر آن، می‌توانید از نمونه سؤالات هر درس برای تمرین بیشتر استفاده
                        کنید و با آشنایی بیشتر با نوع سؤالات، آمادگی خود را برای آزمون‌های
                        اصلی افزایش دهید.
                    </p>

                    <p>
                        لازم به ذکر است نمرات این آزمون‌ها در اعلام ارزشیابی مستمر ترم،
                        تأثیر مثبت دارد و می‌تواند به دانش‌آموز کمک کند تا روند پیشرفت
                        تحصیلی خود را بهتر دنبال کند.
                    </p>

                </div>

            </div>


            <!-- =================================================
                 ۳- مشاوره و پشتیبانی
            ================================================== -->

            <div class="glass-card fade-in-up services-my-text-card">

                <h2 class="card-title">
                    <svg class="inline-icon topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>

                    <span data-editable="services-my-3-title">
                        ۳- مشاوره و پشتیبانی
                    </span>
                </h2>

                <div class="services-my-text"
                     data-editable="services-my-3-text">

                    <p>
                        مشاور تحصیلی و پشتیبان آموزشی مدرسه در تمام مراحل درسی دانش‌آموز
                        و در طول ترم همراه او بوده و تلاش می‌کند مسیر تحصیلی دانش‌آموز
                        با برنامه‌ریزی منظم و متناسب با شرایط او دنبال شود.
                    </p>

                    <p>
                        مشاور با برنامه‌ریزی فردی، طبق شرایط منحصر به فرد دانش‌آموز و
                        انتخاب واحد ارائه‌شده به وی، راهنمایی‌های لازم را جهت ارتقای معدل،
                        مدیریت بهتر زمان و کاهش استرس دانش‌آموز به عمل می‌آورد.
                    </p>

                    <p>
                        همچنین در تمام مراحل پشتیبانی از دانش‌آموزان، والدین نیز در جریان
                        امور مربوط به فرزندشان قرار می‌گیرند تا بتوانند در کنار مدرسه،
                        روند تحصیلی دانش‌آموز را بهتر پیگیری کنند.
                    </p>

                </div>

            </div>


            <!-- =================================================
                 ۴- منابع آموزشی
            ================================================== -->

            <div class="glass-card fade-in-up services-my-text-card">

                <h2 class="card-title">
                    <svg class="inline-icon topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                    </svg>

                    <span data-editable="services-my-4-title">
                        ۴- منابع آموزشی
                    </span>
                </h2>

                <div class="services-my-text"
                     data-editable="services-my-4-text">

                    <p>
                        تمامی کتب درسی مورد نیاز دانش‌آموزان را می‌توانید از طریق بخش
                        منابع آموزشی در اختیار داشته باشید و در زمان مناسب از آنها استفاده
                        کنید.
                    </p>

                    <p>
                        این بخش امکان دسترسی آسان‌تر به منابع آموزشی را فراهم می‌کند تا
                        دانش‌آموزان بتوانند در کنار کلاس‌های آنلاین و آفلاین، منابع مورد
                        نیاز خود را نیز در اختیار داشته باشند.
                    </p>

                    <p>
                        دسترسی به این بخش به‌صورت رایگان بوده و دانش‌آموزان می‌توانند
                        برای مطالعه، مرور مطالب و آمادگی بیشتر برای آزمون‌ها از منابع
                        موجود استفاده کنند.
                    </p>

                </div>

            </div>


            <!-- =================================================
                 ۵- صدور مدرک
            ================================================== -->

            <div class="glass-card fade-in-up services-my-text-card">

                <h2 class="card-title">
                    <svg class="inline-icon topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <circle cx="12" cy="8" r="6"></circle>
                        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"></path>
                    </svg>

                    <span data-editable="services-my-5-title">
                        ۵- صدور مدرک رسمی از وزارت آموزش و پرورش
                    </span>
                </h2>

                <div class="services-my-text"
                     data-editable="services-my-5-text">

                    <p>
                        با تحصیل در مدرسه آموزش از راه دور رایان کاشیها و پس از کسب نمره
                        قبولی در تمام درس‌ها، موفق به اخذ مدرک تحصیلی نظام جدید (دیپلم)
                        و نظام قدیم (دیپلم و پیش‌دانشگاهی) وزارت آموزش و پرورش شوید.
                    </p>

                    <p>
                        دانش‌آموزان می‌توانند با طی کردن مراحل تحصیلی و کسب موفقیت در
                        دروس مربوطه، مسیر تحصیل خود را تا دریافت مدرک رسمی ادامه دهند.
                    </p>

                </div>

            </div>


            <!-- =================================================
                 ۶ کارت خدمات موجود سایت
                 دقیقاً در انتهای صفحه
            ================================================== -->

            <div class="services-my-cards-title">

                <div class="diamonds-group">
                    <span class="diamond small"></span>
                    <span class="diamond medium"></span>
                    <span class="diamond large"></span>
                </div>

                <h2 data-editable="services-my-cards-title">
                    خدمات و بخش‌های اصلی مدرسه
                </h2>

                <div class="diamonds-group">
                    <span class="diamond small"></span>
                    <span class="diamond medium"></span>
                    <span class="diamond large"></span>
                </div>

            </div>


            <div class="services-grid fade-in-up">

                <!-- کارت ۱ -->
                <div class="service-card large-card"
                     onclick="navigateTo('virtual-edu')">

                    <svg class="topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                        <line x1="8" y1="21" x2="16" y2="21"></line>
                        <line x1="12" y1="17" x2="12" y2="21"></line>
                    </svg>

                    <div class="img-frame-container">

                        <img src="${defaultImages.srvVirtual}"
                             class="zoom-img"
                             alt="آموزش مجازی"
                             id="img-services-copy-1" decoding="async" loading="lazy">

                        <div class="img-upload-overlay"
                             onclick="event.stopPropagation(); triggerImageUpload('img-services-copy-1')">
                            تعویض عکس
                        </div>

                    </div>

                    <h3 class="service-card-title"
                        data-editable="services-copy-title-1">
                        آموزش مجازی
                    </h3>

                </div>


                <!-- کارت ۲ -->
                <div class="service-card large-card"
                     onclick="navigateTo('monitoring')">

                    <svg class="topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>

                    <div class="img-frame-container">

                        <img src="${defaultImages.srvMonitor}"
                             class="zoom-img"
                             alt="نظارت مستمر"
                             id="img-services-copy-2" decoding="async" loading="lazy">

                        <div class="img-upload-overlay"
                             onclick="event.stopPropagation(); triggerImageUpload('img-services-copy-2')">
                            تعویض عکس
                        </div>

                    </div>

                    <h3 class="service-card-title"
                        data-editable="services-copy-title-2">
                        نظارت مستمر آموزشی
                    </h3>

                </div>


                <!-- کارت ۳ -->
                <div class="service-card large-card"
                     onclick="navigateTo('support')">

                    <svg class="topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>

                    <div class="img-frame-container">

                        <img src="${defaultImages.srvSupport}"
                             class="zoom-img"
                             alt="پشتیبان آموزشی"
                             id="img-services-copy-3" decoding="async" loading="lazy">

                        <div class="img-upload-overlay"
                             onclick="event.stopPropagation(); triggerImageUpload('img-services-copy-3')">
                            تعویض عکس
                        </div>

                    </div>

                    <h3 class="service-card-title"
                        data-editable="services-copy-title-3">
                        پشتیبان آموزشی
                    </h3>

                </div>


                <!-- کارت ۴ -->
                <div class="service-card large-card"
                     onclick="navigateTo('resources')">

                    <svg class="topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                    </svg>

                    <div class="img-frame-container">

                        <img src="${defaultImages.srvResources}"
                             class="zoom-img"
                             alt="منابع آموزشی"
                             id="img-services-copy-4" decoding="async" loading="lazy">

                        <div class="img-upload-overlay"
                             onclick="event.stopPropagation(); triggerImageUpload('img-services-copy-4')">
                            تعویض عکس
                        </div>

                    </div>

                    <h3 class="service-card-title"
                        data-editable="services-copy-title-4">
                        منابع آموزشی
                    </h3>

                </div>


                <!-- کارت ۵ -->
                <div class="service-card large-card"
                     onclick="navigateTo('certificate')">

                    <svg class="topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <circle cx="12" cy="8" r="6"></circle>
                        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"></path>
                    </svg>

                    <div class="img-frame-container">

                        <img src="${defaultImages.srvCert}"
                             class="zoom-img"
                             alt="صدور مدرک"
                             id="img-services-copy-5" decoding="async" loading="lazy">

                        <div class="img-upload-overlay"
                             onclick="event.stopPropagation(); triggerImageUpload('img-services-copy-5')">
                            تعویض عکس
                        </div>

                    </div>

                    <h3 class="service-card-title"
                        data-editable="services-copy-title-5">
                        صدور مدرک رسمی از آموزش و پرورش
                    </h3>

                </div>


                <!-- کارت ۶ - مقاطع -->
                <div class="service-card large-card"
                     onclick="navigateTo('maghta')">

                    <svg class="topic-icon-svg"
                         onclick="openIconPicker(event, this)"
                         viewBox="0 0 24 24">
                        <path d="M3 5h18v14H3z"></path>
                        <path d="M7 9h10"></path>
                        <path d="M7 13h7"></path>
                        <path d="M9 19v2"></path>
                        <path d="M15 19v2"></path>
                    </svg>

                    <div class="img-frame-container">

                        <img src="${defaultImages.classroom}"
                             class="zoom-img"
                             alt="مقاطع تحصیلی"
                             id="img-services-copy-6" decoding="async" loading="lazy">

                        <div class="img-upload-overlay"
                             onclick="event.stopPropagation(); triggerImageUpload('img-services-copy-6')">
                            تعویض عکس
                        </div>

                    </div>

                    <h3 class="service-card-title"
                        data-editable="services-copy-title-6">
                        مقاطع تحصیلی
                    </h3>

                </div>

            </div>

        </section>
    `
});

;
