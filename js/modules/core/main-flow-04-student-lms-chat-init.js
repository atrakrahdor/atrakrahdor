/* js/main-flow-04-student-lms-chat-init.js */
/* Original student, LMS, chat, carousel and final startup statements. */
const STUDENT_LOGIN_STORAGE_KEY = 'atrak_student_profile_v1';

/* ---------------------------------------------------------
   دریافت نشست فعال دانش آموز
   --------------------------------------------------------- */

/* main function preloaded: getStudentSession */



/* ---------------------------------------------------------
   آیا دانش آموز وارد شده است؟
   --------------------------------------------------------- */

/* main function preloaded: isStudentLoggedIn */



/* ---------------------------------------------------------
   به‌روزرسانی کادر ورود در هدر
   فقط نشست فعال اجازه نمایش نام را دارد.
   --------------------------------------------------------- */

/* main function preloaded: updateStudentLoginButton */



/* ---------------------------------------------------------
   باز کردن پنجره ورود
   --------------------------------------------------------- */

/* main function preloaded: promptStudentLogin */



/* ---------------------------------------------------------
   ورود دانش آموز
   --------------------------------------------------------- */

/* main function preloaded: loginStudent */



/* ---------------------------------------------------------
   پیام دسترسی سامانه محتوا
   --------------------------------------------------------- */

/* main function preloaded: showStudentLmsAccessNotice */



/* ---------------------------------------------------------
   خروج کامل دانش آموز
   --------------------------------------------------------- */

/* main function preloaded: logoutStudent */

        
/* main function preloaded: isStudentProtectedView */


        
/* main function preloaded: openLmsModal */


        


        
/* main function preloaded: openModal */


        
/* main function preloaded: closeModal */


        
/* main function preloaded: toggleChatModal */


      

    // تنظیمات بازوی بله مدرسه اترک
   // توجه: توکن ربات دیگر اینجا (سمت کاربر) قرار داده نمی‌شود.
   // ارسال پیام به بله از طریق Supabase Edge Function انجام می‌شود تا توکن لو نرود.
const BALE_EDGE_FUNCTION_URL = "https://ynbtegberxjesxvjevoi.supabase.co/functions/v1/super-handler";
function createAtrakChatSessionId() {
    const bytes = new Uint8Array(16);
    try {
        if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
            window.crypto.getRandomValues(bytes);
        } else {
            for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
        }
    } catch (_) {
        for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    return 'user_' + Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
}
function getAtrakChatSessionId() {
    const key = 'chat_session_id';
    try {
        const saved = String(localStorage.getItem(key) || '');
        if (/^user_[a-f0-9]{32}$/i.test(saved)) return saved;
        const fresh = createAtrakChatSessionId();
        localStorage.setItem(key, fresh);
        return fresh;
    } catch (_) {
        return createAtrakChatSessionId();
    }
}
// این شناسه فقط برای اتصال پیام‌های یک گفت‌وگو به هم استفاده می‌شود و ابزار احراز هویت یا مجوز دسترسی نیست.
const currentSessionId = getAtrakChatSessionId();

// یک کلاینت واقعی Supabase مخصوص چت (فقط یک‌بار ساخته می‌شود)
let atrakChatSupabaseClient = null;
let atrakChatPollInFlight = false;

/* main function preloaded: getAtrakChatClient */



/* main function preloaded: handleChatEnter */



/* main function preloaded: sendChatMessage */



/* main function preloaded: appendChatMessage */

// بررسی دوره‌ای پاسخ‌هایی که از بله (توسط ادمین) ارسال شده‌اند
let atrakLastSeenReplyId = 0;

/* main function preloaded: pollForBaleReplies */


// پاسخ‌ها فقط وقتی پنجرهٔ چت باز و برگهٔ سایت فعال است بررسی می‌شوند.
// در حالت عادی هیچ درخواست polling برای بازدیدکنندهٔ ساکت ارسال نمی‌شود.
window.setInterval(function () {
    const chat = document.getElementById('chatModal');
    if (chat && document.visibilityState === 'visible' && window.getComputedStyle(chat).display !== 'none') {
        pollForBaleReplies();
    }
}, 8000);
document.addEventListener('visibilitychange', function () {
    const chat = document.getElementById('chatModal');
    if (chat && document.visibilityState === 'visible' && window.getComputedStyle(chat).display !== 'none') {
        pollForBaleReplies();
    }
});

        
/* main function preloaded: toggleFaq */


        
/* main function preloaded: initCarousel */


        
/* main function preloaded: moveCarousel */


        
/* main function preloaded: setSlide */


        
/* main function preloaded: updateCarouselPosition */

        (function(){
    function updateAtrakMobileHeaderOffsets(){
        if(!window.matchMedia('(max-width:700px)').matches) return;
        const main = document.querySelector('.top-navbar');
        const second = document.getElementById('atrakSecondNavbar');
        if(main){
            document.documentElement.style.setProperty(
                '--atrak-mobile-main-header-h',
                Math.ceil(main.getBoundingClientRect().height) + 'px'
            );
        }
        if(second){
            document.documentElement.style.setProperty(
                '--atrak-mobile-second-header-h',
                Math.ceil(second.getBoundingClientRect().height) + 'px'
            );
        }
    }
    window.addEventListener('load', updateAtrakMobileHeaderOffsets);
    window.addEventListener('resize', updateAtrakMobileHeaderOffsets);
    setTimeout(updateAtrakMobileHeaderOffsets, 150);
    setTimeout(updateAtrakMobileHeaderOffsets, 600);
})();
document.addEventListener("DOMContentLoaded", () => {

    const elements = document.querySelectorAll(".slide-up-stagger");

    elements.forEach((element, index) => {
        element.style.setProperty(
            "--stagger-delay",
            `${index * 100}ms`
        );
    });

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("show");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.12
        }
    );

    elements.forEach((element) => {
        observer.observe(element);
    });

});

;
