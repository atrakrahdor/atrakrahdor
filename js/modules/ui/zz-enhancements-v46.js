/* js/zz-enhancements-v46.js */
/* Atrak enhancements v46: image resilience + lazy loading (no dependencies) */
(function(){
  'use strict';
  var PLACEHOLDER='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbcfe8"/><stop offset="1" stop-color="#e9d5ff"/></linearGradient></defs><rect width="400" height="260" fill="url(#g)"/><g fill="none" stroke="#a855f7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"><path d="M120 170l50-55 40 40 25-28 45 43z"/><circle cx="165" cy="92" r="14"/></g></svg>');
  function prep(img){
    if(!img || img.__atrakPrep) return; img.__atrakPrep=1; if(img.hasAttribute('onerror')) img.removeAttribute('onerror');
    if(!img.hasAttribute('decoding')) img.decoding='async';
    if(!img.hasAttribute('loading') && !img.hasAttribute('fetchpriority') && !img.closest('header,.top-navbar')) img.loading='lazy';
  }
  function scan(root){ (root.querySelectorAll?root.querySelectorAll('img'):[]).forEach(prep); }
  document.addEventListener('error',function(e){
    var t=e.target;
    if(t && t.tagName==='IMG' && !t.__atrakFailed){
      t.__atrakFailed=1; t.classList.add('atrak-img-fallback'); t.src=PLACEHOLDER;
    }
  },true);
  function start(){
    scan(document);
    new MutationObserver(function(ms){ ms.forEach(function(m){ m.addedNodes.forEach(function(n){ if(n.nodeType===1){ if(n.tagName==='IMG') prep(n); else scan(n);} }); }); })
      .observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();


/* ATRAK v53 — refined site motion, sequential headers and consistent honors design. */
(function () {
  'use strict';
  function initAtrakMotion() {
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    var main = document.getElementById('mainAppContent');
    if (!main) return;

    var selector = [
      '#mainAppContent > section',
      '#mainAppContent .service-card',
      '#mainAppContent .four-feature-card',
      '#mainAppContent .atrak-news-card',
      '#mainAppContent .atrak-honor-card',
      '#mainAppContent .laser-box-wrapper',
      '#mainAppContent .atrak-banner-wrapper',
      '#mainAppContent .atrak-home-intro',
      '#mainAppContent .glass-card'
    ].join(',');

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('atrak-in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { root: null, rootMargin: '0px 0px -7% 0px', threshold: 0.08 });

    function bindReveal(root) {
      var nodes = [];
      if (root && root.nodeType === 1 && root.matches && root.matches(selector)) nodes.push(root);
      if (root && root.querySelectorAll) nodes = nodes.concat(Array.prototype.slice.call(root.querySelectorAll(selector)));
      nodes.forEach(function (el) {
        if (el.dataset.atrakMotionBound === '1') return;
        el.dataset.atrakMotionBound = '1';
        el.classList.add('atrak-motion-item');
        observer.observe(el);
      });
    }

    bindReveal(main);
    document.body.classList.add('atrak-motion-enabled');

    var mutationObserver = new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) bindReveal(node);
        });
      });
    });
    mutationObserver.observe(main, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAtrakMotion, { once: true });
  } else {
    initAtrakMotion();
  }
})();


/* =========================================================
   Atrak SEO v55
   - Per-view titles/descriptions/canonicals and structured data
   - Crawlable query URLs for the client-rendered pages
   - Exactly one H1 in the active main content view
   - Protected learning portal routes are excluded from indexing
   ========================================================= */
(function () {
  'use strict';

  var SITE_NAME = 'مدرسه اترک';
  var BASE_DESCRIPTION = 'مدرسه اترک در بجنورد؛ مدرسه آموزش از راه دور و مهارت‌آموزی با معرفی پایه‌های هفتم تا دوازدهم، آموزش مجازی، منابع آموزشی، بانک آزمون و راه‌های ارتباطی.';
  var SEO_DATA = {
    store: { title:'فروشگاه اشتراک‌های اترک | عضویت آموزشی', heading:'اشتراک‌های اترک', description:'آشنایی با رده‌های عضویت فروشگاه آموزشی اترک، نام عنصرها، نمادهای شیمیایی و انواع دسترسی به منابع آموزشی.', keywords:['فروشگاه اترک','اشتراک آموزشی','عضویت اترک','هیدروژن','کربن','نئون','طلا','اورانیوم','پلاس','پرو'] },
    home: { title:'مدرسه اترک | آموزش از راه دور و آموزش مجازی در بجنورد', heading:'مدرسه اترک؛ آموزش از راه دور در بجنورد', description:BASE_DESCRIPTION, keywords:['مدرسه آموزش از راه دور اترک','مدرسه آنلاین بجنورد','آموزش مجازی','ادامه تحصیل','متوسطه اول','متوسطه دوم','کاردانش','مشاوره تحصیلی'] },
    school: { title:'مدرسه اترک در بجنورد | معرفی مدرسه آموزش از راه دور', heading:'مدرسه اترک؛ معرفی مدرسه آموزش از راه دور', canonicalPath:'school/', description:'معرفی مدرسه اترک در بجنورد، مقاطع تحصیلی، خدمات آموزشی، سامانه محتوای درسی، منابع آموزشی و راه‌های ارتباط با مدرسه.', keywords:['معرفی مدرسه اترک','آموزش از راه دور بجنورد','مدرسه خراسان شمالی','خدمات آموزشی','سامانه یادگیری'] },
    'online-school': { title:'مدرسه آنلاین اترک | آموزش مجازی و از راه دور', heading:'مدرسه آنلاین و آموزش مجازی اترک', canonicalPath:'distance-learning/', description:'آشنایی با شیوه دسترسی به آموزش مجازی اترک، سامانه محتوای آموزشی و مسیر پیگیری محتوای درسی.', keywords:['مدرسه آنلاین','یادگیری مجازی','تحصیل آنلاین','آموزش الکترونیکی','آموزش از راه دور'] },
    faq: { title:'سؤالات متداول | مدرسه آموزش از راه دور اترک', heading:'سؤالات متداول مدرسه اترک', description:'پاسخ پرسش‌های رایج درباره مدرسه آنلاین اترک، آموزش از راه دور، مقاطع تحصیلی، منابع آموزشی و شیوه دریافت راهنمایی.', keywords:['سؤالات متداول مدرسه آنلاین','آموزش از راه دور','راهنمای ثبت‌نام','مدرسه اترک'] },
    'news-archive': { title:'اخبار و اطلاعیه‌های مدرسه اترک', heading:'اخبار و اطلاعیه‌های مدرسه اترک', description:'آخرین خبرها، اطلاعیه‌ها و مطالب منتشرشده درباره فعالیت‌ها و برنامه‌های مدرسه آموزش از راه دور اترک را دنبال کنید.', keywords:['اخبار مدرسه اترک','اطلاعیه مدرسه','خبرهای آموزشی','برنامه‌های مدرسه'] },
    'news-detail': { title:'اخبار مدرسه اترک', heading:'خبر مدرسه اترک', description:'جزئیات خبرها و اطلاعیه‌های مدرسه آموزش از راه دور اترک.', keywords:['خبر مدرسه اترک','اطلاعیه آموزشی','اخبار آموزش از راه دور'] },
    honors: { title:'افتخارآفرینان مدرسه اترک | موفقیت‌های تحصیلی', heading:'افتخارآفرینان مدرسه آموزش از راه دور اترک', description:'آشنایی با افتخارآفرینان مدرسه اترک و موفقیت‌های تحصیلی دانش‌آموزان و فارغ‌التحصیلان این مجموعه.', keywords:['افتخارآفرینان مدرسه اترک','موفقیت تحصیلی','دانش‌آموزان موفق','فارغ‌التحصیلان'] },
    'distance-history': { title:'تاریخچه آموزش از راه دور | مدرسه اترک', heading:'تاریخچه آموزش از راه دور', description:'مروری آموزشی بر شکل‌گیری و تحول آموزش از راه دور، از آموزش مکاتبه‌ای تا روش‌های یادگیری آنلاین و مجازی.', keywords:['تاریخچه آموزش از راه دور','آموزش مکاتبه‌ای','یادگیری آنلاین','آموزش مجازی'] },
    services: { title:'خدمات آموزشی اترک | پشتیبانی و مشاوره تحصیلی', heading:'خدمات آموزشی مدرسه اترک', description:'با خدمات آموزشی مدرسه اترک شامل آموزش مجازی، پشتیبانی تحصیلی، نظارت آموزشی، منابع درسی و راهنمایی دانش‌آموزان آشنا شوید.', keywords:['خدمات آموزشی','پشتیبانی تحصیلی','مشاوره آموزشی','منابع درسی','مدرسه اترک'] },
    'virtual-edu': { title:'آموزش مجازی اترک | سامانه آموزش از راه دور', heading:'آموزش مجازی در مدرسه اترک', canonicalPath:'distance-learning/', description:'آشنایی با آموزش مجازی، سامانه محتوای آموزشی، منابع درسی ثبت‌شده و راه ورود دانش‌آموزان به فضای آموزشی اترک.', keywords:['آموزش مجازی','یادگیری الکترونیکی','سامانه آموزش','منابع آموزشی آنلاین','مدرسه اترک'] },
    monitoring: { title:'نظارت و ارزشیابی آموزشی | مدرسه اترک', heading:'نظارت و ارزشیابی مستمر آموزشی', description:'اطلاعات مربوط به پیگیری روند یادگیری، ارزشیابی و همراهی آموزشی دانش‌آموزان در مدرسه آموزش از راه دور اترک.', keywords:['نظارت آموزشی','ارزشیابی تحصیلی','پیگیری پیشرفت تحصیلی','پشتیبانی دانش‌آموز'] },
    support: { title:'مشاوره و پشتیبانی تحصیلی | مدرسه اترک', heading:'مشاوره و پشتیبانی تحصیلی', description:'با بخش مشاوره و پشتیبانی و شیوه دریافت راهنمایی و پشتیبانی آموزشی برای مسیر تحصیلی در مدرسه آموزش از راه دور اترک آشنا شوید.', keywords:['مشاوره تحصیلی','پشتیبان آموزشی','راهنمایی دانش‌آموز','برنامه‌ریزی درسی'] },
    'support-center': { title:'مرکز ارتباط و پشتیبانی اترک | تماس، گفت‌وگو و گزارش خطا', heading:'مرکز ارتباط و پشتیبانی اترک', description:'راه‌های رسمی ارتباط با مدرسه اترک شامل تماس تلفنی، گفت‌وگوی آنلاین، درخواست مشاوره، دستیار هوشمند، شبکه‌های اجتماعی و ثبت و پیگیری گزارش خطای فنی.', keywords:['پشتیبانی اترک','ارتباط با پشتیبانی','تماس با اترک','گزارش خطا','پیگیری گزارش فنی','چت پشتیبانی'] },
    'contact-us': { title:'آدرس و تماس مدرسه اترک در بجنورد | شماره‌های تماس', heading:'تماس با مدرسه اترک در بجنورد', canonicalPath:'contact/', description:'راه‌های ارتباط با مدرسه آموزش از راه دور اترک در بجنورد، نشانی، شماره‌های تماس و شبکه‌های اجتماعی رسمی مدرسه.', keywords:['تماس مدرسه اترک','آدرس مدرسه اترک','شماره تماس مدرسه','بجنورد','خراسان شمالی'] },
    'report-problem': { title:'گزارش مشکل فنی وب‌سایت | تیم فنی اترک', heading:'گزارش مشکل فنی وب‌سایت', description:'راه‌های گزارش نقص فنی، اختلال‌ها و مشکلات وب‌سایت آموزش از راه دور اترک و ارتباط با تیم فنی، پشتیبانی و هوش مصنوعی اترک.', keywords:['گزارش مشکل فنی اترک','پشتیبانی فنی سایت','ارتباط با تیم فنی','مشکل وب‌سایت'] },
    'footer-terms': { title:'شرایط استفاده از وب‌سایت | آموزش از راه دور اترک', heading:'شرایط استفاده از وب‌سایت', description:'شرایط و راهنمای استفاده مسئولانه از وب‌سایت و خدمات آموزش از راه دور اترک.', keywords:['شرایط استفاده سایت اترک','قوانین وب‌سایت اترک'] },
    'footer-privacy': { title:'حریم خصوصی کاربران | آموزش از راه دور اترک', heading:'حریم خصوصی کاربران', description:'اطلاعاتی درباره حریم خصوصی، استفاده از فرم‌ها و گفت‌وگو با هوش مصنوعی در وب‌سایت اترک.', keywords:['حریم خصوصی اترک','حفاظت اطلاعات کاربران'] },
    'footer-registration': { title:'شرایط و راهنمای ثبت‌نام | آموزش از راه دور اترک', heading:'شرایط و راهنمای ثبت‌نام', description:'راهنمای عمومی آشنایی با مراحل، مدارک و شرایط ثبت‌نام در مدرسه آموزش از راه دور اترک.', keywords:['ثبت‌نام مدرسه اترک','راهنمای ثبت‌نام','مدارک ثبت‌نام'] },
    'footer-content-rights': { title:'حقوق محتوای آموزشی | آموزش از راه دور اترک', heading:'حقوق محتوای آموزشی', description:'راهنمای رعایت حقوق پدیدآورندگان و نحوه استفاده و بازنشر محتوای آموزشی وب‌سایت اترک.', keywords:['حقوق محتوای آموزشی','مالکیت محتوا اترک','بازنشر محتوای آموزشی'] },
    'footer-trust': { title:'اطلاعات اعتبار و نظارت | آموزش از راه دور اترک', heading:'اطلاعات اعتبار و نظارت', description:'اطلاعات معرفی‌شده درباره مجموعه آموزش از راه دور اترک و راه دریافت مدارک مستند و قابل استعلام.', keywords:['اعتبار مدرسه اترک','نظارت آموزشی','مدارک مدرسه اترک'] },
    resources: { title:'منابع آموزشی اترک | کتابخانه و محتوای درسی', heading:'منابع آموزشی مدرسه اترک', canonicalPath:'educational-resources/', description:'معرفی منابع آموزشی و راهنمای دسترسی به کتاب‌های درسی و محتوای موردنیاز برای مسیر تحصیلی دانش‌آموزان.', keywords:['منابع آموزشی','کتاب‌های درسی','منابع کمک‌آموزشی','آموزش از راه دور'] },
    certificate: { title:'راهنمای صدور مدرک تحصیلی | مدرسه اترک', heading:'راهنمای مدارک تحصیلی', description:'اطلاعات و راهنمای عمومی مربوط به مدارک تحصیلی و پیگیری فرایندهای آموزشی از طریق مدرسه اترک.', keywords:['مدرک تحصیلی','راهنمای مدارک','ادامه تحصیل','مدرسه اترک'] },
    maghta: { title:'مقاطع تحصیلی مدرسه اترک | پایه‌های هفتم تا دوازدهم', heading:'مقاطع و پایه‌های تحصیلی مدرسه اترک', canonicalPath:'school/', description:'مسیرهای تحصیلی متوسطه اول، متوسطه دوم و شاخه کاردانش را بررسی کنید و به اطلاعات پایه موردنظر خود در مدرسه اترک برسید.', keywords:['مقاطع تحصیلی','پایه هفتم تا دوازدهم','متوسطه اول','متوسطه دوم','کاردانش'] },
    'maghta-m1': { title:'متوسطه اول اترک | پایه‌های هفتم، هشتم و نهم', heading:'متوسطه اول در مدرسه اترک', canonicalPath:'middle-school/', description:'اطلاعات مسیر تحصیلی متوسطه اول و پایه‌های هفتم، هشتم و نهم در مدرسه آموزش از راه دور اترک.', keywords:['متوسطه اول','پایه هفتم','پایه هشتم','پایه نهم','مدرسه اترک'] },
    'maghta-m2': { title:'متوسطه دوم اترک | پایه‌های دهم تا دوازدهم', heading:'متوسطه دوم در مدرسه اترک', canonicalPath:'high-school/', description:'آشنایی با مسیر تحصیلی متوسطه دوم و پایه‌های دهم، یازدهم و دوازدهم در مدرسه آموزش از راه دور اترک.', keywords:['متوسطه دوم','پایه دهم','پایه یازدهم','پایه دوازدهم','مدرسه اترک'] },
    'maghta-kardanesh': { title:'کاردانش و مهارت‌آموزی | مدرسه اترک', heading:'کاردانش و مهارت‌آموزی', description:'اطلاعات عمومی درباره شاخه کاردانش، مسیرهای مهارتی و منابع مرتبط با مهارت‌آموزی در مدرسه اترک.', keywords:['کاردانش','مهارت‌آموزی','شاخه مهارتی','ادامه تحصیل'] },
    'maghta-m1-p7': { title:'پایه هفتم | مدرسه آموزش از راه دور اترک', heading:'پایه هفتم', description:'معرفی مسیر تحصیلی پایه هفتم و راهنمای مرتبط با متوسطه اول در مدرسه آموزش از راه دور اترک.', keywords:['پایه هفتم','متوسطه اول','راهنمای تحصیلی','مدرسه اترک'] },
    'maghta-m1-p8': { title:'پایه هشتم | مدرسه آموزش از راه دور اترک', heading:'پایه هشتم', description:'معرفی مسیر تحصیلی پایه هشتم و راهنمای مرتبط با متوسطه اول در مدرسه آموزش از راه دور اترک.', keywords:['پایه هشتم','متوسطه اول','راهنمای تحصیلی','مدرسه اترک'] },
    'maghta-m1-p9': { title:'پایه نهم | مدرسه آموزش از راه دور اترک', heading:'پایه نهم', description:'معرفی مسیر تحصیلی پایه نهم و راهنمای مرتبط با متوسطه اول در مدرسه آموزش از راه دور اترک.', keywords:['پایه نهم','متوسطه اول','راهنمای تحصیلی','مدرسه اترک'] },
    'maghta-m2-p10': { title:'پایه دهم | مدرسه آموزش از راه دور اترک', heading:'پایه دهم', description:'معرفی مسیر تحصیلی پایه دهم، آشنایی با متوسطه دوم و اطلاعات مرتبط با انتخاب رشته در مدرسه اترک.', keywords:['پایه دهم','متوسطه دوم','انتخاب رشته','مدرسه اترک'] },
    'maghta-m2-p11': { title:'پایه یازدهم | مدرسه آموزش از راه دور اترک', heading:'پایه یازدهم', description:'اطلاعات و راهنمای تحصیلی پایه یازدهم در مسیر متوسطه دوم مدرسه آموزش از راه دور اترک.', keywords:['پایه یازدهم','متوسطه دوم','راهنمای تحصیلی','مدرسه اترک'] },
    'maghta-m2-p12': { title:'پایه دوازدهم | مدرسه آموزش از راه دور اترک', heading:'پایه دوازدهم', description:'اطلاعات و راهنمای تحصیلی پایه دوازدهم و مسیر ادامه تحصیل در مدرسه آموزش از راه دور اترک.', keywords:['پایه دوازدهم','متوسطه دوم','ادامه تحصیل','مدرسه اترک'] },
    'lms-portal': { title:'سامانه محتوای آموزشی اترک | ورود دانش‌آموزان', heading:'سامانه محتوای آموزشی اترک', description:'ورود دانش‌آموزان مجاز به فضای اختصاصی محتوای آموزشی مدرسه اترک.', keywords:['سامانه محتوا','ورود دانش‌آموز','آموزش اترک'], noindex:true },
    'lms-theory': { title:'دروس نظری | سامانه آموزشی اترک', heading:'دروس نظری', description:'انتخاب مقطع تحصیلی در فضای آموزشی اختصاصی اترک.', keywords:['دروس نظری','سامانه آموزشی'], noindex:true },
    'lms-theory-m1': { title:'متوسطه اول | سامانه آموزشی اترک', heading:'دروس متوسطه اول', description:'انتخاب پایه متوسطه اول در سامانه آموزشی اترک.', keywords:['متوسطه اول','سامانه آموزشی'], noindex:true },
    'lms-theory-m2': { title:'متوسطه دوم | سامانه آموزشی اترک', heading:'دروس متوسطه دوم', description:'انتخاب رشته و پایه متوسطه دوم در سامانه آموزشی اترک.', keywords:['متوسطه دوم','سامانه آموزشی'], noindex:true },
    'lms-kardanesh': { title:'کاردانش | سامانه آموزشی اترک', heading:'سامانه آموزشی کاردانش', description:'بخش آموزشی کاردانش در سامانه محتوای اترک.', keywords:['کاردانش','سامانه آموزشی'], noindex:true }
  };

  var PRIVATE_PREFIXES = ['lms-', 'm2-'];
  var SITE_KEYWORDS = ['مدرسه آموزش از راه دور اترک','آموزش مجازی','مدرسه آنلاین بجنورد','خراسان شمالی'];
  var previousView = null;
  var originalRender = window.renderCurrentView;
  var originalNavigate = window.navigateTo;
  var originalOpenNews = window.openAtrakNews;

  function getRouteKey() {
    try { return (typeof state !== 'undefined' && state.currentView) || 'home'; } catch (e) { return 'home'; }
  }
  function isPrivateRoute(key) {
    if (!key) return false;
    if (PRIVATE_PREFIXES.some(function (prefix) { return key.indexOf(prefix) === 0; })) return true;
    if (/^m1-p[789]/.test(key) || /^m2-/.test(key) || /^m1-p[789]-lesson/.test(key)) return true;
    if (['lesson-videos','lesson-video-chapter','content'].indexOf(key) >= 0) return true;
    try { if (typeof isStudentProtectedView === 'function' && isStudentProtectedView(key)) return true; } catch (e) {}
    return false;
  }
  function getData(key) {
    if (SEO_DATA[key]) return SEO_DATA[key];
    var grade = key.match(/^m1-p([789])-lesson(\d+)$/);
    if (grade) {
      var subjects = ['قرآن','پیام‌های آسمانی','فارسی','ریاضی','علوم','مطالعات اجتماعی','عربی','انگلیسی'];
      var gradeName = ({7:'هفتم',8:'هشتم',9:'نهم'}[grade[1]] || grade[1]);
      var subject = subjects[Number(grade[2]) - 1] || 'درس';
      return { title:'درس ' + subject + ' پایه ' + gradeName + ' | سامانه آموزشی اترک', heading:'پایه ' + gradeName + ' - ' + subject, description:'نمای آموزشی ' + subject + ' برای پایه ' + gradeName + ' در سامانه محتوای مدرسه اترک.', keywords:['درس ' + subject,'پایه ' + gradeName,'منابع آموزشی'], noindex:true };
    }
    var middleGrade = key.match(/^m1-p([789])$/);
    if (middleGrade) {
      var middleName = ({7:'هفتم',8:'هشتم',9:'نهم'}[middleGrade[1]] || middleGrade[1]);
      return { title:'پایه ' + middleName + ' - انتخاب درس | سامانه آموزشی اترک', heading:'پایه ' + middleName + ' - انتخاب درس', description:'انتخاب درس‌های پایه ' + middleName + ' در فضای آموزشی اختصاصی مدرسه اترک.', keywords:['پایه ' + middleName,'انتخاب درس','سامانه آموزشی'], noindex:true };
    }
    var upperTrack = key.match(/^m2-(riazi|tajrobi|ensani)$/);
    if (upperTrack) {
      var tracks = {riazi:'ریاضی',tajrobi:'تجربی',ensani:'انسانی'};
      return { title:'رشته ' + tracks[upperTrack[1]] + ' | سامانه آموزشی اترک', heading:'رشته ' + tracks[upperTrack[1]] + ' - انتخاب پایه', description:'انتخاب پایه‌های دهم تا دوازدهم رشته ' + tracks[upperTrack[1]] + ' در سامانه آموزشی اختصاصی اترک.', keywords:['رشته ' + tracks[upperTrack[1]],'متوسطه دوم','انتخاب پایه'], noindex:true };
    }
    var upperGrade = key.match(/^m2-p(10|11|12)-(riazi|tajrobi|ensani)$/);
    if (upperGrade) {
      var tracks2 = {riazi:'ریاضی',tajrobi:'تجربی',ensani:'انسانی'};
      var grade2 = ({10:'دهم',11:'یازدهم',12:'دوازدهم'}[upperGrade[1]] || upperGrade[1]);
      return { title:'پایه ' + grade2 + ' ' + tracks2[upperGrade[2]] + ' | سامانه آموزشی اترک', heading:'پایه ' + grade2 + ' ' + tracks2[upperGrade[2]] + ' - انتخاب درس', description:'انتخاب درس‌های پایه ' + grade2 + ' رشته ' + tracks2[upperGrade[2]] + ' در سامانه محتوای آموزشی اترک.', keywords:['پایه ' + grade2,'رشته ' + tracks2[upperGrade[2]],'انتخاب درس'], noindex:true };
    }
    if (key === 'lesson-videos' || key === 'lesson-video-chapter' || key === 'content') {
      var lessonName = safeText(typeof window.currentLessonName !== 'undefined' ? window.currentLessonName : '') || 'محتوای درس';
      return { title:lessonName + ' | محتوای آموزشی اترک', heading:lessonName, description:'محتوای آموزشی اختصاصی درس در سامانه مدرسه اترک.', keywords:[lessonName,'محتوای آموزشی','سامانه اترک'], noindex:true };
    }
    var human = String(key || 'home').replace(/-/g, ' ');
    return { title: human + ' | ' + SITE_NAME, heading: SITE_NAME, description:BASE_DESCRIPTION, keywords:SITE_KEYWORDS, noindex:true };
  }
  function safeText(value) { return String(value || '').replace(/\s+/g, ' ').trim(); }
  function baseURL() {
    var path = location.pathname || '/';
    path = path.replace(/index\.html?$/i, '');
    if (!path.endsWith('/')) path += '/';
    return location.origin + path;
  }
  function routeURL(key, newsId) {
    var base = baseURL();
    if (key === 'home' || !key) return base;
    var out = base + '?page=' + encodeURIComponent(key);
    if (key === 'news-detail' && newsId) out += '&news=' + encodeURIComponent(newsId);
    return out;
  }
  function syncBrowserURL(key, mode) {
    if (!/^https?:$/.test(location.protocol)) return;
    var url = routeURL(key, key === 'news-detail' ? (typeof atrakSelectedNewsId !== 'undefined' ? atrakSelectedNewsId : '') : '');
    var current = location.pathname + location.search;
    var target = new URL(url).pathname + new URL(url).search;
    if (current === target) return;
    try {
      if (mode === 'push') history.pushState({ atrakSeoRoute: key }, '', target);
      else history.replaceState({ atrakSeoRoute: key }, '', target);
    } catch (e) {}
  }
  function meta(selector, attr, value) {
    var el = document.head.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      var match = selector.match(/\[([^=]+)="([^"]+)"\]/);
      if (match) el.setAttribute(match[1], match[2]);
      document.head.appendChild(el);
    }
    el.setAttribute(attr, value);
    return el;
  }
  function headingTitle(key, data) {
    var root = document.getElementById('mainAppContent');
    if (key === 'news-detail' && root) {
      var articleH1 = root.querySelector('.atrak-news-detail-title');
      if (articleH1 && safeText(articleH1.textContent)) return safeText(articleH1.textContent);
    }
    return data.heading || data.title || SITE_NAME;
  }
  function canonicalFor(key, data) {
    if (data.noindex || isPrivateRoute(key)) return '';
    if (data.canonicalPath && /^https?:$/.test(location.protocol)) return new URL(data.canonicalPath, baseURL()).href;
    if (key === 'news-detail' && !(new URLSearchParams(location.search).get('news'))) return '';
    if (!/^https?:$/.test(location.protocol)) return '';
    return routeURL(key, key === 'news-detail' ? new URLSearchParams(location.search).get('news') : '');
  }
  function addSchema(key, data, title, description, canonical) {
    var rootUrl = baseURL();
    var school = {
      '@type':'School', '@id':rootUrl + '#school', name:'مدرسه آموزش از راه دور و مهارت‌آموزی اترک',
      alternateName:['مدرسه اترک','اترک','مدرسه آموزش از راه دور اترک'],
      description:'مدرسه آموزش از راه دور و مهارت‌آموزی اترک در بجنورد، خراسان شمالی؛ معرفی مقاطع تحصیلی، آموزش مجازی، منابع درسی و پرسش‌های تمرینی.',
      url:rootUrl, logo:rootUrl + 'assets/images/55dec40a3a06df82.webp', telephone:['+989905117017','+989397069089'],
      sameAs:['https://instagram.com/atrak_rahdor','https://t.me/atrak_rahdor','https://shad.ir/atrakrahdor'],
      contactPoint:[{'@type':'ContactPoint',telephone:'+989905117017',contactType:'مشاوره و پشتیبانی آموزشی',availableLanguage:['fa']},{'@type':'ContactPoint',telephone:'+989397069089',contactType:'تماس با مدرسه',availableLanguage:['fa']}],
      address:{'@type':'PostalAddress',streetAddress:'بجنورد، صد متر بالاتر از میدان شهید به سمت هفده شهریور، سمت راست حاشیه اصلی خیابان، پنج متر مانده به کوچه جاجرمی، طبقه دوم',addressLocality:'بجنورد',addressRegion:'خراسان شمالی',addressCountry:'IR'},
      areaServed:{'@type':'City',name:'بجنورد'},
      knowsAbout:['آموزش از راه دور','آموزش مجازی','سامانه محتوای آموزشی','منابع آموزشی متوسطه','پرسش‌های تمرینی و بانک آزمون']
    };
    var graph = [school];
    if (key === 'home') graph.push({'@type':'WebSite','@id':rootUrl+'#website',url:rootUrl,name:'مدرسه اترک',alternateName:['اترک','مدرسه آموزش از راه دور اترک'],inLanguage:'fa-IR',publisher:{'@id':rootUrl+'#school'}});
    if (canonical && !(data.noindex || isPrivateRoute(key))) {
      graph.push({'@type':'WebPage','@id':canonical+'#webpage',url:canonical,name:title,description:description,inLanguage:'fa-IR',isPartOf:{'@id':rootUrl+'#website'},about:{'@id':rootUrl+'#school'}});
      graph.push({'@type':'BreadcrumbList','@id':canonical+'#breadcrumb','itemListElement':[
        {'@type':'ListItem',position:1,name:'صفحه اصلی',item:rootUrl},
        {'@type':'ListItem',position:2,name:title,item:canonical}
      ]});
      if (key === 'faq') {
        var questions = Array.prototype.slice.call(document.querySelectorAll('#mainAppContent .faq-item')).map(function (item) {
          var q = item.querySelector('.faq-question'); var a = item.querySelector('.faq-answer');
          var question = q ? safeText(q.textContent.replace(/[▼⌄]/g,'')) : '';
          var answer = a ? safeText(a.textContent) : '';
          return question && answer ? {'@type':'Question',name:question,acceptedAnswer:{'@type':'Answer',text:answer}} : null;
        }).filter(Boolean);
        if (questions.length) graph.push({'@type':'FAQPage','@id':canonical+'#faq','mainEntity':questions});
      }
      if (key === 'news-detail') {
        var art = document.querySelector('#mainAppContent .atrak-news-detail-title');
        var articleText = document.querySelector('#mainAppContent .atrak-news-detail-text');
        var articleRecord = null;
        try { articleRecord = (typeof getAtrakNews === 'function' ? getAtrakNews() : []).find(function (item) { return String(item.id) === String(typeof atrakSelectedNewsId !== 'undefined' ? atrakSelectedNewsId : ''); }) || null; } catch (e) {}
        if (art) {
          var newsSchema = {'@type':'NewsArticle','@id':canonical+'#article',headline:safeText(art.textContent),description:(articleText ? safeText(articleText.textContent) : description).slice(0,300),mainEntityOfPage:canonical,publisher:{'@id':rootUrl+'#school'},author:{'@id':rootUrl+'#school'},inLanguage:'fa-IR'};
          var articleImage = articleRecord && articleRecord.image ? String(articleRecord.image) : (document.querySelector('#mainAppContent .atrak-news-detail-image') ? document.querySelector('#mainAppContent .atrak-news-detail-image').src : '');
          if (articleImage) newsSchema.image = [/^https?:/.test(articleImage) ? articleImage : (rootUrl + articleImage.replace(/^\//,''))];
          if (articleRecord && /^\d{4}-\d{2}-\d{2}/.test(String(articleRecord.date || ''))) newsSchema.datePublished = String(articleRecord.date).slice(0,10);
          graph.push(newsSchema);
        }
      }
    }
    var script = document.getElementById('atrakSeoStructuredData');
    if (!script) { script=document.createElement('script'); script.id='atrakSeoStructuredData'; script.type='application/ld+json'; document.head.appendChild(script); }
    script.textContent = JSON.stringify({'@context':'https://schema.org','@graph':graph});
  }
  function preserveComputedStyle(from, to) {
    try {
      var c = getComputedStyle(from);
      ['fontSize','fontWeight','lineHeight','marginTop','marginRight','marginBottom','marginLeft','color','textAlign','letterSpacing'].forEach(function (p) {
        if (c[p]) to.style[p] = c[p];
      });
    } catch (e) {}
  }
  function enforceOneH1(key, data) {
    var root = document.getElementById('mainAppContent');
    if (!root) return;
    var headings = Array.prototype.slice.call(root.querySelectorAll('h1'));
    if (!headings.length) {
      var candidate = root.querySelector('section:not(#atrak-comments-root) h2, .online-school-header h2, section:not(#atrak-comments-root) h3, h2');
      if (candidate && !candidate.closest('#atrak-comments-root')) {
        var promoted = document.createElement('h1');
        Array.prototype.slice.call(candidate.attributes).forEach(function (a) { promoted.setAttribute(a.name,a.value); });
        promoted.classList.add('seo-promoted-h1');
        preserveComputedStyle(candidate, promoted);
        while (candidate.firstChild) promoted.appendChild(candidate.firstChild);
        candidate.parentNode.replaceChild(promoted,candidate);
        headings = [promoted];
      } else {
        var h1 = document.createElement('h1');
        h1.className = 'seo-generated-h1';
        h1.textContent = headingTitle(key,data);
        root.insertBefore(h1,root.firstChild);
        headings = [h1];
      }
    }
    if (headings.length > 1) {
      headings.slice(1).forEach(function (oldH1) {
        var h2 = document.createElement('h2');
        Array.prototype.slice.call(oldH1.attributes).forEach(function (a) { h2.setAttribute(a.name,a.value); });
        h2.classList.add('seo-demoted-h2');
        preserveComputedStyle(oldH1,h2);
        while (oldH1.firstChild) h2.appendChild(oldH1.firstChild);
        oldH1.parentNode.replaceChild(h2,oldH1);
      });
    }
  }
  function crawlableHref(key) {
    if (key === 'home' || !key) return baseURL();
    var data = SEO_DATA[key];
    // Prefer a real, crawlable landing-page URL over a client-only query route.
    // The click handler still preserves the existing SPA navigation experience.
    if (data && data.canonicalPath && /^https?:$/.test(location.protocol)) {
      return new URL(data.canonicalPath, baseURL()).href;
    }
    return '?page=' + encodeURIComponent(key);
  }
  function isPublicIndexRoute(key) {
    if (!key || isPrivateRoute(key) || key === 'news-detail') return false;
    var d = SEO_DATA[key];
    return !!d && !d.noindex;
  }
  function enhanceCrawlableNavigation() {
    var scopes = [document.getElementById('atrakSecondNavbar'), document.getElementById('mainAppContent')].filter(Boolean);
    var pattern = /^\s*navigateTo\(\s*(['"])([a-z0-9-]+)\1\s*\)\s*;?\s*$/i;
    scopes.forEach(function (scope) {
      Array.prototype.slice.call(scope.querySelectorAll('button[onclick]')).forEach(function (button) {
        var raw = button.getAttribute('onclick') || '';
        var match = raw.match(pattern);
        if (!match) return;
        var key = match[2];
        if (!isPublicIndexRoute(key) || key === 'services' || button.disabled) return;
        var link = document.createElement('a');
        Array.prototype.slice.call(button.attributes).forEach(function (attr) {
          if (attr.name !== 'onclick' && attr.name !== 'type' && attr.name !== 'disabled') link.setAttribute(attr.name,attr.value);
        });
        link.href = crawlableHref(key);
        link.classList.add('atrak-seo-route-link');
        link.setAttribute('data-seo-route-link', key);
        preserveComputedStyle(button,link);
        link.style.display = getComputedStyle(button).display === 'inline' ? 'inline-flex' : getComputedStyle(button).display;
        link.style.alignItems = 'center';
        link.style.justifyContent = 'center';
        link.style.textDecoration = 'none';
        link.onclick = function (event) { event.preventDefault(); window.navigateTo(key); return false; };
        link.innerHTML = button.innerHTML;
        button.parentNode.replaceChild(link,button);
      });
    });
    var trail = document.getElementById('breadcrumbTrail');
    if (trail) Array.prototype.slice.call(trail.querySelectorAll('.breadcrumb-item[onclick]')).forEach(function (node) {
      if (node.classList.contains('active')) return;
      var m = (node.getAttribute('onclick') || '').match(/navigateTo\(['"]([a-z0-9-]+)['"]\)/i);
      if (!m || !isPublicIndexRoute(m[1])) return;
      var a = document.createElement('a'); a.className = node.className; a.innerHTML = node.innerHTML;
      a.href = crawlableHref(m[1]); a.onclick = function(e){e.preventDefault();window.navigateTo(m[1]);return false;};
      node.parentNode.replaceChild(a,node);
    });
  }
  function refreshSEO(syncUrl) {
    var key = getRouteKey();
    var data = getData(key);
    var root = document.getElementById('mainAppContent');
    var actualTitle = headingTitle(key,data);
    var title = data.title || (actualTitle + ' | ' + SITE_NAME);
    var description = data.description || BASE_DESCRIPTION;
    if (key === 'news-detail' && root) {
      var articleTitle = root.querySelector('.atrak-news-detail-title');
      var articleBody = root.querySelector('.atrak-news-detail-text');
      if (articleTitle && safeText(articleTitle.textContent)) title = safeText(articleTitle.textContent) + ' | اخبار مدرسه اترک';
      if (articleBody && safeText(articleBody.textContent)) description = safeText(articleBody.textContent).slice(0,155);
    }
    document.title = title;
    meta('meta[name="description"]','content',description);
    var newsExists = true;
    if (key === 'news-detail') {
      var newsParam = new URLSearchParams(location.search).get('news');
      try { newsExists = !!newsParam && (typeof getAtrakNews === 'function') && getAtrakNews().some(function (item) { return String(item.id) === String(newsParam); }); } catch (e) { newsExists = false; }
    }
    var isIndexable = !data.noindex && !isPrivateRoute(key) && (key !== 'news-detail' || newsExists);
    var robotsValue = isIndexable ? 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1' : 'noindex,nofollow';
    meta('meta[name="robots"]','content',robotsValue);
    meta('meta[name="googlebot"]','content',robotsValue);
    meta('meta[property="og:title"]','content',title);
    meta('meta[property="og:description"]','content',description);
    meta('meta[property="og:site_name"]','content',SITE_NAME);
    meta('meta[property="og:type"]','content',key === 'news-detail' ? 'article' : 'website');
    meta('meta[property="og:locale"]','content','fa_IR');
    meta('meta[name="twitter:title"]','content',title);
    meta('meta[name="twitter:description"]','content',description);
    meta('meta[name="twitter:card"]','content','summary_large_image');
    var imageUrl = /^https?:$/.test(location.protocol) ? baseURL() + 'promo-banner.webp' : 'promo-banner.webp';
    meta('meta[property="og:image"]','content',imageUrl);
    meta('meta[property="og:image:alt"]','content','بنر مدرسه آموزش از راه دور اترک');
    meta('meta[name="twitter:image"]','content',imageUrl);
    var canonical = canonicalFor(key,data);
    // Reuse the canonical link already present in the static HTML. Creating a
    // second rel=canonical would leave conflicting canonical URLs in the head.
    var can = document.head.querySelector('link[rel="canonical"]');
    if (canonical) {
      if (!can) { can=document.createElement('link'); document.head.appendChild(can); }
      can.id='atrakCanonical';
      can.rel='canonical';
      can.href=canonical;
      meta('meta[property="og:url"]','content',canonical);
    } else {
      if (can) can.remove();
      var ogurl=document.head.querySelector('meta[property="og:url"]'); if(ogurl) ogurl.removeAttribute('content');
    }
    if (syncUrl !== false) syncBrowserURL(key,'replace');
    enforceOneH1(key,data);
    enhanceCrawlableNavigation();
    addSchema(key,data,title,description,canonical);
  }
  function safeInitialRoute() {
    try {
      var params = new URLSearchParams(location.search);
      var key = params.get('page');
      if (!key) return;
      if (key === 'news-detail' && !params.get('news')) key = 'news-archive';
      if (!views[key] || isPrivateRoute(key)) {
        state.currentView = 'home';
        state.history = ['home'];
        state.historyIndex = 0;
        return;
      }
      state.currentView = key;
      state.history = [key];
      state.historyIndex = 0;
      if (key === 'news-detail' && typeof atrakSelectedNewsId !== 'undefined') atrakSelectedNewsId = params.get('news');
    } catch (e) {}
  }

  safeInitialRoute();
  if (typeof originalRender === 'function') {
    window.renderCurrentView = function () {
      var result = originalRender.apply(this, arguments);
      window.setTimeout(function(){ refreshSEO(true); }, 260);
      return result;
    };
  }
  if (typeof originalNavigate === 'function') {
    window.navigateTo = function (key) {
      var before = getRouteKey();
      var result = originalNavigate.apply(this, arguments);
      var after = getRouteKey();
      if (after !== before) syncBrowserURL(after,'push');
      window.setTimeout(function(){ refreshSEO(true); }, 80);
      return result;
    };
  }
  if (typeof originalOpenNews === 'function') {
    window.openAtrakNews = function (newsId) {
      var result = originalOpenNews.apply(this, arguments);
      if (getRouteKey() === 'news-detail') syncBrowserURL('news-detail', window.AtrakNav ? 'replace' : 'push');
      window.setTimeout(function(){ refreshSEO(true); }, 280);
      return result;
    };
  }
  window.addEventListener('popstate',function(){
    /* AtrakNav owns the internal back/forward stack once the app is initialized. */
    if (window.AtrakNav) return;
    try {
      var params = new URLSearchParams(location.search);
      var key = params.get('page') || 'home';
      if (key === 'news-detail' && !params.get('news')) key='news-archive';
      if (!views[key] || isPrivateRoute(key)) key='home';
      state.currentView = key;
      state.history = [key];
      state.historyIndex = 0;
      if (key === 'news-detail' && typeof atrakSelectedNewsId !== 'undefined') atrakSelectedNewsId = params.get('news');
      if (typeof originalRender === 'function') originalRender.call(window);
      window.setTimeout(function(){refreshSEO(true);},280);
    } catch (e) {}
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',function(){window.setTimeout(function(){refreshSEO(true);},300);},{once:true});
  else window.setTimeout(function(){refreshSEO(true);},50);
})();


/* Atrak v70 — keep the utility bar directly below the pinned second navbar. */
(function(){
  function syncSecondNavHeight(){
    var nav=document.getElementById('atrakSecondNavbar');
    if(!nav) return;
    var rect=nav.getBoundingClientRect();
    var style=window.getComputedStyle(nav);
    var marginTop=parseFloat(style.marginTop)||0;
    var marginBottom=parseFloat(style.marginBottom)||0;
    var h=Math.ceil(rect.height+marginTop+marginBottom);
    document.documentElement.style.setProperty('--atrak-second-nav-sticky-height', h+'px');
  }
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',syncSecondNavHeight,{once:true});
  } else { syncSecondNavHeight(); }
  window.addEventListener('load',syncSecondNavHeight,{once:true});
  window.addEventListener('resize',syncSecondNavHeight,{passive:true});
  if('ResizeObserver' in window){
    var obs;
    function observeNav(){
      var nav=document.getElementById('atrakSecondNavbar');
      if(nav){obs=new ResizeObserver(syncSecondNavHeight);obs.observe(nav);syncSecondNavHeight();}
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observeNav,{once:true});
    else observeNav();
  }
})();


/* ATRAK AI assistant integration: expose the active SPA route without exposing private state. */
window.getAtrakCurrentViewKey = function () {
    try { return (typeof state !== "undefined" && state && state.currentView) ? String(state.currentView) : "home"; }
    catch (error) { return "home"; }
};
