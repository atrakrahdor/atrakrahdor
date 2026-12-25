/* Atrak Calendar v5 — same verified calendar core with a phone-first responsive experience. */
(function () {
  'use strict';
  if (window.__atrakCalendarInstalled) return;
  window.__atrakCalendarInstalled = true;

  var ROOT_ID = 'atrakCalendarRoot';
  var TEHRAN_TZ = 'Asia/Tehran';
  var MONTHS = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
  var WEEKDAYS = ['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
  var HIJRI_MONTHS = ['محرم','صفر','ربیع‌الاول','ربیع‌الثانی','جمادی‌الاول','جمادی‌الثانی','رجب','شعبان','رمضان','شوال','ذی‌القعده','ذی‌الحجه'];
  var nf = new Intl.NumberFormat('fa-IR', {useGrouping:false, maximumFractionDigits:0});
var EVENTS_1405 = {
    "1-1":[{"text":"عید سعید فطر","type":"holiday"},{"text":"آغاز نوروز","type":"holiday"}],
    "1-2":[{"text":"تعطیل به مناسبت عید سعید فطر","type":"holiday"},{"text":"عید نوروز","type":"holiday"},{"text":"آغاز عملیات فتح‌المبین","type":"national"},{"text":"روز جهانی آب","type":"world"}],
    "1-3":[{"text":"عید نوروز","type":"holiday"},{"text":"روز جهانی هواشناسی","type":"world"}],
    "1-4":[{"text":"عید نوروز","type":"holiday"}],
    "1-6":[{"text":"زادروز زرتشت پیامبر","type":"national"}],
    "1-7":[{"text":"روز هنرهای نمایشی","type":"national"}],
    "1-12":[{"text":"روز جمهوری اسلامی ایران","type":"holiday"}],
    "1-13":[{"text":"روز طبیعت","type":"holiday"}],
    "1-15":[{"text":"روز ذخایر ژنتیکی و زیستی","type":"national"}],
    "1-17":[{"text":"روز فرهنگ پهلوانی و ورزش زورخانه‌ای","type":"national"}],
    "1-18":[{"text":"روز سلامتی","type":"national"}],
    "1-20":[{"text":"روز ملی فناوری هسته‌ای","type":"national"},{"text":"روز هنر انقلاب اسلامی","type":"national"},{"text":"شهادت سید مرتضی آوینی","type":"national"}],
    "1-21":[{"text":"شهادت امیر سپهبد علی صیاد شیرازی","type":"national"},{"text":"تأسیس بنیاد مسکن انقلاب اسلامی","type":"national"}],
    "1-25":[{"text":"شهادت امام جعفر صادق (ع)","type":"holiday"},{"text":"بزرگداشت عطار نیشابوری","type":"national"}],
    "1-29":[{"text":"روز ارتش جمهوری اسلامی و نیروی زمینی","type":"national"}],
    "1-30":[{"text":"ولادت حضرت معصومه (س)","type":"religious"},{"text":"روز دختران","type":"national"},{"text":"روز آزمایشگاهیان","type":"national"}],
    "1-31":[{"text":"روز گندم و نان","type":"national"}],
    "2-1":[{"text":"بزرگداشت سعدی","type":"national"},{"text":"روز نثر فارسی","type":"national"},{"text":"روز شهدای ورزشکار","type":"national"}],
    "2-2":[{"text":"تأسیس سپاه پاسداران انقلاب اسلامی","type":"national"},{"text":"روز زمین پاک","type":"world"}],
    "2-3":[{"text":"تجلیل از امامزادگان و بقاع متبرکه","type":"national"},{"text":"بزرگداشت حضرت صالح بن موسی کاظم (ع)","type":"religious"},{"text":"بزرگداشت شیخ بهایی","type":"national"},{"text":"روز معماری","type":"national"},{"text":"شهادت امیر سپهبد قرنی","type":"national"}],
    "2-4":[{"text":"بزرگداشت حضرت احمد بن موسی شاهچراغ (ع)","type":"religious"}],
    "2-5":[{"text":"شکست حمله نظامی آمریکا به ایران در طبس","type":"national"}],
    "2-7":[{"text":"روز ایمنی حمل و نقل","type":"national"}],
    "2-9":[{"text":"ولادت امام رضا (ع)","type":"religious"},{"text":"روز شوراها","type":"national"},{"text":"روز روانشناس و مشاور","type":"national"}],
    "2-10":[{"text":"روز ملی خلیج فارس","type":"national"}],
    "2-11":[{"text":"روز جهانی کار و کارگر","type":"world"}],
    "2-12":[{"text":"شهادت استاد مرتضی مطهری","type":"national"},{"text":"روز معلم","type":"national"}],
    "2-15":[{"text":"بزرگداشت شیخ صدوق","type":"national"},{"text":"روز صنعت بتن آماده","type":"national"},{"text":"روز جهانی ماما","type":"world"}],
    "2-18":[{"text":"روز بیماری‌های خاص و صعب‌العلاج","type":"national"},{"text":"روز جهانی صلیب سرخ و هلال احمر","type":"world"}],
    "2-19":[{"text":"بزرگداشت شیخ کلینی","type":"national"},{"text":"روز اسناد ملی و میراث مکتوب","type":"national"}],
    "2-20":[{"text":"روز گل محمدی و گلاب","type":"national"}],
    "2-22":[{"text":"روز مشاغل خانگی و تولید خانواده‌محور","type":"national"}],
    "2-25":[{"text":"بزرگداشت حکیم ابوالقاسم فردوسی","type":"national"},{"text":"روز پاسداشت زبان فارسی","type":"national"}],
    "2-27":[{"text":"شهادت امام محمد تقی (ع)","type":"religious"},{"text":"روز ارتباطات و روابط عمومی","type":"national"}],
    "2-28":[{"text":"سالروز ازدواج حضرت علی (ع) و حضرت فاطمه (س)","type":"religious"},{"text":"روز ازدواج","type":"national"},{"text":"بزرگداشت حکیم عمر خیام","type":"national"},{"text":"روز جهانی موزه و میراث فرهنگی","type":"world"}],
    "2-30":[{"text":"روز ملی جمعیت","type":"national"},{"text":"روز شهدای خدمت","type":"national"}],
    "2-31":[{"text":"روز اهدای عضو، اهدای زندگی","type":"national"},{"text":"روز بوم‌گردی","type":"national"}],
    "3-1":[{"text":"روز بهره‌وری و بهینه‌سازی مصرف","type":"national"},{"text":"بزرگداشت ملاصدرا","type":"national"}],
    "3-2":[{"text":"شهادت زائران خانه خدا به دست مأموران آل سعود","type":"national"}],
    "3-3":[{"text":"شهادت امام محمد باقر (ع)","type":"religious"},{"text":"فتح خرمشهر در عملیات بیت‌المقدس","type":"national"},{"text":"روز مقاومت، ایثار و پیروزی","type":"national"}],
    "3-4":[{"text":"روز دزفول","type":"national"},{"text":"روز مقاومت و پایداری","type":"national"}],
    "3-5":[{"text":"روز عرفه (روز نیایش)","type":"religious"},{"text":"روز نسیم مهر (حمایت از خانواده زندانیان)","type":"national"}],
    "3-6":[{"text":"عید سعید قربان","type":"holiday"},{"text":"آغاز دهه امامت و ولایت","type":"religious"}],
    "3-7":[{"text":"افتتاح اولین دوره مجلس شورای اسلامی","type":"national"},{"text":"روز نقشه‌برداری","type":"national"}],
    "3-8":[{"text":"روز مشاور املاک","type":"national"}],
    "3-10":[{"text":"روز جهانی بدون دخانیات","type":"world"}],
    "3-11":[{"text":"ولادت امام علی النقی الهادی (ع)","type":"religious"}],
    "3-14":[{"text":"عید سعید غدیر خم","type":"holiday"},{"text":"رحلت امام خمینی","type":"holiday"},{"text":"انتخاب آیت‌الله خامنه‌ای به رهبری","type":"national"}],
    "3-15":[{"text":"قیام خونین ۱۵ خرداد","type":"holiday"},{"text":"روز جهانی محیط زیست","type":"world"}],
    "3-16":[{"text":"ولادت امام موسی کاظم (ع)","type":"religious"}],
    "3-20":[{"text":"مباهله پیامبر اسلام (ص)","type":"religious"},{"text":"روز صنایع دستی","type":"national"},{"text":"روز ملی فرش","type":"national"}],
    "3-21":[{"text":"روز خانواده و تکریم بازنشستگان","type":"national"}],
    "3-23":[{"text":"روز شهدای اقتدار و اتحاد ملی","type":"national"}],
    "3-26":[{"text":"آغاز سال ۱۴۴۸ هجری قمری","type":"national"},{"text":"بزرگداشت محتشم کاشانی","type":"national"},{"text":"روز شعر و ادبیات آیینی","type":"national"},{"text":"شهادت بخارایی، امانی، صفار هرندی و نیک‌نژاد","type":"national"}],
    "3-27":[{"text":"روز امر به معروف و نهی از منکر","type":"national"},{"text":"روز جهاد کشاورزی","type":"national"},{"text":"تشکیل جهاد سازندگی","type":"national"},{"text":"روز جهانی بیابان‌زدایی","type":"world"}],
    "3-29":[{"text":"درگذشت دکتر علی شریعتی","type":"national"}],
    "3-30":[{"text":"شهادت زائران حرم رضوی","type":"national"},{"text":"روز صنعت موتور سیکلت","type":"national"}],
    "3-31":[{"text":"شهادت دکتر مصطفی چمران","type":"national"},{"text":"روز بسیج استادان","type":"national"}],
    "4-1":[{"text":"روز تبلیغ و اطلاع‌رسانی دینی","type":"national"},{"text":"تأسیس سازمان تبلیغات اسلامی","type":"national"},{"text":"روز اصناف","type":"national"}],
    "4-3":[{"text":"تاسوعای حسینی","type":"holiday"}],
    "4-4":[{"text":"عاشورای حسینی","type":"holiday"}],
    "4-5":[{"text":"تجلیل از اسرا و مفقودان","type":"national"},{"text":"روز صنعت ابزارآلات","type":"national"},{"text":"روز جهانی مبارزه با مواد مخدر","type":"world"}],
    "4-6":[{"text":"شهادت امام زین‌العابدین (ع)","type":"religious"},{"text":"روز عینک‌سازی و بینایی‌سنجی","type":"national"}],
    "4-7":[{"text":"شهادت آیت‌الله دکتر بهشتی","type":"national"},{"text":"روز قوه قضاییه","type":"national"},{"text":"بمباران شیمیایی شهر سردشت","type":"national"}],
    "4-8":[{"text":"روز مبارزه با سلاح‌های شیمیایی و میکروبی","type":"national"}],
    "4-10":[{"text":"روز صنعت و معدن","type":"national"},{"text":"روز دیپلماسی فرهنگی و تعامل با جهان","type":"national"},{"text":"آزادسازی شهر مهران","type":"national"},{"text":"بزرگداشت صائب تبریزی","type":"national"}],
    "4-12":[{"text":"حمله ناوگان آمریکا به هواپیمای مسافربری جمهوری اسلامی ایران","type":"national"},{"text":"روز افشای حقوق بشر آمریکایی","type":"national"},{"text":"بزرگداشت علامه امینی","type":"national"},{"text":"حمایت از تولید ملی و مبارزه با قاچاق کالا","type":"national"},{"text":"روز خیاط، صنعت نساجی و پوشاک","type":"national"}],
    "4-14":[{"text":"روز قلم","type":"national"},{"text":"روز شهرداری و دهیاری","type":"national"}],
    "4-16":[{"text":"روز مالیات","type":"national"}],
    "4-18":[{"text":"روز ادبیات کودکان و نوجوانان","type":"national"},{"text":"روز صنعت قیر و آسفالت","type":"national"}],
    "4-19":[{"text":"شهادت امام زین‌العابدین (ع) به روایتی","type":"religious"}],
    "4-21":[{"text":"روز عفاف و حجاب","type":"national"}],
    "4-22":[{"text":"بزرگداشت خوارزمی","type":"national"},{"text":"روز فناوری اطلاعات","type":"national"}],
    "4-23":[{"text":"روز گفتگو و تعامل سازنده با جهان","type":"national"}],
    "4-25":[{"text":"روز بهزیستی و تأمین اجتماعی","type":"national"}],
    "4-26":[{"text":"تأسیس نهاد شورای نگهبان","type":"national"}],
    "4-27":[{"text":"ولادت امام محمدباقر (ع) به روایتی","type":"religious"},{"text":"اعلام پذیرش قطعنامه ۵۹۸ شورای امنیت از سوی ایران","type":"national"}],
    "4-30":[{"text":"روز خلبان","type":"national"}],
    "4-31":[{"text":"شهادت امام حسن مجتبی (ع) به روایتی","type":"religious"},{"text":"بزرگداشت سلمان فارسی","type":"national"}],
    "5-4":[{"text":"بزرگداشت شیخ صفی‌الدین اردبیلی","type":"national"}],
    "5-5":[{"text":"سالروز عملیات افتخارآفرین مرصاد","type":"national"}],
    "5-6":[{"text":"روز کارآفرینی و آموزش‌های فنی و حرفه‌ای","type":"national"}],
    "5-8":[{"text":"بزرگداشت شیخ شهاب‌الدین سهروردی","type":"national"},{"text":"روز زنجان","type":"national"}],
    "5-9":[{"text":"روز اهدای خون","type":"national"}],
    "5-10":[{"text":"روز جهانی شیر مادر","type":"world"}],
    "5-13":[{"text":"اربعین حسینی","type":"holiday"}],
    "5-14":[{"text":"صدور فرمان مشروطیت","type":"national"},{"text":"روز حقوق بشر اسلامی و کرامت انسانی","type":"national"}],
    "5-15":[{"text":"شهادت امیر سرلشکر خلبان عباس بابایی","type":"national"},{"text":"انفجار بمب اتمی آمریکا در هیروشیما","type":"world"}],
    "5-16":[{"text":"تشکیل جهاد دانشگاهی","type":"national"}],
    "5-17":[{"text":"روز خبرنگار","type":"national"},{"text":"سالروز شهادت محمود صارمی","type":"national"}],
    "5-18":[{"text":"بزرگداشت شهدای مدافع حرم","type":"national"}],
    "5-20":[{"text":"روز وقف","type":"national"}],
    "5-21":[{"text":"رحلت حضرت رسول اکرم (ص)","type":"holiday"},{"text":"شهادت امام حسن مجتبی (ع)","type":"holiday"},{"text":"روز حمایت از صنایع کوچک","type":"national"}],
    "5-22":[{"text":"شهادت امام رضا (ع)","type":"holiday"},{"text":"روز تشکل‌ها و مشارکت‌های اجتماعی","type":"national"}],
    "5-23":[{"text":"هجرت حضرت رسول اکرم (ص) از مکه به مدینه","type":"religious"},{"text":"روز مقاومت اسلامی","type":"national"}],
    "5-26":[{"text":"آغاز بازگشت آزادگان به میهن اسلامی","type":"national"}],
    "5-28":[{"text":"کودتای آمریکا برای بازگرداندن شاه","type":"national"},{"text":"گشایش مجلس خبرگان","type":"national"}],
    "5-30":[{"text":"شهادت امام حسن عسکری (ع)","type":"holiday"},{"text":"آغاز امامت حضرت ولیعصر (عج)","type":"holiday"},{"text":"بزرگداشت علامه مجلسی","type":"national"},{"text":"روز جهانی مسجد","type":"world"}],
    "5-31":[{"text":"روز صنعت دفاعی","type":"national"},{"text":"روز عسل","type":"national"}],
    "6-1":[{"text":"بزرگداشت ابوعلی سینا","type":"national"},{"text":"روز پزشک","type":"national"},{"text":"روز همدان","type":"national"}],
    "6-2":[{"text":"آغاز هفته دولت","type":"national"}],
    "6-3":[{"text":"ولادت حضرت رسول اکرم (ص) به روایت اهل سنت","type":"religious"},{"text":"آغاز هفته وحدت","type":"national"},{"text":"اشغال ایران توسط متفقین","type":"national"}],
    "6-4":[{"text":"روز کارمند","type":"national"}],
    "6-5":[{"text":"روز سیستان و بلوچستان","type":"national"},{"text":"بزرگداشت محمدبن زکریای رازی","type":"national"},{"text":"روز داروسازی","type":"national"},{"text":"روز کُشتی","type":"national"}],
    "6-8":[{"text":"ولادت حضرت رسول اکرم (ص)","type":"religious"},{"text":"ولادت امام جعفر صادق (ع)","type":"holiday"},{"text":"روز اخلاق و مهرورزی","type":"national"},{"text":"روز مبارزه با تروریسم","type":"national"},{"text":"شهادت شهیدان رجایی و باهنر","type":"national"}],
    "6-10":[{"text":"روز بانکداری اسلامی","type":"national"},{"text":"تشکیل قرارگاه پدافند هوایی خاتم‌الانبیا","type":"national"}],
    "6-11":[{"text":"روز صنعت چاپ","type":"national"}],
    "6-12":[{"text":"روز مبارزه با استعمار انگلیس","type":"national"},{"text":"شهادت رئیسعلی دلواری","type":"national"},{"text":"روز بهورز","type":"national"}],
    "6-13":[{"text":"روز تعاون","type":"national"},{"text":"بزرگداشت ابوریحان بیرونی","type":"national"},{"text":"روز مردم‌شناسی","type":"national"},{"text":"روز علوم پایه","type":"national"},{"text":"سالروز زلزله فردوس در سال ۱۳۴۷","type":"national"},{"text":"روز حرکت‌های جهادی و امداد مردمی","type":"national"}],
    "6-14":[{"text":"روز قم","type":"national"}],
    "6-17":[{"text":"قیام ۱۷ شهریور","type":"national"}],
    "6-19":[{"text":"وفات آیت‌الله سید محمود طالقانی","type":"national"}],
    "6-21":[{"text":"روز سینما","type":"national"}],
    "6-25":[{"text":"ولادت حضرت عبدالعظیم حسنی (ع)","type":"religious"},{"text":"روز کفاش، صنعت کفش و چرم","type":"national"},{"text":"روز خرما","type":"national"}],
    "6-26":[{"text":"روز فوریت‌های پزشکی (اورژانس)","type":"national"}],
    "6-27":[{"text":"روز شعر و ادب فارسی","type":"national"},{"text":"بزرگداشت استاد شهریار","type":"national"}],
    "6-29":[{"text":"ولادت امام حسن عسکری (ع)","type":"religious"}],
    "6-31":[{"text":"وفات حضرت معصومه (س)","type":"religious"},{"text":"آغاز جنگ تحمیلی","type":"national"},{"text":"آغاز هفته دفاع مقدس","type":"national"}],
    "7-1":[{"text":"روز پرچم","type":"national"}],
    "7-2":[{"text":"بزرگداشت شهدای منا","type":"national"}],
    "7-4":[{"text":"روز سرباز","type":"national"}],
    "7-5":[{"text":"روز گردشگری","type":"national"},{"text":"شکست حصر آبادان","type":"national"},{"text":"روز جهانی جهانگردی","type":"world"}],
    "7-7":[{"text":"بزرگداشت فرماندهان شهید دفاع مقدس","type":"national"},{"text":"شهادت سرداران فلاحی، فکوری، نامجو، کلاهدوز و جهان‌آرا","type":"national"},{"text":"روز آتش‌نشانی و ایمنی","type":"national"},{"text":"بزرگداشت شمس","type":"national"}],
    "7-8":[{"text":"بزرگداشت مولوی","type":"national"},{"text":"روز جهانی دریانوردی","type":"world"},{"text":"روز جهانی ناشنوایان","type":"world"}],
    "7-9":[{"text":"روز جهانی سالمندان","type":"world"}],
    "7-10":[{"text":"روز نخبگان","type":"national"}],
    "7-13":[{"text":"روز نیروی انتظامی","type":"national"}],
    "7-14":[{"text":"روز دامپزشکی","type":"national"}],
    "7-15":[{"text":"روز روستا و عشایر","type":"national"},{"text":"روز جهانی حماسه فلسطین","type":"world"}],
    "7-16":[{"text":"روز جهانی کودک","type":"world"}],
    "7-17":[{"text":"روز جهانی پست","type":"world"}],
    "7-20":[{"text":"بزرگداشت حافظ","type":"national"}],
    "7-22":[{"text":"روز جهانی استاندارد","type":"world"}],
    "7-23":[{"text":"روز جهانی نابینایان (عصای سفید)","type":"world"}],
    "7-24":[{"text":"ولادت حضرت زینب (س)","type":"religious"},{"text":"روز پرستار","type":"national"},{"text":"روز ملی پارالمپیک","type":"national"},{"text":"روز پیوند اولیا و مربیان","type":"national"},{"text":"روز صنعت آسانسور و پله برقی","type":"national"},{"text":"روز جهانی غذا","type":"world"}],
    "7-26":[{"text":"روز تربیت بدنی و ورزش","type":"national"}],
    "7-29":[{"text":"روز صادرات","type":"national"}],
    "8-1":[{"text":"بزرگداشت ابوالفضل بیهقی","type":"national"},{"text":"روز آمار و برنامه‌ریزی","type":"national"},{"text":"روز صنعت ساختمان","type":"national"}],
    "8-2":[{"text":"شهادت حضرت فاطمه زهرا (س) به روایتی","type":"religious"}],
    "8-5":[{"text":"روز زعفران","type":"national"}],
    "8-7":[{"text":"روز انار","type":"national"}],
    "8-8":[{"text":"شهادت محمد حسین فهمیده","type":"national"},{"text":"روز نوجوان و بسیج دانش‌آموزی","type":"national"},{"text":"روز پدافند غیرعامل","type":"national"},{"text":"روز محیط‌بان","type":"national"}],
    "8-13":[{"text":"تسخیر سفارت آمریکا","type":"national"},{"text":"روز ملی مبارزه با استکبار جهانی","type":"national"},{"text":"روز دانش‌آموز","type":"national"}],
    "8-14":[{"text":"روز فرهنگ عمومی","type":"national"},{"text":"روز مازندران","type":"national"}],
    "8-18":[{"text":"روز کیفیت","type":"national"}],
    "8-19":[{"text":"روز جهانی علم در خدمت صلح و توسعه","type":"world"}],
    "8-21":[{"text":"روز هوافضا","type":"national"}],
    "8-22":[{"text":"شهادت حضرت فاطمه زهرا (س)","type":"holiday"}],
    "8-24":[{"text":"روز کتاب، کتابخوانی و کتابدار","type":"national"},{"text":"بزرگداشت آیت‌الله سید محمدحسین طباطبایی","type":"national"}],
    "8-25":[{"text":"روز صنعت نوشت‌افزار","type":"national"},{"text":"روز اصفهان","type":"national"}],
    "8-26":[{"text":"سالروز آزادسازی سوسنگرد","type":"national"}],
    "8-30":[{"text":"روز حکمت و فلسفه","type":"national"},{"text":"بزرگداشت ابونصر فارابی","type":"national"},{"text":"روز قهرمان ملی","type":"national"}],
    "9-1":[{"text":"روز صنعت سرب و روی","type":"national"}],
    "9-2":[{"text":"سالروز وفات حضرت ام‌البنین (س)","type":"religious"},{"text":"روز تکریم مادران و همسران شهدا","type":"national"}],
    "9-4":[{"text":"روز زیتون","type":"national"}],
    "9-5":[{"text":"روز بسیج مستضعفان","type":"national"},{"text":"سالروز قیام مردم گرگان","type":"national"}],
    "9-7":[{"text":"روز نیروی دریایی","type":"national"},{"text":"روز نوآوری و فناوری ایران‌ساخت","type":"national"}],
    "9-9":[{"text":"ولادت حضرت فاطمه زهرا (س)","type":"religious"},{"text":"روز زن","type":"national"},{"text":"بزرگداشت شیخ مفید","type":"national"},{"text":"روز جزایر سه‌گانه خلیج فارس (بوموسی، تنب بزرگ و تنب کوچک)","type":"national"}],
    "9-10":[{"text":"شهادت آیت‌الله سید حسن مدرس","type":"national"},{"text":"روز مجلس","type":"national"},{"text":"روز جهانی مبارزه با ایدز","type":"world"}],
    "9-11":[{"text":"شهادت میرزا کوچک خان جنگلی","type":"national"}],
    "9-12":[{"text":"روز قانون اساسی جمهوری اسلامی ایران","type":"national"},{"text":"روز جهانی معلولین","type":"world"}],
    "9-13":[{"text":"روز بیمه","type":"national"}],
    "9-15":[{"text":"روز حسابدار","type":"national"}],
    "9-16":[{"text":"روز دانشجو","type":"national"},{"text":"روز جهانی هواپیمایی","type":"world"}],
    "9-18":[{"text":"روز سد و نیروگاه برق‌آبی","type":"national"}],
    "9-19":[{"text":"تشکیل شورای عالی انقلاب فرهنگی","type":"national"}],
    "9-20":[{"text":"ولادت امام محمد باقر (ع)","type":"religious"}],
    "9-22":[{"text":"شهادت امام علی النقی الهادی (ع)","type":"religious"},{"text":"روز صنعت مس","type":"national"}],
    "9-25":[{"text":"روز پژوهش","type":"national"}],
    "9-26":[{"text":"روز حمل و نقل و رانندگان","type":"national"}],
    "9-27":[{"text":"شهادت آیت‌الله دکتر محمد مفتح","type":"national"},{"text":"روز وحدت حوزه و دانشگاه","type":"national"},{"text":"روز جهان عاری از خشونت و افراطی‌گری","type":"world"}],
    "9-29":[{"text":"ولادت امام محمد تقی (ع)","type":"religious"},{"text":"تجلیل از شهید تندگویان","type":"national"}],
    "9-30":[{"text":"شب یلدا","type":"national"},{"text":"روز ترویج فرهنگ میهمانی و پیوند با خویشان","type":"national"}],
    "10-1":[{"text":"روز آرایشگر","type":"national"}],
    "10-2":[{"text":"ولادت امام علی (ع)","type":"holiday"},{"text":"روز پدر","type":"holiday"},{"text":"آغاز ایام البیض (اعتکاف)","type":"religious"}],
    "10-3":[{"text":"روز ثبت احوال","type":"national"}],
    "10-4":[{"text":"وفات حضرت زینب (س)","type":"religious"},{"text":"بزرگداشت رودکی","type":"national"},{"text":"ولادت حضرت عیسی مسیح (ع)","type":"world"}],
    "10-5":[{"text":"روز ایمنی در برابر زلزله و کاهش اثرات بلایای طبیعی","type":"national"}],
    "10-6":[{"text":"روز دفاتر اسناد رسمی","type":"national"}],
    "10-7":[{"text":"تشکیل نهضت سوادآموزی","type":"national"}],
    "10-8":[{"text":"روز صنعت پتروشیمی","type":"national"},{"text":"روز صنعت سیمان","type":"national"}],
    "10-9":[{"text":"روز بصیرت","type":"national"}],
    "10-11":[{"text":"آغاز سال ۲۰۲۷ میلادی","type":"world"}],
    "10-12":[{"text":"روز علوم انسانی اسلامی","type":"national"}],
    "10-13":[{"text":"روز جهانی مقاومت","type":"world"},{"text":"شهادت سردار سپهبد قاسم سلیمانی","type":"national"}],
    "10-14":[{"text":"شهادت امام موسی کاظم (ع)","type":"religious"}],
    "10-16":[{"text":"مبعث حضرت رسول اکرم (ص)","type":"holiday"},{"text":"روز شهدای دانشجو","type":"national"}],
    "10-17":[{"text":"بزرگداشت خواجوی کرمانی","type":"national"},{"text":"روز کرمان","type":"national"}],
    "10-19":[{"text":"قیام خونین مردم قم","type":"national"}],
    "10-20":[{"text":"شهادت میرزا تقی خان امیرکبیر","type":"national"},{"text":"روز قناد، صنعت شیرینی و شکلات","type":"national"}],
    "10-22":[{"text":"ولادت امام حسین (ع)","type":"religious"},{"text":"روز پاسدار","type":"national"},{"text":"تشکیل شورای انقلاب","type":"national"}],
    "10-23":[{"text":"ولادت حضرت ابوالفضل العباس (ع)","type":"religious"},{"text":"روز جانباز","type":"national"}],
    "10-24":[{"text":"ولادت امام زین‌العابدین (ع)","type":"religious"},{"text":"روز صحیفه سجادیه","type":"national"}],
    "10-27":[{"text":"شهادت نواب صفوی، طهماسبی، برادران واحدی و ذوالقدر","type":"national"}],
    "10-29":[{"text":"روز غزه","type":"national"},{"text":"روز معاینه فنی خودرو","type":"national"}],
    "10-30":[{"text":"ولادت حضرت علی اکبر (ع)","type":"religious"},{"text":"روز جوان","type":"national"}],
    "11-1":[{"text":"روز بزرگداشت خاقانی شروانی","type":"national"}],
    "11-4":[{"text":"ولادت امام قائم عجل الله تعالی فرجه","type":"holiday"},{"text":"روز جهانی مستضعفان","type":"world"},{"text":"روز سربازان گمنام امام زمان","type":"national"}],
    "11-6":[{"text":"سالروز حماسه مردم آمل","type":"national"},{"text":"روز آواها و نواهای ایرانی","type":"national"},{"text":"بزرگداشت صفی‌الدین اُرمَوی","type":"national"},{"text":"روز جهانی گمرک","type":"world"}],
    "11-11":[{"text":"روز ویراستار","type":"national"}],
    "11-12":[{"text":"بازگشت امام خمینی به ایران","type":"national"},{"text":"آغاز دهه فجر انقلاب اسلامی","type":"national"}],
    "11-14":[{"text":"روز فناوری فضایی","type":"national"}],
    "11-19":[{"text":"روز نیروی هوایی","type":"national"}],
    "11-20":[{"text":"روز چهارمحال و بختیاری","type":"national"}],
    "11-21":[{"text":"شکسته شدن حکومت نظامی به فرمان امام خمینی","type":"national"}],
    "11-22":[{"text":"پیروزی انقلاب اسلامی ایران","type":"holiday"}],
    "11-28":[{"text":"وفات حضرت خدیجه (س)","type":"religious"}],
    "11-29":[{"text":"قیام مردم تبریز","type":"national"},{"text":"روز اقتصاد مقاومتی و کارآفرینی","type":"national"}],
    "12-3":[{"text":"ولادت امام حسن مجتبی (ع)","type":"religious"},{"text":"روز اکرام","type":"national"}],
    "12-5":[{"text":"بزرگداشت خواجه نصیرالدین طوسی","type":"national"},{"text":"روز مهندسی","type":"national"}],
    "12-6":[{"text":"شب قدر","type":"religious"}],
    "12-7":[{"text":"ضربت خوردن حضرت علی (ع)","type":"religious"},{"text":"روز نهج‌البلاغه","type":"national"}],
    "12-8":[{"text":"شب قدر","type":"religious"},{"text":"روز حمایت از بیماران نادر","type":"national"},{"text":"روز امور تربیتی و تربیت اسلامی","type":"national"},{"text":"بزرگداشت حکیم هادی سبزواری","type":"national"}],
    "12-9":[{"text":"شهادت حضرت علی (ع)","type":"holiday"},{"text":"روز حمایت از حقوق مصرف‌کنندگان","type":"national"}],
    "12-10":[{"text":"شب قدر","type":"religious"},{"text":"روز بازاریاب و مدیر فروش","type":"national"}],
    "12-14":[{"text":"روز جهانی قدس (آخرین جمعه ماه رمضان)","type":"national"},{"text":"روز احسان و نیکوکاری","type":"national"},{"text":"روز ترویج فرهنگ قرض‌الحسنه","type":"national"}],
    "12-15":[{"text":"روز درختکاری","type":"national"},{"text":"روز آموزش همگانی حفظ محیط زیست","type":"national"}],
    "12-16":[{"text":"روز کارشناس و متخصص تغذیه","type":"national"}],
    "12-18":[{"text":"بزرگداشت سید جمال‌الدین اسدآبادی","type":"national"},{"text":"تأسیس کانون‌های فرهنگی هنری مساجد کشور","type":"national"},{"text":"روز بوشهر","type":"national"}],
    "12-19":[{"text":"عید سعید فطر","type":"holiday"}],
    "12-20":[{"text":"تعطیل به مناسبت عید سعید فطر","type":"holiday"},{"text":"روز راهیان نور","type":"national"}],
    "12-21":[{"text":"بزرگداشت نظامی گنجوی","type":"national"},{"text":"روز خادمان آرامستان","type":"national"}],
    "12-22":[{"text":"روز بزرگداشت شهدا","type":"national"},{"text":"تأسیس بنیاد شهید انقلاب اسلامی","type":"national"}],
    "12-23":[{"text":"روز صنعت طلا، جواهر، نقره و گوهرسنگ‌ها","type":"national"}],
    "12-25":[{"text":"بزرگداشت پروین اعتصامی","type":"national"},{"text":"بمباران شیمیایی حلبچه به دست ارتش بعث عراق","type":"national"},{"text":"روز تکریم همسایگان","type":"national"}],
    "12-26":[{"text":"آخرین چهارشنبه سال","type":"national"}],
    "12-27":[{"text":"آخرین پنجشنبه سال","type":"national"}],
    "12-29":[{"text":"روز ملی شدن صنعت نفت ایران","type":"holiday"}],
  };

  // Official Iranian calendar lunar month starts for the 1405 solar year.
  // These anchors follow the 1405 national calendar; other years use Intl's computed Islamic calendar.
  var HIJRI_ANCHORS_1405 = [
    {iso:'2026-03-21',day:1,month:10,year:1447}, {iso:'2026-04-19',day:1,month:11,year:1447},
    {iso:'2026-05-18',day:1,month:12,year:1447}, {iso:'2026-06-16',day:1,month:1,year:1448},
    {iso:'2026-07-16',day:1,month:2,year:1448}, {iso:'2026-08-14',day:1,month:3,year:1448},
    {iso:'2026-09-13',day:1,month:4,year:1448}, {iso:'2026-10-12',day:1,month:5,year:1448},
    {iso:'2026-11-11',day:1,month:6,year:1448}, {iso:'2026-12-11',day:1,month:7,year:1448},
    {iso:'2027-01-10',day:1,month:8,year:1448}, {iso:'2027-02-08',day:1,month:9,year:1448},
    {iso:'2027-03-10',day:1,month:10,year:1448}
  ];

  function fmtParts(date, locale, options) {
    return new Intl.DateTimeFormat(locale, Object.assign({timeZone:'UTC'}, options)).formatToParts(date);
  }
  function calendarParts(date, calendar) {
    var parts = fmtParts(date, 'en-US-u-ca-' + calendar + '-nu-latn', {year:'numeric',month:'numeric',day:'numeric'});
    var o = {};
    parts.forEach(function (p) { if (p.type === 'year' || p.type === 'month' || p.type === 'day') o[p.type] = parseInt(p.value,10); });
    return o;
  }
  function addUtcDays(date, days) { return new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()+days,12)); }
  function jalaliYearStart(year) {
    var guess = new Date(Date.UTC(year + 621, 2, 20, 12));
    for (var i=-3;i<=4;i++) {
      var probe = addUtcDays(guess,i), p = calendarParts(probe,'persian');
      if (p.year === year && p.month === 1 && p.day === 1) return probe;
    }
    throw new Error('Persian calendar conversion is not supported by this browser.');
  }
  function jalaliMonthStart(year, month) {
    var start = jalaliYearStart(year), offset = month <= 6 ? (month-1)*31 : (month <= 11 ? 186+(month-7)*30 : 336);
    return addUtcDays(start,offset);
  }
  function jalaliDateToDate(year, month, day) { return addUtcDays(jalaliMonthStart(year,month),day-1); }
  function jalaliMonthLength(year, month) {
    if (month <= 6) return 31;
    if (month <= 11) return 30;
    var yStart = jalaliYearStart(year), next = jalaliYearStart(year+1);
    return Math.round((next.getTime()-yStart.getTime())/86400000)-336;
  }
  function dateIso(date) { return date.getUTCFullYear()+'-'+String(date.getUTCMonth()+1).padStart(2,'0')+'-'+String(date.getUTCDate()).padStart(2,'0'); }
  function iranTodayJalali() {
    var d = new Date();
    var p = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{timeZone:TEHRAN_TZ,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(d);
    var o={}; p.forEach(function(x){if(x.type==='year'||x.type==='month'||x.type==='day')o[x.type]=parseInt(x.value,10);});
    return {year:o.year,month:o.month,day:o.day};
  }
  function hijriForDate(date) {
    var iso = dateIso(date), anchor = null;
    for (var i=0;i<HIJRI_ANCHORS_1405.length;i++) if (HIJRI_ANCHORS_1405[i].iso <= iso) anchor = HIJRI_ANCHORS_1405[i]; else break;
    if (anchor && iso >= HIJRI_ANCHORS_1405[0].iso && iso < '2027-03-21') {
      var delta = Math.round((Date.parse(iso+'T00:00:00Z')-Date.parse(anchor.iso+'T00:00:00Z'))/86400000);
      return {day:anchor.day+delta,month:anchor.month,year:anchor.year,official:true};
    }
    var p = calendarParts(date,'islamic-umalqura');
    return {day:p.day,month:p.month,year:p.year,official:false};
  }
  function gregorianLabel(date) {
    return new Intl.DateTimeFormat('fa-IR-u-ca-gregory',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(date);
  }
  function gregorianDay(date) { return new Intl.DateTimeFormat('en-US',{timeZone:'UTC',day:'numeric'}).format(date); }
  function hijriLabel(date) {
    var h=hijriForDate(date), name=HIJRI_MONTHS[h.month-1] || 'ماه قمری';
    return nf.format(h.day)+' '+name+' '+nf.format(h.year);
  }
  function getEvents(year,month,day,date) {
    var list=[];
    if (year === 1405 && EVENTS_1405[month+'-'+day]) list=list.concat(EVENTS_1405[month+'-'+day]);
    if (date.getUTCDay() === 5) list.push({text:'تعطیلی هفتگی جمعه',type:'weekend'});
    return list;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }

  var today = iranTodayJalali();
  var state = {year:today.year,month:today.month,selectedDay:today.day,open:false,lastFocus:null};
  var root;
  var launcherButton;
  var iranClockTimer = null;
  var iranTimeFormatter = null;
  var iranDateFormatter = null;
  var utcTimeFallbackFormatter = null;
  try {
    iranTimeFormatter = new Intl.DateTimeFormat('fa-IR-u-nu-arabext', {
      timeZone: TEHRAN_TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    });
    iranDateFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-arabext', {
      timeZone: TEHRAN_TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
    utcTimeFallbackFormatter = new Intl.DateTimeFormat('fa-IR-u-nu-arabext', {
      timeZone: 'UTC', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    });
  } catch (formatError) { /* The fallback formatter is initialized lazily below if necessary. */ }
  function updateIranClock() {
    if (!root) return;
    var timeNode = root.querySelector('#atrakCalendarIranTime');
    var dateNode = root.querySelector('#atrakCalendarIranDate');
    if (!timeNode || !dateNode) return;
    var now = new Date();
    try {
      if (!iranTimeFormatter || !iranDateFormatter) throw new Error('Tehran time zone is unavailable');
      timeNode.textContent = iranTimeFormatter.format(now);
      var parts = iranDateFormatter.formatToParts(now);
      var values = {};
      parts.forEach(function (part) { if (part.type !== 'literal') values[part.type] = part.value; });
      dateNode.textContent = (values.weekday || '') + '، ' + (values.day || '') + ' ' + (values.month || '') + ' ' + (values.year || '');
      timeNode.setAttribute('datetime', now.toISOString());
      timeNode.setAttribute('aria-label', 'ساعت ' + timeNode.textContent + ' به وقت تهران');
      timeNode.title = 'منطقه زمانی Asia/Tehran · ساعت استاندارد ایران (IRST)';
    } catch (error) {
      // Iran has used UTC+03:30 year-round since 2023; this fallback serves older TZ databases.
      var fallback = new Date(now.getTime() + 210 * 60000);
      if (!utcTimeFallbackFormatter) utcTimeFallbackFormatter = new Intl.DateTimeFormat('fa-IR-u-nu-arabext', {
        timeZone: 'UTC', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
      });
      timeNode.textContent = utcTimeFallbackFormatter.format(fallback);
      dateNode.textContent = 'تهران · UTC+۰۳:۳۰';
      timeNode.setAttribute('datetime', now.toISOString());
      timeNode.title = 'ساعت ایران با اختلاف ثابت ۳ ساعت و ۳۰ دقیقه از UTC';
    }
  }
  function startIranClock() {
    updateIranClock();
    if (iranClockTimer === null) iranClockTimer = window.setInterval(updateIranClock, 1000);
    if (!document.documentElement.dataset.atrakIranClockBound) {
      document.documentElement.dataset.atrakIranClockBound = '1';
      document.addEventListener('visibilitychange', function () { if (document.hidden) stopIranClock(); else if (state.open) startIranClock(); });
    }
  }
  function stopIranClock() {
    if (iranClockTimer !== null) { window.clearInterval(iranClockTimer); iranClockTimer = null; }
  }
  function ensureUi() {
    if (document.getElementById(ROOT_ID)) return;
    root=document.createElement('div'); root.id=ROOT_ID;
    root.innerHTML = `
      <button type="button" class="atrak-calendar-launcher" id="atrakCalendarLauncher" aria-label="باز کردن تقویم اترک" title="تقویم اترک" aria-haspopup="dialog" aria-expanded="false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M16 3v4M8 3v4M3 10h18"></path><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"></path></svg>
      </button>
      <div class="atrak-calendar-overlay" id="atrakCalendarOverlay" aria-hidden="true">
        <section class="atrak-calendar-panel" role="dialog" aria-modal="true" aria-labelledby="atrakCalendarTitle" tabindex="-1">
          <header class="atrak-calendar-head">
            <div class="atrak-calendar-brand"><span class="atrak-calendar-brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M16 3v4M8 3v4M3 10h18"></path><path d="M8 14h.01M12 14h.01M16 14h.01"></path></svg></span><div><h2 class="atrak-calendar-title" id="atrakCalendarTitle">تقویم اترک</h2><p class="atrak-calendar-subtitle">نمای دقیق روزها، مناسبت‌ها و سه گاه‌شماری</p></div></div>
            <div class="atrak-calendar-head-actions"><button type="button" class="atrak-calendar-today" id="atrakCalendarToday">امروز</button><button type="button" class="atrak-calendar-close" id="atrakCalendarClose" aria-label="بستن تقویم">×</button></div>
          </header>
          <div class="atrak-calendar-timebar" role="group" aria-label="ساعت رسمی ایران" data-timezone="Asia/Tehran">
            <span class="atrak-calendar-clock-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3.5 2"></path></svg></span>
            <span class="atrak-calendar-clock-copy"><strong>ساعت رسمی ایران</strong><small id="atrakCalendarIranDate">به وقت تهران</small></span>
            <span class="atrak-calendar-clock-live"><i aria-hidden="true"></i> زنده · UTC+۰۳:۳۰</span>
            <time class="atrak-calendar-clock-value" id="atrakCalendarIranTime" dir="ltr">--:--:--</time>
          </div>
          <div class="atrak-calendar-layout">
            <div class="atrak-calendar-main">
              <div class="atrak-calendar-monthbar">
                <div class="atrak-calendar-month-heading"><div class="atrak-calendar-month-name"><span id="atrakCalendarMonthName">—</span><span class="atrak-calendar-year" id="atrakCalendarYear">—</span></div><div class="atrak-calendar-month-pickers"><label><span class="atrak-calendar-sr-only">انتخاب ماه</span><select id="atrakCalendarMonthSelect" aria-label="انتخاب ماه">${MONTHS.map(function(x,i){return '<option value="'+(i+1)+'">'+x+'</option>';}).join('')}</select></label><label><span class="atrak-calendar-sr-only">انتخاب سال</span><select id="atrakCalendarYearSelect" aria-label="انتخاب سال"></select></label></div></div>
                <div class="atrak-calendar-nav"><button type="button" id="atrakCalendarPrev" aria-label="ماه قبل" title="ماه قبل">›</button><button type="button" id="atrakCalendarNext" aria-label="ماه بعد" title="ماه بعد">‹</button></div>
              </div>
              <div class="atrak-calendar-month-stats" id="atrakCalendarMonthStats" aria-live="polite"></div>
              <div class="atrak-calendar-mobile-summary" role="status" aria-live="polite" aria-atomic="true">
                <div class="atrak-calendar-mobile-summary-copy">
                  <span class="atrak-calendar-mobile-summary-label">روز انتخاب‌شده</span>
                  <strong id="atrakCalendarMobileDate">—</strong>
                  <small id="atrakCalendarMobileMeta">—</small>
                </div>
                <span class="atrak-calendar-mobile-summary-badge" id="atrakCalendarMobileBadge">روز انتخابی</span>
                <button type="button" class="atrak-calendar-mobile-detail-button" id="atrakCalendarMobileDetailButton" aria-controls="atrakCalendarDetailPanel">جزئیات روز <span aria-hidden="true">↓</span></button>
              </div>
              <div class="atrak-calendar-weekdays" aria-hidden="true">${WEEKDAYS.map(function(x,i){var short=['ش','ی','د','س','چ','پ','ج'][i];return '<span><b class="weekday-full">'+x+'</b><b class="weekday-short">'+short+'</b></span>';}).join('')}</div>
              <div class="atrak-calendar-days" id="atrakCalendarDays" role="grid" aria-label="روزهای ماه" aria-rowcount="6" aria-colcount="7"></div>
              <div class="atrak-calendar-legend"><span><i class="today"></i> امروز</span><span><i class="selected"></i> روز انتخاب‌شده</span><span><i></i> مناسبت</span><span><i class="holiday"></i> تعطیل رسمی</span><span><i class="weekend"></i> جمعه</span><span class="calendar-number-key">عدد بزرگ: شمسی · اعداد کوچک: میلادی و قمری</span></div>
            </div>
            <aside class="atrak-calendar-detail" id="atrakCalendarDetailPanel" tabindex="-1" aria-live="polite" aria-atomic="true">
              <div class="atrak-calendar-detail-hero"><div class="atrak-calendar-detail-topline"><div class="atrak-calendar-detail-kicker">جزئیات روز انتخاب‌شده</div><span class="atrak-calendar-detail-status" id="atrakCalendarDayStatus">روز انتخابی</span></div><div class="atrak-calendar-detail-date-row"><span class="atrak-calendar-detail-day-number" id="atrakCalendarDetailDayNumber">—</span><div class="atrak-calendar-detail-date-copy"><h3 class="atrak-calendar-detail-date" id="atrakCalendarDetailDate">—</h3><p class="atrak-calendar-detail-weekday" id="atrakCalendarWeekday">—</p></div></div><p class="atrak-calendar-day-of-year" id="atrakCalendarDayOfYear">—</p></div>
              <div class="atrak-calendar-date-conversions"><div class="atrak-calendar-conversion"><span><i class="conversion-icon gregorian"></i> میلادی</span><strong id="atrakCalendarGregorian">—</strong></div><div class="atrak-calendar-conversion"><span><i class="conversion-icon hijri"></i> هجری قمری</span><strong id="atrakCalendarHijri">—</strong></div></div>
              <div class="atrak-calendar-events"><div class="atrak-calendar-events-heading"><h4 class="atrak-calendar-events-title">مناسبت‌ها و رویدادها</h4><span class="atrak-calendar-events-count" id="atrakCalendarEventCount">۰ مورد</span></div><div id="atrakCalendarEvents"></div></div>
              <div class="atrak-calendar-detail-tools"><button type="button" class="atrak-calendar-copy-date" id="atrakCalendarCopyDate">کپی تاریخ کامل</button><span class="atrak-calendar-copy-status" id="atrakCalendarCopyStatus" role="status" aria-live="polite"></span></div>
              <p class="atrak-calendar-footnote" id="atrakCalendarFootnote">مبنای تاریخ قمری: تقویم رسمی ایران برای سال ۱۴۰۵؛ برای سال‌های دیگر تقویم محاسباتی نمایش داده می‌شود و ممکن است با رؤیت هلال یک روز اختلاف داشته باشد.</p>
            </aside>
          </div>
        </section>
      </div>`;
    document.body.appendChild(root);
    launcherButton=root.querySelector('#atrakCalendarLauncher');
    launcherButton.addEventListener('click',openCalendar);
    root.querySelector('#atrakCalendarClose').addEventListener('click',closeCalendar);
    root.querySelector('#atrakCalendarOverlay').addEventListener('click',function(e){if(e.target===e.currentTarget)closeCalendar();});
    root.querySelector('#atrakCalendarToday').addEventListener('click',goToday);
    root.querySelector('#atrakCalendarCopyDate').addEventListener('click',copySelectedDate);
    root.querySelector('#atrakCalendarMobileDetailButton').addEventListener('click',function(){
      var detail=root.querySelector('#atrakCalendarDetailPanel');
      if(!detail)return;
      var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      detail.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});
      detail.focus({preventScroll:true});
    });
    root.querySelector('#atrakCalendarPrev').addEventListener('click',function(){changeMonth(-1);});
    root.querySelector('#atrakCalendarNext').addEventListener('click',function(){changeMonth(1);});
    root.querySelector('#atrakCalendarMonthSelect').addEventListener('change',function(e){state.month=parseInt(e.target.value,10);state.selectedDay=Math.min(state.selectedDay,jalaliMonthLength(state.year,state.month));render();});
    root.querySelector('#atrakCalendarYearSelect').addEventListener('change',function(e){state.year=parseInt(e.target.value,10);state.selectedDay=Math.min(state.selectedDay,jalaliMonthLength(state.year,state.month));render();});
    var calendarGrid=root.querySelector('#atrakCalendarDays'),calendarSwipeStart=null;
    calendarGrid.addEventListener('touchstart',function(e){
      if(!window.matchMedia||!window.matchMedia('(max-width:760px)').matches||!e.touches||e.touches.length!==1)return;
      calendarSwipeStart={x:e.touches[0].clientX,y:e.touches[0].clientY};
    },{passive:true});
    calendarGrid.addEventListener('touchend',function(e){
      if(!calendarSwipeStart||!e.changedTouches||!e.changedTouches.length)return;
      var dx=e.changedTouches[0].clientX-calendarSwipeStart.x,dy=e.changedTouches[0].clientY-calendarSwipeStart.y;
      calendarSwipeStart=null;
      if(Math.abs(dx)>64&&Math.abs(dy)<48)changeMonth(dx<0?1:-1);
    },{passive:true});
    calendarGrid.addEventListener('touchcancel',function(){calendarSwipeStart=null;},{passive:true});
    calendarGrid.addEventListener('keydown',function(e){
      var btn=e.target.closest('[data-calendar-day]'); if(!btn)return;
      var delta=e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:e.key==='ArrowDown'?7:e.key==='ArrowUp'?-7:0;
      if(delta){e.preventDefault();shiftSelectedDay(delta);return;}
      if(e.key==='Home'||e.key==='End'){
        e.preventDefault();var offset=(jalaliMonthStart(state.year,state.month).getUTCDay()+1)%7;
        var col=(parseInt(btn.getAttribute('data-calendar-day'),10)-1+offset)%7;
        shiftSelectedDay(e.key==='Home'?-col:6-col);
      }
    });
    document.addEventListener('keydown',function(e){
      if(!state.open)return;
      if(e.key==='Escape'){e.preventDefault();closeCalendar();return;}
      var panel=root.querySelector('.atrak-calendar-panel');
      if(e.key==='Tab'&&panel){
        var focusables=Array.prototype.slice.call(panel.querySelectorAll('button:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(function(el){return el.offsetParent!==null;});
        if(focusables.length){var first=focusables[0],last=focusables[focusables.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
        return;
      }
      if(e.target && e.target.closest && e.target.closest('#atrakCalendarDays'))return;
      if(e.target && e.target.closest && e.target.closest('button,select,input,textarea,[contenteditable="true"]'))return;
      if(e.key==='ArrowLeft'){e.preventDefault();changeMonth(1);}
      if(e.key==='ArrowRight'){e.preventDefault();changeMonth(-1);}
      if(e.key==='PageUp'){e.preventDefault();changeMonth(-1);}
      if(e.key==='PageDown'){e.preventDefault();changeMonth(1);}
    });
    render();
  }
  function openCalendar() {
    ensureUi(); state.lastFocus=document.activeElement; state.open=true;
    startIranClock();
    var overlay=root.querySelector('#atrakCalendarOverlay'), launcher=launcherButton || document.getElementById('atrakCalendarLauncher');
    overlay.classList.add('is-open');overlay.setAttribute('aria-hidden','false');launcher.setAttribute('aria-expanded','true');
    document.documentElement.classList.add('atrak-calendar-open');
    document.body.style.overflow='hidden';
    render(); root.querySelector('.atrak-calendar-panel').focus();
  }
  function closeCalendar() {
    if(!root)return;state.open=false;
    stopIranClock();
    var overlay=root.querySelector('#atrakCalendarOverlay'),launcher=launcherButton || document.getElementById('atrakCalendarLauncher');
    overlay.classList.remove('is-open');overlay.setAttribute('aria-hidden','true');launcher.setAttribute('aria-expanded','false');
    document.documentElement.classList.remove('atrak-calendar-open');document.body.style.overflow='';
    if(state.lastFocus&&typeof state.lastFocus.focus==='function')state.lastFocus.focus();
  }
  function goToday(){today=iranTodayJalali();state.year=today.year;state.month=today.month;state.selectedDay=today.day;render();}
  function changeMonth(delta){state.month+=delta;if(state.month<1){state.month=12;state.year--;}else if(state.month>12){state.month=1;state.year++;}var len=jalaliMonthLength(state.year,state.month);state.selectedDay=Math.min(state.selectedDay,len);render();}
  function shiftSelectedDay(delta){
    var date=addUtcDays(jalaliDateToDate(state.year,state.month,state.selectedDay),delta),p=calendarParts(date,'persian');
    state.year=p.year;state.month=p.month;state.selectedDay=p.day;render();
    var next=root.querySelector('[data-calendar-day="'+state.selectedDay+'"]');if(next)next.focus({preventScroll:true});
  }
  function copySelectedDate(){
    var date=jalaliDateToDate(state.year,state.month,state.selectedDay);
    var text=nf.format(state.selectedDay)+' '+MONTHS[state.month-1]+' '+nf.format(state.year)+' | '+gregorianLabel(date)+' | '+hijriLabel(date);
    var status=root.querySelector('#atrakCalendarCopyStatus');
    function done(ok){status.textContent=ok?'تاریخ کپی شد':'کپی خودکار در این مرورگر در دسترس نیست';}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){done(true);}).catch(function(){fallbackCopy(text,done);});}
    else fallbackCopy(text,done);
  }
  function fallbackCopy(text,done){
    var field=document.createElement('textarea');field.value=text;field.setAttribute('readonly','');field.style.position='fixed';field.style.opacity='0';document.body.appendChild(field);field.select();
    var ok=false;try{ok=document.execCommand('copy');}catch(e){}field.remove();done(ok);
  }
  function render() {
    if(!root)return;
    today=iranTodayJalali();
    root.querySelector('#atrakCalendarMonthName').textContent=MONTHS[state.month-1]||'—';
    root.querySelector('#atrakCalendarYear').textContent=nf.format(state.year);
    var monthSelect=root.querySelector('#atrakCalendarMonthSelect'),yearSelect=root.querySelector('#atrakCalendarYearSelect');
    monthSelect.value=String(state.month);
    var minYear=Math.min(today.year-12,state.year-2),maxYear=Math.max(today.year+12,state.year+2),yearOptions='';
    for(var y=minYear;y<=maxYear;y++)yearOptions+='<option value="'+y+'">'+nf.format(y)+'</option>';
    yearSelect.innerHTML=yearOptions;yearSelect.value=String(state.year);
    var start=jalaliMonthStart(state.year,state.month),count=jalaliMonthLength(state.year,state.month),offset=(start.getUTCDay()+1)%7,days=root.querySelector('#atrakCalendarDays');
    var totalCells=Math.ceil((offset+count)/7)*7;
    days.setAttribute('aria-rowcount',String(totalCells/7));
    var html='',eventDays=0,holidayDays=0,fridayDays=0;
    for(var cell=0;cell<totalCells;cell++){
      var day=cell-offset+1;
      if(day<1||day>count){html+='<span class="atrak-calendar-empty" aria-hidden="true"></span>';continue;}
      var date=addUtcDays(start,day-1),ev=getEvents(state.year,state.month,day,date),isToday=state.year===today.year&&state.month===today.month&&day===today.day;
      var isFriday=date.getUTCDay()===5,isHoliday=ev.some(function(x){return x.type==='holiday';}),realEvents=ev.filter(function(x){return x.type!=='weekend';}),hasEvent=realEvents.length>0,classes=['atrak-calendar-day'];
      if(hasEvent)eventDays++;if(isHoliday)holidayDays++;if(isFriday)fridayDays++;
      if(day===state.selectedDay)classes.push('is-selected');if(isToday)classes.push('is-today');if(isFriday)classes.push('is-friday');if(isHoliday)classes.push('is-holiday');if(hasEvent)classes.push('has-events');
      var hijri=hijriForDate(date),eventText=ev.map(function(x){return x.text;}).join('، ');
      var label=WEEKDAYS[(date.getUTCDay()+1)%7]+' '+nf.format(day)+' '+MONTHS[state.month-1]+' '+nf.format(state.year)+', '+gregorianLabel(date)+', '+hijriLabel(date)+(eventText?', '+eventText:'');
      var dots=realEvents.slice(0,3).map(function(x){var kind=['holiday','religious','world','national'].indexOf(x.type)>=0?x.type:'event';return '<i class="atrak-calendar-dot '+kind+'"></i>';}).join('');
      html+='<button type="button" role="gridcell" tabindex="'+(day===state.selectedDay?'0':'-1')+'" aria-label="'+esc(label)+'" aria-selected="'+(day===state.selectedDay?'true':'false')+'" '+(isToday?'aria-current="date" ':'')+'data-calendar-day="'+day+'" class="'+classes.join(' ')+'"'+(eventText?' title="'+esc(eventText)+'"':'')+'>'+
        (isToday?'<span class="atrak-calendar-today-mark">امروز</span>':'')+
        '<span class="atrak-calendar-day-number">'+nf.format(day)+'</span><span class="atrak-calendar-day-secondary"><span class="atrak-calendar-day-greg" aria-hidden="true">'+nf.format(parseInt(gregorianDay(date),10))+'</span><span class="atrak-calendar-secondary-divider"></span><span class="atrak-calendar-day-hijri" aria-hidden="true">'+nf.format(hijri.day)+'</span></span>'+
        '<span class="atrak-calendar-day-dots" aria-hidden="true">'+dots+'</span></button>';
    }
    days.innerHTML=html;
    root.querySelector('#atrakCalendarMonthStats').innerHTML=
      '<div class="atrak-calendar-stat"><strong>'+nf.format(count)+'</strong><span>روز در ماه</span></div>'+
      '<div class="atrak-calendar-stat"><strong>'+nf.format(eventDays)+'</strong><span>روز مناسبتی</span></div>'+
      '<div class="atrak-calendar-stat holiday-stat"><strong>'+nf.format(holidayDays)+'</strong><span>تعطیل رسمی</span></div>'+
      '<div class="atrak-calendar-stat weekend-stat"><strong>'+nf.format(fridayDays)+'</strong><span>جمعه</span></div>';
    days.querySelectorAll('[data-calendar-day]').forEach(function(btn){btn.addEventListener('click',function(){state.selectedDay=parseInt(btn.getAttribute('data-calendar-day'),10);render();var active=root.querySelector('[data-calendar-day="'+state.selectedDay+'"]');if(active)active.focus({preventScroll:true});});});
    renderDetail();
  }
  function renderDetail() {
    var date=jalaliDateToDate(state.year,state.month,state.selectedDay),weekday=WEEKDAYS[(date.getUTCDay()+1)%7];
    var events=getEvents(state.year,state.month,state.selectedDay,date),realEvents=events.filter(function(ev){return ev.type!=='weekend';}),isToday=state.year===today.year&&state.month===today.month&&state.selectedDay===today.day;
    var isHoliday=events.some(function(ev){return ev.type==='holiday';}),isFriday=date.getUTCDay()===5;
    var status=root.querySelector('#atrakCalendarDayStatus');
    status.textContent=isToday?(isHoliday?'امروز · تعطیل رسمی':'امروز'):isHoliday?'تعطیل رسمی':realEvents.length?'دارای مناسبت':isFriday?'تعطیلی هفتگی':'روز عادی';
    status.className='atrak-calendar-detail-status'+(isToday?' is-today':isHoliday?' is-holiday':isFriday?' is-weekend':'');
    root.querySelector('#atrakCalendarDetailDayNumber').textContent=nf.format(state.selectedDay);
    root.querySelector('#atrakCalendarDetailDate').textContent=MONTHS[state.month-1]+' '+nf.format(state.year);
    root.querySelector('#atrakCalendarWeekday').textContent=weekday;
    var start=jalaliYearStart(state.year),next=jalaliYearStart(state.year+1),elapsed=Math.round((date.getTime()-start.getTime())/86400000)+1,remaining=Math.max(0,Math.round((next.getTime()-date.getTime())/86400000)-1);
    root.querySelector('#atrakCalendarDayOfYear').textContent='روز '+nf.format(elapsed)+' از سال · '+nf.format(remaining)+' روز تا پایان سال';
    root.querySelector('#atrakCalendarGregorian').textContent=gregorianLabel(date);
    root.querySelector('#atrakCalendarHijri').textContent=hijriLabel(date);
    root.querySelector('#atrakCalendarEventCount').textContent=nf.format(events.length)+' مورد';
    root.querySelector('#atrakCalendarMobileDate').textContent='روز '+nf.format(state.selectedDay)+' · '+MONTHS[state.month-1]+' '+nf.format(state.year);
    root.querySelector('#atrakCalendarMobileMeta').textContent=new Intl.DateTimeFormat('fa-IR-u-ca-gregory',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}).format(date)+' · '+hijriLabel(date);
    root.querySelector('#atrakCalendarMobileBadge').textContent=isHoliday?'تعطیل رسمی':realEvents.length?nf.format(realEvents.length)+' مناسبت':isFriday?'جمعه':'روز عادی';
    var target=root.querySelector('#atrakCalendarEvents');
    if(!events.length){target.innerHTML='<div class="atrak-calendar-no-event"><span class="no-event-mark">✓</span><span>برای این روز مناسبت ثبت‌شده‌ای در فهرست داخلی تقویم وجود ندارد.</span></div>';}
    else target.innerHTML=events.map(function(ev){
      var holiday=ev.type==='holiday',weekend=ev.type==='weekend',label=holiday?'تعطیل رسمی':weekend?'تعطیلی هفتگی':ev.type==='religious'?'مناسبت مذهبی':ev.type==='world'?'مناسبت جهانی':'مناسبت ملی';
      var kind=holiday?'is-holiday':weekend?'is-weekend':ev.type==='religious'?'is-religious':ev.type==='world'?'is-world':'is-national';
      return '<div class="atrak-calendar-event '+kind+'"><span class="atrak-calendar-event-tag '+kind+'">'+label+'</span><span class="atrak-calendar-event-text">'+esc(ev.text)+'</span></div>';
    }).join('');
    root.querySelector('#atrakCalendarCopyStatus').textContent='';
    var note=root.querySelector('#atrakCalendarFootnote');
    note.textContent=state.year===1405?'مناسبت‌های این سال بر اساس فهرست روزبه‌روز تقویم ایرانِ باحساب گردآوری و به‌صورت داخلی ذخیره شده‌اند؛ تاریخ‌های قمری نیز بر پایه تقویم رسمی سال ۱۴۰۵ هستند.':'تاریخ قمری با محاسبه تقویم ام‌القری نمایش داده می‌شود و ممکن است با رؤیت هلال یک روز اختلاف داشته باشد. فهرست مناسبت‌های رسمی این سال در نسخه فعلی کامل نیست.';
  }
  function init(){ensureUi();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
