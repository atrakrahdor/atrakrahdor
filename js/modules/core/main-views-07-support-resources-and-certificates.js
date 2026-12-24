/* js/main-views-07-support-resources-and-certificates.js */
/* Page-view templates extracted from main.js in their original order. */
if (!Array.isArray(window.__ATRAK_VIEWS_MODULE_PARTS)) window.__ATRAK_VIEWS_MODULE_PARTS = [];
window.__ATRAK_VIEWS_MODULE_PARTS.push({
monitoring: `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                <span data-editable="mon-main-title">نظارت و ارزشیابی مستمر آموزشی</span>
            </h2>
            <p data-editable="mon-p1" style="font-size:15px; line-height:2; text-align:justify; margin-bottom:20px;">
                دانش‌آموزان متقاضی پس از ثبت‌نام در مقاطع مورد درخواست خود، توسط مشاور مدرسه انتخاب واحد شده و برنامه کلاس‌های آنلاین را از طریق بخش آموزش مجازی، با رمز عبور خودشان، می‌توانند دریافت کنند و از امکانات آموزش‌های مجازی مدرسه استفاده کنند.
            </p>
            <h3 style="color:var(--primary-purple); margin-bottom:14px; font-weight:800; display:flex; align-items:center; gap:6px;">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
                <span data-editable="mon-steps-title">مراحل نظارت مستمر آموزشی:</span>
            </h3>
            <div style="font-size:14.5px; line-height:2.1;" data-editable="mon-steps">
                <p><strong>۱-</strong> کنترل و پیگیری دانش‌آموزان جهت شرکت در کلاس‌های آنلاین.<br><em>توجه: در صورت عدم استفاده دانش‌آموز از کلاس آنلاین، می‌تواند از کلاس‌های آفلاین استفاده نماید.</em></p>
                <p><strong>۲-</strong> برنامه‌ریزی مطالعاتی توسط مشاور مدرسه جهت بهبود کیفیت مطالعه دانش‌آموز</p>
                <p><strong>۳-</strong> پیگیری مشاوره و پشتیبانی از روند مطالعات دانش‌آموزان بصورت تماس تلفنی یا آنلاین بصورت هفتگی و ماهانه</p>
                <p><strong>۴-</strong> ثبت گزارشات دریافت شده توسط مشاوره و پشتیبانی در پرونده مشاوره دانش‌آموز</p>
                <p><strong>۵-</strong> استفاده مستمر دانش‌آموزان از بانک سوالات مدرسه در تمام طول ترم</p>
                <p><strong>۶-</strong> استفاده دانش‌آموزان از جزوات و منابع آموزشی مدرسه در دروس تخصصی و عمومی</p>
                <p><strong>۷-</strong> برنامه‌ریزی و برگزاری آزمون میان‌ترم توسط مدرسه بصورت آنلاین<br><em>توجه: این آزمون میان‌ترم صرفاً جهت یادگیری بهتر دانش‌آموز در راستای شرکت در کلاس‌های آنلاین و کسب مهارت شرکت در آزمون‌های پایان‌ترم می‌باشد و نمره آن در نمره پایانی دانش‌آموز هیچ تاثیری ندارد.</em></p>
                <p><strong>۸-</strong> در پایان ترم دانش‌آموزان امکان رفع اشکال از دبیران مجرب این مدرسه را دارند.</p>
            </div>
            <div style="margin-top:25px; padding:15px; border-radius:12px; background:rgba(236,72,153,0.12); text-align:center; font-weight:800; color:var(--primary-purple); display:flex; align-items:center; justify-content:center; gap:8px;">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                <span data-editable="mon-center-title">مرکز مشاوره مدرسه آموزش از راه دور اترک</span>
            </div>
        </section>
    `,

    support: `
        <section class="glass-card fade-in-up">
            <h2 class="card-title">
                <svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                <span data-editable="sup-main-title">مشاوره و پشتیبانی (پشتیبان آموزشی)</span>
            </h2>
            <div style="font-size:15px; line-height:2; text-align:justify;" data-editable="sup-p1">
                <p style="margin-bottom:12px;">شنیدم برای راحت‌تر درس خوندن دنبال یه مشاوره خوب می‌گردی تا راهو برات ساده‌تر کنه!</p>
                <p style="margin-bottom:12px;">خب...! جای خوبی اومدی. همراهم بیا تا برات بگم...!</p>
                <p style="margin-bottom:12px;">این روزا با پیشرفت تکنولوژی و زیاد شدن مشغله خانواده‌ها، پدر مادرها سرشون خیلی شلوغ شده و ترجیح میدن کارهای آموزشی بچه‌هاشون با بالاترین کیفیت و در کوتاه‌ترین زمان انجام بشه.</p>
                <p style="margin-bottom:12px;">خیلی از دانش‌آموزان وقتی تصمیم می‌گیرن تا در امتحاناتشون نمره خوبی بگیرن فکر می‌کنن صرفاً با مطالعه‌ی سخت می‌تونن موفق بشن. درسته! مطالعه نقش مهمی داره ولی برای موفقیت باید طبق یک برنامه دقیق و مشخص و البته مستمر عمل کرد. پس نیاز به یک مشاور و پشتیبان تحصیلی هست.</p>
                <p style="margin-bottom:12px;">معمولاً آینده تحصیلی و شغلی بچه‌ها، والدین و حتی خودشون رو تا حد زیادی درگیر می‌کنه. لذا برای پیشگیری از هر گونه پشیمانی در آینده و یا عدم موفقیت در مسیر تحصیلی دانش‌آموز، بهتره یه مشاور دلسوز، کاربلد و متخصص همراه هر دانش‌آموز باشه.</p>
                <p>وقتی با افراد موفق در زمینه‌های مختلف علمی صحبت می‌کنیم به موارد مشابهی بر می‌خوریم؛ یکی از اون‌ها کمک گرفتن از افراد متخصص هست. کمتر کسی پیدا می‌شه که بدون استفاده از تجربیات افراد دیگر بتونه تصمیمات مهم رو در مواضع مهم بگیره. پس انتخاب یک مشاور تحصیلی خوب و مناسب می‌تونه نقش خیلی مهمی در موفقیت دانش‌آموزان ایفا کنه.</p>
            </div>
        </section>
        <section class="glass-card fade-in-up">
            <div class="grid-2col">
                <div class="img-frame-container" id="frame-sup-adv"><img src="${defaultImages.srvSupport}" class="zoom-img" alt="مشاوره آنلاین" id="img-sup-adv" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-sup-adv')">آپلود تصویر (فقط مدیریت)</div></div>
                <div>
                    <h3 style="color:var(--primary-purple); margin-bottom:14px; font-weight:800; display:flex; align-items:center; gap:6px;"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polygon points="12 8 16 12 12 16 12 8"></polygon></svg><span data-editable="sup-adv-title">مزایای مشاور آنلاین</span></h3>
                    <div style="font-size:14.5px; line-height:2;" data-editable="sup-adv-list">
                        <p><strong>۱-</strong> بدون محدودیت زمانی و مکانی در هر جای دنیا که هستید می‌تونید در سریع‌ترین زمان ممکن با مشاور شخصی خودتون ارتباط برقرار کنید.</p>
                        <p><strong>۲-</strong> برای استفاده از مشاوره آنلاین می‌تونید بدون صرف هزینه و وقت در مسیر رفت و آمد، به صورت غیرحضوری با مشاور و پشتیبان تحصیلی ارتباط گرفته و از زمانتون به نحو احسن استفاده کنید.</p>
                        <p><strong>۳-</strong> شما می‌تونید با صرف هزینه کمتر از مشاوره حضوری و البته با کیفیت بالا از خونتون برنامه دقیق درسی رو دریافت کنید.</p>
                        <p><strong>۴-</strong> هر زمان اراده کردی مشاور آنلاین می‌تونه بهت مشاوره بده و راهگشا باشه.</p>
                        <p style="margin-top:10px;"><em>و در نهایت همه ما می‌دونیم که همیشه برای رسیدن به موفقیت، پیگیری و استمرار لازمه و مشاوره آنلاین مدرسه اترک علاوه بر ارائه برنامه درسی، با پیگیری مستمر از دانش‌آموزان پشتیبانی می‌کنه.</em></p>
                    </div>
                </div>
            </div>
        </section>
        <section class="glass-card fade-in-up">
            <div class="grid-2col">
                <div>
                    <h3 style="color:var(--primary-purple); margin-bottom:14px; font-weight:800; display:flex; align-items:center; gap:6px;"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg><span data-editable="sup-ops-title">عملکرد مشاوره و پشتیبان تحصیلی مدرسه اترک چجوریه؟</span></h3>
                    <div style="font-size:14.5px; line-height:2; text-align:justify;" data-editable="sup-ops-desc"><p>بعد از ثبت‌نام، مشاور از طریق اینستاگرام یا تلگرام با دانش‌آموز ارتباط برقرار می‌کنه و طبق برنامه شخصی وی، برنامه درسی و نکات مهم رو به دانش‌آموز متذکر میشه. بله درست متوجه شدید! مشاوره به صورت کاملاً فردی و مختص با شرایط هر دانش‌آموز انجام میشه و در واقع برنامه درسی ارائه شده فقط و فقط خاص آن دانش‌آموز هست. بعد از ارائه برنامه درسی، مشاور به دانش‌آموز کمک می‌کنه تا خودش بتونه مدیر زمان خودش باشه و مطالعه دروس و سایر کارهاش رو درست اولویت‌بندی کنه. در نتیجه دانش‌آموز می‌تونه به یک برنامه دقیق و مناسب، بدون هدر رفت زمان و یا صرف انرژی زیاد دست پیدا کنه.</p></div>
                </div>
                <div class="img-frame-container" id="frame-sup-ops"><img src="${defaultImages.classroom}" class="zoom-img" alt="عملکرد مشاور" id="img-sup-ops" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-sup-ops')">آپلود عکس (مدیریت)</div></div>
            </div>
        </section>
        <section class="glass-card fade-in-up">
            <div class="img-frame-container" style="max-width:550px; margin:0 auto 20px; aspect-ratio:16/9;" id="frame-sup-mid"><img src="${defaultImages.slide2}" class="zoom-img" alt="نقش مشاور" id="img-sup-mid" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-sup-mid')">آپلود عکس سایز متوسط (مدیریت)</div></div>
            <h3 style="text-align:center; color:var(--primary-purple); margin-bottom:14px; font-weight:800; display:flex; align-items:center; justify-content:center; gap:6px;"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg><span data-editable="sup-conclusion-title">مشاوره و پشتیبانی باید چیکار کنه؟!</span></h3>
            <div style="font-size:15px; line-height:2; text-align:justify; max-width:900px; margin:0 auto;" data-editable="sup-conclusion">
                <p style="margin-bottom:12px;">قطعاً این ضرب‌المثل شنیدید که میگن ماهی دستش نده، ماهیگیری یادش بده!</p>
                <p style="margin-bottom:12px;">دقیقاً عملکرد یک مشاور خوب هم به همین صورت هست که در ابتدا طبق برنامه و شرایط خاص دانش‌آموز برنامه درسی رو برای دانش‌آموز تنظیم می‌کنه و بعد از پیگیری‌های مستمر در جهت اجرایی کردن برنامه، طرز تهیه و تنظیم یک برنامه دقیق با مدیریت زمان و اولویت‌بندی امور را به دانش‌آموز یاد میده و رفته‌رفته خود شخص توانایی کامل برنامه‌ریزی و کنترل و مدیریت زمان برای رسیدن به اهدافش را بدست میاره، و هر زمان که تمایل داشت می‌تونه با مشاور تماس و از اون مشورت بگیره. یک مشاور خوب به مرور زمان در طی مسیر راه را به دانش‌آموز نشان میده.</p>
                <p style="margin-bottom:12px;">دوستان من! یادتون نره شما باید در تمامی مراحل زندگیتون خودتون تصمیم بگیرید. البته تصمیم‌های مهم و درست، و مشاور خوب صرفاً یک راهنما و روشنگر برای روشن شدن مسیرتون هست که البته نقش بسیار مهمی در رسیدن شما به اهدافتون داره.</p>
                <p style="font-weight:700; color:var(--accent-pink); text-align:center;">پس به امید رسیدن به آرزوهاتون، با مشاوره آنلاین مدرسه آموزش از راه دور اترک همراه باشید.</p>
            </div>
        </section>
    `,



    'contact-us': `
        <section class="glass-card fade-in-up atrak-contact-page" dir="rtl">
            <div class="online-school-header">
                <div class="online-school-header-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.1 5.18 2 2 0 0 1 5.08 3h3a2 2 0 0 1 2 1.72c.12.92.35 1.81.69 2.66a2 2 0 0 1-.45 2.11L9.05 10.8a16 16 0 0 0 4.15 4.15l1.31-1.27a2 2 0 0 1 2.11-.45c.85.34 1.74.57 2.66.69A2 2 0 0 1 22 16.92Z"></path></svg>
                </div>
                <div>
                    <h1>تماس با ما</h1>
                    <p>برای راهنمایی درباره ثبت‌نام و خدمات آموزشی با مدرسه اترک در ارتباط باشید.</p>
                </div>
            </div>
            <div class="contact-us-grid">
                <a class="contact-us-card" href="tel:09905117017">
                    <span class="contact-us-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.1 5.18 2 2 0 0 1 5.08 3h3a2 2 0 0 1 2 1.72c.12.92.35 1.81.69 2.66a2 2 0 0 1-.45 2.11L9.05 10.8a16 16 0 0 0 4.15 4.15l1.31-1.27a2 2 0 0 1 2.11-.45c.85.34 1.74.57 2.66.69A2 2 0 0 1 22 16.92Z"></path></svg></span>
                    <span><strong>تماس با مدرسه</strong><small>۰۹۹۰۵۱۱۷۰۱۷</small></span>
                    <span class="contact-us-arrow" aria-hidden="true">←</span>
                </a>
                <a class="contact-us-card" href="tel:09397069089">
                    <span class="contact-us-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.1 5.18 2 2 0 0 1 5.08 3h3a2 2 0 0 1 2 1.72c.12.92.35 1.81.69 2.66a2 2 0 0 1-.45 2.11L9.05 10.8a16 16 0 0 0 4.15 4.15l1.31-1.27a2 2 0 0 1 2.11-.45c.85.34 1.74.57 2.66.69A2 2 0 0 1 22 16.92Z"></path></svg></span>
                    <span><strong>شماره تماس دوم</strong><small>۰۹۳۹۷۰۶۹۰۸۹</small></span>
                    <span class="contact-us-arrow" aria-hidden="true">←</span>
                </a>
                <div class="contact-us-card contact-us-address">
                    <span class="contact-us-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"></path><circle cx="12" cy="10" r="2.5"></circle></svg></span>
                    <span><strong>نشانی مدرسه</strong><small>بجنورد، صد متر بالاتر از میدان شهید به سمت هفده شهریور، سمت راست خیابان، طبقه دوم</small></span>
                </div>
            </div>
            <div class="contact-us-actions" style="display:flex !important; flex-wrap:wrap !important; align-items:stretch !important; justify-content:flex-start !important; gap:12px !important; width:100% !important; max-width:100% !important; margin-top:22px !important; overflow:visible !important;">
                <button class="contact-us-primary" type="button" onclick="navigateTo('school')" style="box-sizing:border-box !important; appearance:none !important; -webkit-appearance:none !important; display:inline-flex !important; flex:1 1 155px !important; min-width:145px !important; max-width:100% !important; min-height:50px !important; height:auto !important; margin:0 !important; padding:11px 13px !important; align-items:center !important; justify-content:center !important; gap:8px !important; border:1px solid rgba(255,255,255,.34) !important; border-radius:20px !important; font-family:Vazirmatn, Tahoma, sans-serif !important; font-size:13px !important; font-weight:700 !important; line-height:1.6 !important; letter-spacing:0 !important; text-align:center !important; direction:rtl !important; white-space:nowrap !important; color:#fff !important; background:linear-gradient(115deg,#9d35a8,#d04491) !important; box-shadow:0 3px 9px rgba(91,46,128,.12) !important; text-decoration:none !important; cursor:pointer !important; transition:box-shadow .18s ease !important; transform:none !important; filter:none !important;">آشنایی با مدرسه <span aria-hidden="true">←</span></button>
                <button class="contact-us-secondary" type="button" onclick="navigateTo('faq')" style="box-sizing:border-box !important; appearance:none !important; -webkit-appearance:none !important; display:inline-flex !important; flex:1 1 155px !important; min-width:145px !important; max-width:100% !important; min-height:50px !important; height:auto !important; margin:0 !important; padding:11px 13px !important; align-items:center !important; justify-content:center !important; gap:8px !important; border:1px solid rgba(133,74,163,.30) !important; border-radius:20px !important; font-family:Vazirmatn, Tahoma, sans-serif !important; font-size:13px !important; font-weight:700 !important; line-height:1.6 !important; letter-spacing:0 !important; text-align:center !important; direction:rtl !important; white-space:nowrap !important; color:#673477 !important; background:rgba(255,255,255,.96) !important; box-shadow:0 3px 9px rgba(91,46,128,.10) !important; text-decoration:none !important; cursor:pointer !important; transition:box-shadow .18s ease !important; transform:none !important; filter:none !important;">مشاهده سؤالات متداول</button>
            </div>
        </section>
    `,

    resources: `
        <section class="glass-card fade-in-up">
            <h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg><span data-editable="res-main-title">منابع آموزشی</span></h2>
            <p data-editable="res-intro" style="font-size:15px; line-height:2; text-align:justify; margin-bottom:20px;">منابع آموزشی شامل کتاب‌های درسی و غیر درسی، خلاصه درس و نکات، نمونه سوالات، آزمون‌های آنلاین می‌باشد و دانش‌آموز مدرسه اترک، می‌توانند از طریق همین صفحه از آنها استفاده نمایند.</p>
            <div class="grid-2col" style="margin:20px 0;">
                <div style="font-size:14.5px; line-height:2;" data-editable="res-book-types">
                    <p style="margin-bottom:14px;"><strong>کتاب‌های درسی :</strong> به کتاب‌هایی اطلاق می‌شود که بر طبق برنامه درسی خاص و با هدف معینی که از طرف نهادهای ذیصلاح وزارت آموزش و پرورش مصوب و تهیه شده‌اند و در کلاس‌های درس از آنها استفاده می‌شود.</p>
                    <p><strong>کتاب‌های غیردرسی :</strong> به کتاب‌هایی اطلاق می‌شود که برای مهیا کردن زمینه‌ ایجاد انگیزه برای یادگیری، مکمل، جبران آموزش، افزایش سواد علمی و دانش و پرورش مهارت‌های عملی و افزایش یادگیرندگی برطبق برنامه‌های ویژه و هدف‌هایی تهیه و تنظیم شده و الزاما وابسته به برنامه‌های درسی دوره تحصیلی نیستند.</p>
                </div>
                <div class="img-frame-container" id="frame-res-books"><img src="${defaultImages.srvResources}" class="zoom-img" alt="کتاب‌ها و منابع" id="img-res-books" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-res-books')">آپلود عکس دلخواه (مدیریت)</div></div>
            </div>
            <h3 style="color:var(--primary-purple); margin:25px 0 12px; font-weight:800; display:flex; align-items:center; gap:6px;"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg><span data-editable="res-importance-title">کتاب‌های درسی در بخش آموزش، چه اهمیتی دارد؟</span></h3>
            <div style="font-size:14.5px; line-height:1.9; text-align:justify; color:var(--text-muted);" data-editable="res-importance">
                <p style="margin-bottom:12px;">در بخشی از یافته‌های یکی از محققین در رابطه با عوامل مرتبط با محتوای درس‌ها که سبب بی‌توجهی دانش‌آموزان به مطالب درسی می‌شود به این نتیجه رسید که از منظر دانش‌آموزان، انتزاعی بودن محتوای درسها، مشخص نبودن کاربرد و ضرورت و فایده دروس، عدم ارتباط مطالب درسی با اهداف و نیازهای دانش‌آموزان و زیاد بودن مطالب و حجم مفاهیم عنوان شده در درسهای مختلف به ترتیب رتبه‌های اول تا چهارم بی‌توجهی دانش‌آموزان به مطالب درسی را به خود اختصاص می‌دهند. این امر به خوبی وجود مشکلاتی را در سازماندهی و انتخاب محتوای کتاب‌ها نشان می‌دهد. یافته‌های این مطالعه نشان می‌دهد برای اینکه دانش‌آموزان توجه بیشتری به کتاب‌های درسی کنند لازم است مفاهیم و حجم مطالب درسی آنها کاسته و بر طبق نیاز روزمره دانش‌آموزان تهیه شود. کاربرد، ضرورت و فایده هر درس مشخص و محتوای کتاب‌های درسی به گونه‌ای مناسب سازماندهی گردد.</p>
                <p style="margin-bottom:12px;">در وضعیتی که محتواهای کتاب‌های درسی به شکلی خوب سازماندهی شوند و بتواند در مورد مطالب ارائه شده، دانش‌آموزان را به تفکر انتقادی و تحلیلی وادار کند می‌تواند باعث پرورش تفکر خلاق وی شود.</p>
                <p>از طرفی، گاهی موانع و مشکلاتی در طول یادگیری مطالب کتاب‌های درسی برای دانش‌آموزان ایجاد می‌شود. از جمله این مشکلات انتشار کتاب‌هایی با عنوان کتاب‌های کمک آموزشی است. نتایج یک پژوهش بیانگر این مطلب می‌باشد که نقش کتاب‌های کمک آموزشی در نظام تدوین و طراحی برنامه درسی دوره متوسطه بسیار کمرنگ و ضعیف است و آنها نقش گسترش سواد عمومی از قبیل اطلاعات تاریخی و جانبی دانش‌آموزان است. وی با بیان این مطلب که برنامه درسی دوره متوسطه باید زمینه یادگیری فراوانی برای مراجعه به کتاب‌های غیردرسی فراهم کند، به این باور رسیدند که در بیشتر کتاب‌های‌ کمک آموزشی، دانش‌آموز نقش فعالی ندارد و نویسنده کتاب به جای او می‌اندیشد و بر این استدلال کتاب‌های کمک آموزشی به پرورش خلاقیت و تفکر دانش‌آموزان کمکی نمی‌کند.</p>
            </div>
            <a href="http://www.chap.sch.ir/" target="_blank" rel="noopener noreferrer" aria-label="ورود به سایت چاپ وزارت آموزش و پرورش" class="laser-box-wrapper" style="margin-top: 30px;"><div class="laser-box-inner" style="justify-content: center; gap: 12px;"><svg class="topic-icon-svg" style="width:28px; height:28px; margin:0;" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg><span data-editable="res-chap-link">برای دسترسی رایگان به تمامی دروس آموزشی کلیک کنید</span></div></a>
        </section>
    `,
/* =========================================================
   مسیرهای جدید بخش مقاطع
========================================================= */

'maghta': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>مقاطع تحصیلی</h1>

        <p>
            مسیر آموزشی خود را انتخاب کنید و با محتوای اختصاصی هر مقطع آشنا شوید.
        </p>

    </div>


    <div class="maghta-main-grid">

        <!-- متوسطه اول -->
        <article class="maghta-card">

            <div class="maghta-card-image">

                <svg viewBox="0 0 160 160"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <rect x="30" y="92" width="100" height="12" rx="5"
                          stroke="currentColor" stroke-width="5"/>

                    <path d="M40 92L55 48L80 70L105 48L120 92"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"
                          stroke-linejoin="round"/>

                    <path d="M55 48L80 35L105 48"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <circle cx="80" cy="28" r="8"
                            stroke="currentColor"
                            stroke-width="5"/>

                </svg>

            </div>


            <h2>متوسطه اول</h2>

            <p>
                شروع یک مسیر تازه در دوره متوسطه؛
                آشنایی با درس‌های اصلی، مهارت‌های مطالعه،
                برنامه‌ریزی و تقویت پایه‌های علمی دانش‌آموز.
            </p>

            <div class="maghta-topics">
                پایه هفتم · پایه هشتم · پایه نهم
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m1')" type="button">
                ورود
            </button>

        </article>


        <!-- متوسطه دوم -->
        <article class="maghta-card">

            <div class="maghta-card-image">

                <svg viewBox="0 0 160 160"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <path d="M35 70L80 43L125 70L80 97L35 70Z"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linejoin="round"/>

                    <path d="M52 80V105C52 118 64 128 80 128C96 128 108 118 108 105V80"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"/>

                    <path d="M125 70V104"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"/>

                    <circle cx="125" cy="111" r="7"
                            stroke="currentColor"
                            stroke-width="5"/>

                </svg>

            </div>


            <h2>متوسطه دوم</h2>

            <p>
                ورود به مرحله‌ای تازه از تحصیل؛
                تقویت پایه‌های علمی، تعمیق آموخته‌ها
                و آماده‌شدن برای مسیر آموزشی آینده.
            </p>

            <div class="maghta-topics">
                پایه دهم · پایه یازدهم · پایه دوازدهم
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m2')" type="button">
                ورود
            </button>

        </article>


        <!-- کاردانش -->
        <article class="maghta-card">

            <div class="maghta-card-image">

                <svg viewBox="0 0 160 160"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <circle cx="80" cy="80" r="43"
                            stroke="currentColor"
                            stroke-width="6"/>

                    <path d="M80 37V23"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"/>

                    <path d="M80 137V123"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"/>

                    <path d="M37 80H23"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"/>

                    <path d="M137 80H123"
                          stroke="currentColor"
                          stroke-width="6"
                          stroke-linecap="round"/>

                    <circle cx="80" cy="80" r="14"
                            stroke="currentColor"
                            stroke-width="6"/>

                </svg>

            </div>


            <h2>کاردانش</h2>

            <p></p>

            <div class="maghta-topics">
                
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-kardanesh')" type="button">
                ورود
            </button>

        </article>

    </div>

</section>
`,


'maghta-m1': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>متوسطه اول</h1>

        <p>
            پایه تحصیلی موردنظر خود را انتخاب کنید.
        </p>

    </div>


    <div class="maghta-grade-grid">

        <article class="maghta-grade-card">

            <div class="maghta-grade-image">

                <svg viewBox="0 0 120 120"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <rect x="25" y="38" width="70" height="50"
                          rx="8"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M38 52H82"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <path d="M38 66H70"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <circle cx="82" cy="74" r="5"
                            fill="currentColor"/>

                </svg>

            </div>

            <h2>پایه هفتم</h2>

            <p>
                شروع دوره متوسطه اول؛
                تقویت پایه‌های درسی، آشنایی با فضای جدید مدرسه
                و شکل‌دادن عادت‌های درست مطالعه.
            </p>

            <div class="maghta-topics">
                قرآن · پیام‌های آسمانی · فارسی · ریاضی · علوم
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m1-p7')" type="button">
                ورود
            </button>

        </article>


        <article class="maghta-grade-card">

            <div class="maghta-grade-image">

                <svg viewBox="0 0 120 120"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <path d="M22 83H98"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <path d="M30 83V47H90V83"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M40 47V37H80V47"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M45 60H75"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <path d="M45 70H67"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                </svg>

            </div>

            <h2>پایه هشتم</h2>

            <p>
                مرحله‌ای برای عمیق‌تر کردن مفاهیم درسی،
                تقویت مهارت‌های یادگیری و آماده‌شدن
                برای سال پایانی متوسطه اول.
            </p>

            <div class="maghta-topics">
                فارسی · ریاضی · علوم · مطالعات اجتماعی · عربی · انگلیسی
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m1-p8')" type="button">
                ورود
            </button>

        </article>


        <article class="maghta-grade-card">

            <div class="maghta-grade-image">

                <svg viewBox="0 0 120 120"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <path d="M20 88H100"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <path d="M30 88V52L60 35L90 52V88"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linejoin="round"/>

                    <path d="M48 88V65H72V88"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <circle cx="60" cy="51" r="6"
                            stroke="currentColor"
                            stroke-width="4"/>

                </svg>

            </div>

            <h2>پایه نهم</h2>

            <p>
                سال پایانی متوسطه اول؛
                تمرکز بر جمع‌بندی آموخته‌ها،
                تقویت توانایی‌های تحصیلی و شناخت مسیر ادامه تحصیل.
            </p>

            <div class="maghta-topics">
                دروس اصلی · جمع‌بندی · شناخت مسیر تحصیلی
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m1-p9')" type="button">
                ورود
            </button>

        </article>

    </div>

</section>
`,


'maghta-m2': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>متوسطه دوم</h1>

        <p>
            پایه تحصیلی موردنظر خود را انتخاب کنید.
        </p>

    </div>


    <div class="maghta-grade-grid">

        <article class="maghta-grade-card">

            <div class="maghta-grade-image">

                <svg viewBox="0 0 120 120"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <path d="M20 82L60 35L100 82"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"
                          stroke-linejoin="round"/>

                    <path d="M34 68V92H86V68"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M48 92V74H72V92"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <circle cx="60" cy="51" r="6"
                            stroke="currentColor"
                            stroke-width="4"/>

                </svg>

            </div>

            <h2>پایه دهم</h2>

            <p>
                آغاز متوسطه دوم؛ ساختن پایه‌ای قوی
                برای درس‌های تخصصی و پیدا کردن مسیر آموزشی مناسب.
            </p>

            <div class="maghta-topics">
                دروس پایه · تقویت علمی · شناخت مسیر آموزشی
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m2-p10')" type="button">
                ورود
            </button>

        </article>


        <article class="maghta-grade-card">

            <div class="maghta-grade-image">

                <svg viewBox="0 0 120 120"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <rect x="25" y="30" width="70" height="62"
                          rx="8"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M40 47H80"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <path d="M40 62H80"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                    <path d="M40 77H67"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                </svg>

            </div>

            <h2>پایه یازدهم</h2>

            <p>
                سال تثبیت و تقویت آموخته‌ها؛
                تمرکز بیشتر بر مفاهیم تخصصی
                و آمادگی برای مرحله نهایی تحصیل.
            </p>

            <div class="maghta-topics">
                تعمیق مفاهیم · مهارت حل مسئله · آمادگی تحصیلی
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m2-p11')" type="button">
                ورود
            </button>

        </article>


        <article class="maghta-grade-card">

            <div class="maghta-grade-image">

                <svg viewBox="0 0 120 120"
                     fill="none"
                     xmlns="http://www.w3.org/2000/svg">

                    <path d="M25 78L60 32L95 78"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linejoin="round"/>

                    <path d="M38 78V94H82V78"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M50 94V70H70V94"
                          stroke="currentColor"
                          stroke-width="5"/>

                    <path d="M60 32V20"
                          stroke="currentColor"
                          stroke-width="5"
                          stroke-linecap="round"/>

                </svg>

            </div>

            <h2>پایه دوازدهم</h2>

            <p>
                مرحله پایانی متوسطه؛
                جمع‌بندی دانش، آمادگی برای آینده تحصیلی
                و ورود به مسیر تازه زندگی.
            </p>

            <div class="maghta-topics">
                جمع‌بندی · آمادگی آینده · مسیر تحصیلی
            </div>

            <button
                class="maghta-enter"
                onclick="navigateTo('maghta-m2-p12')" type="button">
                ورود
            </button>

        </article>

    </div>

</section>
`,


'maghta-kardanesh': `
<section class="maghta-page">
    <div class="maghta-page-header">
        <h1 data-editable="kardanesh-page-title">کاردانش و مهارت‌آموزی</h1>
        <p data-editable="kardanesh-page-subtitle">معرفی شاخه مهارتی و فنی</p>
    </div>

    <div class="glass-card">
        <h2 data-editable="kardanesh-intro-title">کاردانش و مهارت‌آموزی</h2>
        <p data-editable="kardanesh-intro-text" style="line-height:2;">
            این بخش برای معرفی مسیرهای مهارتی، فنی و کاربردی کاردانش در مدرسه اترک طراحی شده است.
        </p>
    </div>

    <div class="maghta-main-grid">
        <article class="maghta-card">
            <div class="maghta-card-image"><svg viewBox="0 0 160 160" fill="none"><circle cx="80" cy="80" r="42" stroke="currentColor" stroke-width="6"></circle><path d="M55 80h50M80 55v50" stroke="currentColor" stroke-width="6" stroke-linecap="round"></path></svg></div>
            <h2 data-editable="kardanesh-skill-title">مهارت‌های فنی</h2>
            <p data-editable="kardanesh-skill-text">معرفی مهارت‌های کاربردی و فنی قابل ارائه در این بخش.</p>
        </article>
        <article class="maghta-card">
            <div class="maghta-card-image"><svg viewBox="0 0 160 160" fill="none"><rect x="42" y="35" width="76" height="90" rx="8" stroke="currentColor" stroke-width="6"></rect><path d="M58 58h44M58 80h44M58 102h30" stroke="currentColor" stroke-width="6" stroke-linecap="round"></path></svg></div>
            <h2 data-editable="kardanesh-resource-title">منابع مهارتی</h2>
            <p data-editable="kardanesh-resource-text">این قسمت برای معرفی منابع، فایل‌ها و مطالب مرتبط با مهارت‌آموزی آماده شده است.</p>
        </article>
        <article class="maghta-card">
            <div class="maghta-card-image"><svg viewBox="0 0 160 160" fill="none"><path d="M35 105h90M48 105V65h20v40M72 105V48h20v57M96 105V58h20v47" stroke="currentColor" stroke-width="6" stroke-linejoin="round"></path></svg></div>
            <h2 data-editable="kardanesh-path-title">مسیر مهارت‌آموزی</h2>
            <p data-editable="kardanesh-path-text">توضیح مسیر یادگیری، تمرین و توسعه مهارت‌ها در مدرسه.</p>
        </article>
    </div>
</section>
`,


/* =========================================================
   صفحات اختصاصی پایه‌ها
========================================================= */

'maghta-m1-p7': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>پایه هفتم</h1>

        <p>
            صفحه اختصاصی پایه هفتم در بخش جدید مقاطع.
        </p>

    </div>

    <div class="glass-card">

        <h2>پایه هفتم</h2>

        <p class="grade-coming-soon" style="line-height:2;">این بخش به‌زودی فعال می‌شود.</p>

    </div>

</section>
`,


'maghta-m1-p8': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>پایه هشتم</h1>

        <p>
            صفحه اختصاصی پایه هشتم در بخش جدید مقاطع.
        </p>

    </div>

    <div class="glass-card">

        <h2>پایه هشتم</h2>

        <p class="grade-coming-soon" style="line-height:2;">این بخش به‌زودی فعال می‌شود.</p>

    </div>

</section>
`,


'maghta-m1-p9': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>پایه نهم</h1>

        <p>
            صفحه اختصاصی پایه نهم در بخش جدید مقاطع.
        </p>

    </div>

    <div class="glass-card">

        <h2>پایه نهم</h2>

        <p class="grade-coming-soon" style="line-height:2;">این بخش به‌زودی فعال می‌شود.</p>

    </div>

</section>
`,


'maghta-m2-p10': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>پایه دهم</h1>

        <p>
            صفحه اختصاصی پایه دهم در بخش جدید مقاطع.
        </p>

    </div>

    <div class="glass-card">

        <h2>پایه دهم</h2>

        <p class="grade-coming-soon" style="line-height:2;">این بخش به‌زودی فعال می‌شود.</p>

    </div>

</section>
`,


'maghta-m2-p11': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>پایه یازدهم</h1>

        <p>
            صفحه اختصاصی پایه یازدهم در بخش جدید مقاطع.
        </p>

    </div>

    <div class="glass-card">

        <h2>پایه یازدهم</h2>

        <p class="grade-coming-soon" style="line-height:2;">این بخش به‌زودی فعال می‌شود.</p>

    </div>

</section>
`,


'maghta-m2-p12': `
<section class="maghta-page">

    <div class="maghta-page-header">

        <h1>پایه دوازدهم</h1>

        <p>
            صفحه اختصاصی پایه دوازدهم در بخش جدید مقاطع.
        </p>

    </div>

    <div class="glass-card">

        <h2>پایه دوازدهم</h2>

        <p class="grade-coming-soon" style="line-height:2;">این بخش به‌زودی فعال می‌شود.</p>

    </div>

</section>
`,
    certificate: `
        <section class="glass-card fade-in-up">
            <h2 class="card-title"><svg class="inline-icon topic-icon-svg" onclick="openIconPicker(event, this)" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"></path></svg><span data-editable="cert-main-title">صدور مدرک رسمی از وزارت آموزش و پرورش</span></h2>
            <p data-editable="cert-desc" style="font-size:16px; line-height:2.1; text-align:justify; font-weight:700; color:var(--primary-purple); margin-bottom:25px;">با تحصیل در مدرسه آموزش از راه دور اترک موفق به اخذ مدرک تحصیلی نظام جدید (دیپلم) و نظام قدیم (دیپلم و پیش دانشگاهی) وزارت آموزش و پرورش شوید.</p>
            <div class="drilldown-grid" style="grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));">
                <div class="img-frame-container" style="aspect-ratio:16/10;" id="frame-cert-1"><img src="${defaultImages.srvCert}" class="zoom-img" alt="مدرک ۱" id="img-cert-1" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-cert-1')">آپلود نمونه مدرک دیپلم</div></div>
                <div class="img-frame-container" style="aspect-ratio:16/10;" id="frame-cert-2"><img src="${defaultImages.slide1}" class="zoom-img" alt="مدرک ۲" id="img-cert-2" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-cert-2')">آپلود تاییدیه آموزش و پرورش</div></div>
                <div class="img-frame-container" style="aspect-ratio:16/10;" id="frame-cert-3"><img src="${defaultImages.slide2}" class="zoom-img" alt="مدرک ۳" id="img-cert-3" decoding="async" loading="lazy"><div class="img-upload-overlay" onclick="triggerImageUpload('img-cert-3')">آپلود گواهی مهارت و فارغ‌التحصیلی</div></div>
            </div>
            <div style="margin-top:25px; padding:10px 15px; border-radius:10px; background:rgba(255,255,255,0.15); border:1px solid rgba(255,255,255,0.25); text-align:center;"><span style="font-size:11px; opacity:0.75; letter-spacing:1px;" data-editable="cert-small-atrak">اترک</span></div>
        </section>
    `
});

;
