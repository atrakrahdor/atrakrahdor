/* js/main-flow-02-search-and-dynamic-init.js */
/* Non-function search, dynamic-widget and theme initialization in original order. */

/* =========================================
   حرکت خودکار تور افقی خدمات
   ========================================= */


/* =========================================================
   جستجوی عمومی سایت
   فقط جستجوی عنوان
   بدون دسترسی به سامانه محتوا
   ========================================================= */

var siteSearchIndex = [];


/* ---------- عناوین صفحات عمومی ---------- */

const publicSearchPages = {

    home: 'صفحه اصلی',

    school: 'مدرسه آموزش از راه دور اترک',

    faq: 'سؤالات متداول',

    services: 'خدمات ما',

    'virtual-edu': 'آموزش مجازی',

    monitoring: 'نظارت مستمر',

    support: 'مشاوره و پشتیبانی',

    resources: 'منابع آموزشی',

    store: 'فروشگاه اشتراک‌های اترک',

    certificate: 'صدور مدرک',

    'online-school': 'مدرسه آنلاین و آموزش مجازی',

    'distance-history': 'تاریخچه آموزش از راه دور',

    'news-archive': 'آرشیو اخبار',

    'report-problem': 'گزارش مشکل فنی و ارتباط با تیم فنی',
    'support-center': 'مرکز ارتباط و پشتیبانی اترک',
    'footer-terms': 'شرایط استفاده از سایت',
    'footer-privacy': 'حریم خصوصی کاربران',
    'footer-registration': 'شرایط ثبت‌نام',
    'footer-content-rights': 'حقوق محتوای آموزشی',
    'footer-trust': 'اعتبار و نظارت',

    maghta: 'مقاطع تحصیلی'



};


/* ---------- صفحات سامانه محتوا
   هر چیزی که اینجا باشد در جستجوی عمومی نمایش داده نمی‌شود ---------- */

const blockedSearchPages = [

    'lms-portal',
    'lms-theory',
    'lms-theory-m1',
    'lms-theory-m2',
    'lms-kardanesh',

    'm1-p7',
    'm1-p8',
    'm1-p9',

    'm2-riazi',
    'm2-tajrobi',
    'm2-ensani',

    'lesson-videos',
    'lesson-video-chapter',

    'content'

];


/* ---------- نرمال‌سازی فارسی ---------- */


/* main function preloaded: normalizeSearchText */



/* ---------- ساخت فهرست جستجو ---------- */


/* main function preloaded: buildSiteSearchIndex */



/* ---------- باز کردن جستجو ---------- */


/* main function preloaded: toggleSiteSearch */



/* ---------- بستن جستجو ---------- */


/* main function preloaded: closeSiteSearch */



/* ---------- انجام جستجو
   فقط عنوان ---------- */


/* main function preloaded: performSiteSearch */



/* ---------- جلوگیری از HTML ناخواسته ---------- */


/* main function preloaded: escapeSearchHtml */



/* ---------- بستن نتایج با کلیک بیرون ---------- */

document.addEventListener('click', function(event) {

    const box =
        document.getElementById('siteSearchBox');

    const results =
        document.getElementById('siteSearchResults');


    if (!box || !results) return;


    if (!box.contains(event.target)) {

        results.style.display = 'none';

    }

});


/* ---------- آماده‌سازی ---------- */

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
        buildSiteSearchIndex();
    }, { once: true });
} else {
    buildSiteSearchIndex();
}


/* =========================================================
   سیستم کامل عناصر قابل افزودن توسط مدیریت سایت اترک
   کادر + تصویر + جدول + آیکون + متن
   ========================================================= */
const ATRAK_DYNAMIC_STORAGE_KEY = 'atrak_dynamic_elements_v1';
let atrakDynamicSelectedId = null;
let atrakDynamicDrag = null;
let atrakDynamicResize = null;
let atrakDynamicTableEditing = null;


/* main function preloaded: getAtrakDynamicElements */



/* main function preloaded: saveAtrakDynamicElements */



/* main function preloaded: getAtrakDynamicView */



/* main function preloaded: createAtrakDynamicId */



/* main function preloaded: escDyn */



/* main function preloaded: dynIsAutoColor */



/* main function preloaded: safeDynColor */



/* main function preloaded: clampDyn */



/* main function preloaded: normalizeDynamicItem */



/* main function preloaded: openDynamicElementMenu */


/* main function preloaded: closeDynamicElementMenu */


/* main function preloaded: startDynamicCreate */



/* main function preloaded: ensureDynamicLayer */



/* main function preloaded: dynamicDefaultPosition */



/* main function preloaded: addDynamicElement */


/* main function preloaded: updateDynamicElement */


/* main function preloaded: removeDynamicElement */


/* main function preloaded: editDynamicElement */



/* main function preloaded: openDynamicForm */


/* main function preloaded: closeDynamicFormModal */


/* main function preloaded: saveDynamicForm */



/* main function preloaded: openDynamicImageForm */


/* main function preloaded: closeDynamicImageModal */


/* main function preloaded: compressDynamicImage */


/* main function preloaded: saveDynamicImage */



/* main function preloaded: openDynamicTableForm */


/* main function preloaded: closeDynamicTableModal */


/* main function preloaded: buildDynamicTableEditor */



/* main function preloaded: saveDynamicTable */



/* main function preloaded: openDynamicIconPicker */


/* main function preloaded: closeDynamicIconModal */


/* main function preloaded: selectDynamicIcon */


/* main function preloaded: changeDynamicIconColor */



/* main function preloaded: renderDynamicTableHTML */



/* main function preloaded: dynamicNavigate */



/* main function preloaded: renderAtrakDynamicElements */



/* main function preloaded: selectDynamicItem */


/* main function preloaded: beginDynamicDrag */


/* main function preloaded: moveDynamicDrag */


/* main function preloaded: endDynamicDrag */


/* main function preloaded: beginDynamicResize */


/* main function preloaded: moveDynamicResize */


/* main function preloaded: endDynamicResize */


let atrakDynamicResizeRenderTimer = null;
window.addEventListener('resize', function(){
    clearTimeout(atrakDynamicResizeRenderTimer);
    atrakDynamicResizeRenderTimer = setTimeout(function(){
        renderAtrakDynamicElements();
    }, 120);
});

document.addEventListener('dblclick',function(e){
    if(!state.isAdmin)return;
    const cell=e.target.closest('.atrak-dynamic-table td');if(!cell)return;
    const wrapper=e.target.closest('.atrak-dynamic-item');const id=wrapper?.dataset.id;if(!id)return;
    const item=getAtrakDynamicElements().find(x=>x.id===id);if(!item)return;
    const index=[...wrapper.querySelectorAll('td')].indexOf(cell);if(index<0)return;
    const value=prompt('متن این سلول:',item.cells?.[index]?.text||'');
    if(value!==null){const cells=[...(item.cells||[])];cells[index]={...(cells[index]||{}),text:value};updateDynamicElement(id,{cells});}
});

document.addEventListener('click',function(e){
    if(!state.isAdmin)return;
    if(e.target.closest('.atrak-dynamic-item')||e.target.closest('#atrakDynamicElementMenu')||e.target.closest('#atrakDynamicFormModal')||e.target.closest('#atrakDynamicImageModal')||e.target.closest('#atrakDynamicTableModal')||e.target.closest('#atrakDynamicIconModal'))return;
    atrakDynamicSelectedId=null;document.querySelectorAll('.atrak-dynamic-item.admin-selected').forEach(x=>x.classList.remove('admin-selected'));
});

        window.addEventListener('DOMContentLoaded', async () => {
            // ابتدا نسخه محلی برای نمایش سریع سایت اجرا می‌شود.
            applyTheme(state.theme);
            renderCurrentView();
            loadSavedEdits();
            loadSavedImages();
            restoreIcons();
            initCarousel();
            generate100IconsList();
            renderAtrakDynamicElements();

            // سپس Cloud به عنوان منبع اصلی داده‌های مشترک بارگذاری می‌شود.
            await loadStateFromCloud();

            // تمام داده‌های دریافت‌شده از Cloud دوباره روی DOM اعمال می‌شوند.
            state.theme = localStorage.getItem('atrak_theme') || state.theme;
            applyTheme(state.theme);
            renderCurrentView();
            loadSavedImages();
            loadSavedEdits();
            restoreIcons();
            initCarousel();
            generate100IconsList();
            renderAtrakDynamicElements();

            if (typeof renderAtrakNews === 'function') {
                try { renderAtrakNews(); } catch (e) { console.warn('بازسازی اخبار انجام نشد:', e); }
            }

            // اتصال لحظه‌ای برای تمام کاربران سایت
            startAtrakRealtime();
        });

        window.addEventListener('beforeunload', () => {
            saveAllEdits(false, false);
        });

        
/* main function preloaded: toggleTheme */


        
/* main function preloaded: applyTheme */

/* =========================================================
   فهرست مطالب خودکار صفحات
========================================================= */


/* main function preloaded: generatePageTableOfContents */


   
/* main function preloaded: renderCurrentView */


/* main function preloaded: restoreIcons */



/* main function preloaded: saveIconState */






/* main function preloaded: navigateTo */



/* main function preloaded: navGoBack */



/* main function preloaded: navGoForward */


      
/* main function preloaded: rememberView */


        
/* main function preloaded: updateNavHistoryButtons */


      
/* main function preloaded: updateBreadcrumbs */


        /* =========================================================
   سیستم سوالات اختصاصی هر درس
========================================================= */


/*
   اطلاعات سوالات هر درس

   هر درس کلید مخصوص خودش را دارد.

   مثال:

   m1-p7-lesson4 = ریاضی هفتم
   m1-p8-lesson4 = ریاضی هشتم

   بنابراین اطلاعات این دو هیچ وقت با هم قاطی نمی‌شوند.
*/

;
