/* js/main-views-01-intro-public-school-faq.js */
/* Page-view templates extracted from main.js in their original order. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
window.__ATRAK_VIEWS_MODULE_PARTS.push({
'honors': `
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
                >
                    + افزودن افتخارآفرین
                </button>
            </div>

            <div
                id="atrakHonorsPageGrid"
                class="atrak-honors-grid"
            ></div>
        </section>
    `,

      

    'online-school': `
        <section class="glass-card fade-in-up online-school-page">

            <!-- عنوان اصلی -->
            <div class="online-school-header">
                <div class="online-school-header-icon">
                    <svg viewBox="0 0 24 24">
                        <rect x="3" y="4" width="18" height="13" rx="2"></rect>
                        <path d="M8 21h8"></path>
                        <path d="M12 17v4"></path>
                        <path d="M7 9h10"></path>
                        <path d="M7 12h6"></path>
                    </svg>
                </div>

                <div>
                    <h1 data-editable="online-school-title">
                        مدرسه آنلاین
                    </h1>
                    <p data-editable="online-school-subtitle">
                        آموزش از راه دور در بستر مدرسه آنلاین
                    </p>
                </div>
            </div>


            <!-- معرفی -->
            <div class="online-school-intro">
                <p data-editable="online-school-intro-text">
                    در سال‌هایی که گذشت، واژه‌ای مانند مدرسه آنلاین و آموزش از راه دور، بسیار پررنگ‌تر و فراگیرتر شده است و گروه گسترده‌ای از افراد در مناطق مختلف جهان با مدرسه آنلاین آشنا شده‌اند.
                    پس از گسترش و پراکندگی کوید19 و ایجاد قرنطینه در کشورهای متعدد، مدارس و تعداد بسیار زیادی از دانش‌آموزان در سراسر دنیا به مدرسه آنلاین روی آورده‌اند و از سامانه‌های آموزشی در فضای مجازی استفاده می‌کنند.
                    در همین جهت، ما در ادامه این نوشته به کاوش چگونگی، ویژگی‌های مدرسه آنلاین و آموزش از راه دور خواهیم پرداخت.
                </p>

                <div class="online-school-intro-note">
                    کنار ما باشید.
                </div>
            </div>


            <!-- مدرسه آنلاین چیست -->
            <div class="online-school-section">
                <h2 data-editable="online-school-what-title">
                    مدرسه آنلاین
                </h2>

                <h3 data-editable="online-school-what-heading">
                    مدرسه آنلاین چیست؟
                </h3>

                <p data-editable="online-school-what-text-1">
                    یک مدرسه آنلاین از بسیاری جهات همانند یک مدرسه حقیقی است.
                </p>

                <p data-editable="online-school-what-text-2">
                    ازاین‌رو، دانش‌آموزان همانند یک مدرسه معمولی باید قوانین مدرسه آنلاین را رعایت و در مدرسه آنلاین ثبت نام کنند.
                    ولی دیگر نیازی به حضور در ساختمان مدرسه نیست، و دانش‌آموزان به صورت آنلاین (مجازی) و در منزل درس‌های خود را مطالعه می‌کنند.
                    مدرسه آنلاین دارای کلاس‌های مجازی هست که دانش‌آموزان می‌توانند در هرجایی که هستند، خانه یا کتابخانه یا هر کجای دیگر که به اینترنت و نرم افزار مدرسه آنلاین دسترسی دارند، در کلاس‌ها شرکت کنند.
                </p>

                <p data-editable="online-school-what-text-3">
                    مدرسه آنلاین با هدف امکان تحصیل از پایه هفتم تا دوازدهم برای دانش‌آموزان ایرانی خارج از کشور ایجاد شده است.
                    تمامی دروس به صورت آنلاین و با مجرب‌ترین اساتید کشور در نظام آموزش از راه دور، کاملا مشابه یک کلاس حضوری برگزار می‌گردد.
                </p>

                <p data-editable="online-school-what-text-4">
                    دانش‌آموز در مدرسه آنلاین به مهارت کسب کلیه علوم و مجهولات شناخته شده، دسترسی پیدا می‌کند و برای کشف ناشناخته‌ها با مجرب‌ترین محققین همکاری می‌کند و تنها در ارتباط با یک نفر (معلم) نمی‌باشد، که معلم میتواند نقش راهنما را داشته باشد.
                </p>

                <p data-editable="online-school-what-text-5">
                    طبیعی است که امروزه، مفهوم مدرسه آنلاین (آموزش از راه دور) نیز تکامل بیشتری پیدا کرده و روش‌های یادگیری ترکیبی نیز بسیار رایج شده است.
                </p>
            </div>


            <!-- یادگیری ترکیبی -->
            <div class="online-school-section">
                <h3 data-editable="online-school-blended-title">
                    منظور از یادگیری ترکیبی چیست؟
                </h3>

                <p data-editable="online-school-blended-text">
                    در مدرسه آنلاین دانش‌آموزان در کلاس‌های آنلاین شرکت می‌کنند و اگر به هر دلیلی نتوانند در کلاس حاضر شوند دسترسی به همان کلاس بصورت آفلاین را خواهند داشت و می‌توانند سوالات خود را در جلسه بعد از دبیر مربوطه بپرسند.
                </p>
            </div>


            <!-- مدرسه آنلاین چطور کار می‌کند -->
            <div class="online-school-section">
                <div class="online-school-section-label">
                    مدرسه آنلاین 2
                </div>

                <h3 data-editable="online-school-how-title">
                    مدرسه آنلاین چطور کار می‌کند؟
                </h3>

                <p data-editable="online-school-how-text-1">
                    آموزش ‌از راه دور در بستر مدرسه آنلاین جایگزینی برای آموزش حضوری است.
                    مدرسه آنلاین روشی است که در پایه‌های مختلف به دانش‌آموزان داخل (تهران) و ایرانیان خارج از کشور این امکان را می‌دهد که تمام دوره آموزشی را از راه دور و در هر نقطه‌ای از جهان که هستند و بدون نیاز به حضور فیزیکی در کلاس درس بگذرانند و درنهایت در صورت موفقیت در آزمون‌های مربوطه از امتیازاتی مشابه دانش‌آموزان حضوری بهره‌مند شوند.
                    مدرسه آنلاین به همه‌ی ایرانیان خارج از کشور امکان ادامه تحصیل می‌دهد.
                    حتی افرادی که برنامه‌ی کار و یا محل سکونت، آنها مانع از حضورشان در کلاسهای درس دوره‌های حضوری می‌باشد.
                </p>

                <p data-editable="online-school-how-text-2">
                    دانش‌آموزانی که به هر نوع، دسترسی به مدرسه ندارند (ازنظر جغرافیایی، یا شرایط رفتن به مدرسه عادی را ندارند و یا به علت سرعت یادگیری تحمل مدرسه را ندارند و...) بهترین شیوه مدرسه آنلاین و آموزش مجازی می‌باشد.
                </p>
            </div>


            <!-- امکانات و مزایا -->
            <div class="online-school-section">
                <h3 data-editable="online-school-benefits-title">
                    امکانات و مزایای تحصیل در مدرسه آنلاین
                </h3>

                <div class="online-school-benefit">
                    <h4 data-editable="online-school-flex-title">
                        انعطاف پذیری در مدرسه آنلاین
                    </h4>

                    <p data-editable="online-school-flex-text-1">
                        دانش‌آموزانی هستند که خارج از حوزه مدرسه فعالیت‌های مهمی دارند، مدرسه آنلاین برای این دسته از دانش‌آموزان بسیار مناسب می‌باشد.
                    </p>

                    <p data-editable="online-school-flex-text-2">
                        به عنوان مثال: مدرسه آنلاین برای دانش آموزانی که به کالج می‌روند و یا ورزش و حرفه‌ای را دنبال می‌کنند، اجازه می‌دهد تا دروس و برنامه زمانی کلاس‌هایشان را متناسب با دیگر تمرینات درسی و غیر درسی خود تنظیم کنند.
                    </p>

                    <p data-editable="online-school-flex-text-3">
                        ویکی دیگر از مواردی که باید به آن اشاره کرد، خانواده‌هایی هستند که جابجایی مکانی زیادی دارند.
                        مدرسه آنلاین این کمک را به شما می‌کند که دانش‌آموزان با تغییر محل زندگی مجبور به تغییر مدرسه، معلم و دوستان و برنامه درسی خود نشوند و استرس ناشی از این تغییرات را دیگر نداشته باشند.
                    </p>
                </div>


                <div class="online-school-benefit">
                    <h4 data-editable="online-school-quality-title">
                        کیفیت بالای آموزش در مدرسه آنلاین
                    </h4>

                    <p data-editable="online-school-quality-text-1">
                        آموزش باکیفیت در دسترس همه خانواده‌ها نمی‌باشد.
                        اگر والدین دوست دارند و می‌خواهند که فرزندشان با اساتید مجرب و سطح بالا تحصیل کند و یا برنامه درسی داشته باشد که در مدارس دیگر وجود ندارد.
                        مدرسه آنلاین رایان‌کاشیها این امکان را به شما می‌دهد و گزینه مناسبی می‌باشد.
                    </p>

                    <p data-editable="online-school-quality-text-2">
                        در مدرسه آنلاین بهترین و کارآمدترین اساتید انتخاب می‌شوند، که همه دانش‌آموزان به یک اندازه از آموزش بهره ببرند (عدالت آموزشی).
                    </p>
                </div>


                <div class="online-school-benefit">
                    <h4 data-editable="online-school-comfort-title">
                        آرامش و راحتی در مدرسه آنلاین
                    </h4>

                    <p data-editable="online-school-comfort-text-1">
                        رفت و آمد به مدرسه مخصوصا در کشورهایی که دانش‌آموزان فاصله خیلی زیادی از محل زندگی تا مدرسه را باید طی کنند، مشکلاتی را به وجود میاورد که این امر باعث استرس اولیا می‌شود، برای دانش‌آموزان نیز بسیار سخت و خسته کننده است.
                    </p>

                    <p data-editable="online-school-comfort-text-2">
                        در چنین مواردی که ذکر شد، مدرسه آنلاین محیطی امن و آرام را برای دانش‌آموزان فراهم کرده، که علاوه بر معاشرت با همسالان خود در نقاط مختلف دنیا، به راحتی بتوانند به تحصیل و پیشرفت خود بپردازند.
                    </p>

                    <p data-editable="online-school-comfort-text-3">
                        و یک نکته حائز اهمیت که باید به آن اشاره کرد، دانش‌آموز در مدرسه آنلاین مهارت مدیریت آموزش و برنامه‌ریزی را فرا می‌گیرد.
                    </p>
                </div>
            </div>


            <!-- مدرسه آنلاین یا دوره حضوری -->
            <div class="online-school-section">
                <div class="online-school-section-label">
                    مدرسه آنلاین 3
                </div>

                <h3 data-editable="online-school-vs-title">
                    مدرسه آنلاین یا دوره‌های حضوری؟
                </h3>

                <p data-editable="online-school-vs-text-1">
                    نحوه‌ی سنجش تحصیلی و امتحانات پایانی مدرسه آنلاین دقیقا مثل دوره‌های حضوری است، بنابراین مدرک داده شده در مدرسه آنلاین همانند مدرک دوره‌های حضوری می باشد.
                </p>

                <p data-editable="online-school-vs-text-2">
                    محدودیت‌های مکانی و یا رفت و آمد دانش‌آموزان که می‌تواند ناشی از شغل والدین، شرایط جغرافیایی و یا هر عامل دیگری باشد. نبایستی مانع ادامه تحصیل فرزند شود.
                    همچنین شرایط ویژه از قبیل پاندمی‌ها و مخاطرات طبیعی ممکن است امکان رفت و آمد به مدرسه برای دانش‌آموز را محدود یا مسدود کند.
                    از سوی دیگر، پیشرفت فناوری و تکنولوژی گسترده ارتباطاتی فرصت آموزش از راه دور (مدرسه آنلاین) را ایجاد کرده است.
                    تا در حالی که به راحتی بر موانع و مشکلات چیره می‌گردد، کیفیت آموزشی مطلوبی را برای آینده‌سازان کشور تأمین نماید.
                </p>
            </div>


            <!-- مزیت های مدرسه آنلاین -->
            <div class="online-school-section">
                <h3 data-editable="online-school-advantages-title">
                    مزیت های مدرسه آنلاین عبارتند از:
                </h3>

                <p data-editable="online-school-advantages-intro">
                    اخذ مدرک از طریق مدرسه آنلاین مزیت‌های زیادی برای شما خواهد داشت.
                </p>

                <ol class="online-school-advantages-list">
                    <li data-editable="online-school-advantage-1">
                        شما انتخاب می کنید که دقیقا چه زمانی و کجا تحصیل کنید.
                    </li>

                    <li data-editable="online-school-advantage-2">
                        کاهش هزینه های تحصیل دانش آموز (هزینه‌های رفت و آمد)
                    </li>

                    <li data-editable="online-school-advantage-3">
                        تسریع در پیشرفت یادگیری دانش‌آموز
                    </li>

                    <li data-editable="online-school-advantage-4">
                        ایجاد امنیت در تحصیل دانش‌آموز
                    </li>

                    <li data-editable="online-school-advantage-5">
                        ایجاد برقراری ارتباط بین اساتید و دانش‌آموزان در سراسر جهان
                    </li>

                    <li data-editable="online-school-advantage-6">
                        مدیریت بهتر زمان
                    </li>

                    <li data-editable="online-school-advantage-7">
                        می‌توانید آموزش و یادگیری خود را بر پایه کار و زندگی خانگی خود هماهنگ کنید.
                    </li>
                </ol>
            </div>


            <!-- سوالات متداول -->
            <section class="online-school-faq">
                <h2 class="card-title online-school-faq-title">
                    <svg class="inline-icon topic-icon-svg" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10"></circle>
                        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                        <line x1="12" y1="17" x2="12.01" y2="17"></line>
                    </svg>

                    <span data-editable="online-school-faq-title">
                        سؤالات متداول مدرسه آنلاین
                    </span>
                </h2>


                <div class="faq-list">

                    <div class="faq-item" onclick="toggleFaq(this)">
                        <div class="faq-question">
                            <span>
                                <span data-editable="online-faq-q1">
                                    مدرسه آنلاین چیست؟
                                </span>
                            </span>
                            <span class="faq-icon">▼</span>
                        </div>

                        <div class="faq-answer" data-editable="online-faq-a1">
                            مدرسه آنلاین یک محیط آموزشی اینترنتی است که دانش‌آموزان می‌توانند از راه دور دروس خود را یاد بگیرند و با معلمان ارتباط برقرار کنند. این روش محدودیت‌های مکانی و زمانی را از بین می‌برد.
                        </div>
                    </div>


                    <div class="faq-item" onclick="toggleFaq(this)">
                        <div class="faq-question">
                            <span>
                                <span data-editable="online-faq-q2">
                                    چه مزایایی در مدرسه آنلاین وجود دارد؟
                                </span>
                            </span>
                            <span class="faq-icon">▼</span>
                        </div>

                        <div class="faq-answer" data-editable="online-faq-a2">
                            یکی از مهم‌ترین مزایا، دسترسی سریع و راحت به محتوای درسی است. همچنین مدرسه آنلاین امکان یادگیری شخصی‌سازی‌شده و صرفه‌جویی در وقت را برای دانش‌آموزان فراهم می‌کند.
                        </div>
                    </div>


                    <div class="faq-item" onclick="toggleFaq(this)">
                        <div class="faq-question">
                            <span>
                                <span data-editable="online-faq-q3">
                                    اعتبار مدرسه آنلاین با مدرک معتبر چگونه است؟
                                </span>
                            </span>
                            <span class="faq-icon">▼</span>
                        </div>

                        <div class="faq-answer" data-editable="online-faq-a3">
                            مدارک صادر شده توسط مدرسه آنلاین با مدرک معتبر قابل استفاده برای ادامه تحصیل در داخل و خارج کشور هستند و در رزومه کاری نیز ارزش بالایی دارند.
                        </div>
                    </div>


                    <div class="faq-item" onclick="toggleFaq(this)">
                        <div class="faq-question">
                            <span>
                                <span data-editable="online-faq-q4">
                                    بهترین مدرسه آنلاین ایران چه ویژگی‌هایی دارد؟
                                </span>
                            </span>
                            <span class="faq-icon">▼</span>
                        </div>

                        <div class="faq-answer" data-editable="online-faq-a4">
                            بهترین مدرسه آنلاین ایران باید معلمان مجرب، محتوای استاندارد، سیستم پشتیبانی قوی و بستر آنلاین پیشرفته داشته باشد.
                        </div>
                    </div>


                    <div class="faq-item" onclick="toggleFaq(this)">
                        <div class="faq-question">
                            <span>
                                <span data-editable="online-faq-q5">
                                    چگونه بهترین مدرسه آنلاین ایران را انتخاب کنیم؟
                                </span>
                            </span>
                            <span class="faq-icon">▼</span>
                        </div>

                        <div class="faq-answer" data-editable="online-faq-a5">
                            برای انتخاب بهترین مدرسه آنلاین ایران باید به مجوزهای رسمی، کیفیت آموزش، سطح رضایت دانش‌آموزان و امکانات آموزشی توجه شود.
                        </div>
                    </div>


                    <div class="faq-item" onclick="toggleFaq(this)">
                        <div class="faq-question">
                            <span>
                                <span data-editable="online-faq-q6">
                                    آیا تحصیل در مدرسه آنلاین هزینه بیشتری دارد؟
                                </span>
                            </span>
                            <span class="faq-icon">▼</span>
                        </div>

                        <div class="faq-answer" data-editable="online-faq-a6">
معمولاً هزینه‌ها نسبت به مدارس حضوری کمتر است، زیرا بسیاری از مخارج جانبی مانند حمل‌ونقل و کتاب‌های چاپی کاهش پیدا می‌کند..
                        </div>
                    </div>

                </div>
            </section>

        </section>
    `,
    'school': `
        <section class="glass-card fade-in-up">
            <div class="online-school-header">
                <div class="online-school-header-icon">
                    <svg viewBox="0 0 24 24">
                        <path d="M3 10.5L12 4l9 6.5"></path>
                        <path d="M5 10v9h14v-9"></path>
                        <path d="M9 19v-5h6v5"></path>
                    </svg>
                </div>
                <div>
                    <h1 data-editable="school-page-title">مدرسه آموزش از راه دور اترک</h1>
                    <p data-editable="school-page-subtitle">معرفی مدرسه و خدمات آموزشی</p>
                </div>
            </div>

            <div class="distance-history-card">
                <h2 data-editable="school-intro-title">معرفی مدرسه آموزش از راه دور اترک</h2>
                <p data-editable="school-intro-text">
                    این آموزشگاه معتبر، اولین مدرسه از راه دور در کل خراسان شمالی مجهز به سامانه LMS است و این مدرسه مخصوص افرادی است که مایل به ادامه تحصیل هستند و ما در آنجا مدرک رسمی دیپلم از طرف آموزش و پرورش به شما می‌دهیم. این مدرسه، نقش بسزایی در توسعه علمی، فرهنگی و آموزشی داشته که علاوه بر تربیت دانش‌آموزان در جهت کسب مهارت یادگیری به‌صورت مجازی، همواره در زمینه حرکت‌های نوین آموزشی پیش‌قدم بوده است. تاسیس این مجموعه در سال ۱۴۰۱ می‌باشد و در حال حاضر با تیم آموزشی و پشتیبان تحصیلی در کلیه مقاطع فعالیت می‌کند و از وجوه متمایزی نسبت به دیگر مراکز آموزشی برخوردار است.
                </p>
            </div>

            <div class="drilldown-grid">
                <div class="drilldown-card">
                    <svg class="topic-icon-svg" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    <h3 data-editable="school-feature-1-title">آموزش و منابع</h3>
                    <p data-editable="school-feature-1-text">دسترسی منظم به خدمات و منابع آموزشی مدرسه.</p>
                </div>
                <div class="drilldown-card">
                    <svg class="topic-icon-svg" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                    <h3 data-editable="school-feature-2-title">پشتیبانی آموزشی</h3>
                    <p data-editable="school-feature-2-text">همراهی و پشتیبانی تحصیلی در مسیر یادگیری.</p>
                </div>
                <div class="drilldown-card">
                    <svg class="topic-icon-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18"></path><path d="M12 3c3 3 4.5 6 4.5 9s-1.5 6-4.5 9"></path></svg>
                    <h3 data-editable="school-feature-3-title">آموزش از راه دور</h3>
                    <p data-editable="school-feature-3-text">تحصیل از راه دور با استفاده از امکانات آموزشی و مجازی.</p>
                </div>
            </div>
        </section>
    `,

    'faq': `
        <section class="glass-card fade-in-up">
            <div class="online-school-header">
                <div class="online-school-header-icon">
                    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                </div>
                <div>
                    <h1 data-editable="faq-page-title">سؤالات متداول</h1>
                    <p data-editable="faq-page-subtitle">پاسخ به پرسش‌های رایج درباره مدرسه آنلاین</p>
                </div>
            </div>

            <div class="faq-list">
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question"><span data-editable="faq-page-q1">مدرسه آنلاین چیست؟</span><span class="faq-icon">▼</span></div>
                    <div class="faq-answer" data-editable="faq-page-a1">مدرسه آنلاین یک محیط آموزشی اینترنتی است که دانش‌آموزان می‌توانند از راه دور دروس خود را یاد بگیرند و با معلمان ارتباط برقرار کنند.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question"><span data-editable="faq-page-q2">چه مزایایی در مدرسه آنلاین وجود دارد؟</span><span class="faq-icon">▼</span></div>
                    <div class="faq-answer" data-editable="faq-page-a2">یکی از مهم‌ترین مزایا، دسترسی سریع و راحت به محتوای درسی و امکان صرفه‌جویی در وقت است.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question"><span data-editable="faq-page-q3">تحصیل در مدرسه آنلاین چگونه انجام می‌شود؟</span><span class="faq-icon">▼</span></div>
                    <div class="faq-answer" data-editable="faq-page-a3">یادگیری از طریق بسترهای آنلاین و منابع آموزشی انجام می‌شود و دانش‌آموز می‌تواند از راه دور به آموزش دسترسی داشته باشد.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question"><span data-editable="faq-page-q4">برای استفاده بهتر از آموزش آنلاین چه چیزی مهم است؟</span><span class="faq-icon">▼</span></div>
                    <div class="faq-answer" data-editable="faq-page-a4">برنامه‌ریزی منظم، استفاده از منابع آموزشی و ارتباط مناسب با پشتیبانان آموزشی به استفاده بهتر از آموزش کمک می‌کند.</div>
                </div>
                <div class="faq-item" onclick="toggleFaq(this)">
                    <div class="faq-question"><span data-editable="faq-page-q5">آیا امکان یادگیری از راه دور وجود دارد؟</span><span class="faq-icon">▼</span></div>
                    <div class="faq-answer" data-editable="faq-page-a5">بله، آموزش از راه دور با استفاده از فناوری و ابزارهای ارتباطی آموزشی امکان‌پذیر است.</div>
                </div>
            </div>
        </section>
    `,

    'news-archive': `
    <section class="glass-card fade-in-up atrak-news-archive-page">
        <div class="atrak-news-archive-heading">
            <button type="button" class="atrak-news-detail-back" onclick="navigateTo('home')" aria-label="بازگشت به صفحه اصلی">→</button>
            <div class="atrak-news-archive-heading-copy">
                <div class="atrak-news-eyebrow"><span class="atrak-news-eyebrow-dot"></span><span>ATRAK / JOURNAL</span></div>
                <h1 data-editable="news-archive-title">آرشیو اخبار مدرسه</h1>
                <p data-editable="news-archive-subtitle">تمامی اخبار منتشرشده مدرسه آموزش از راه دور اترک</p>
            </div>
        </div>
        <div id="atrakNewsArchiveContainer" class="atrak-news-archive-grid"></div>
    </section>
`
});

;
