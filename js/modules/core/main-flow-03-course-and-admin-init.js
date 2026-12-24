/* js/main-flow-03-course-and-admin-init.js */
/* Original course data and registration of content/admin event handlers. */
const lessonQuestionsData = {

    /* =========================
       پایه هفتم
    ========================= */

    'm1-p7-lesson1': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson2': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson3': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson4': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson5': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson6': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson7': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p7-lesson8': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },


    /* =========================
       پایه هشتم
    ========================= */

    'm1-p8-lesson1': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson2': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson3': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson4': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson5': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson6': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson7': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p8-lesson8': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },


    /* =========================
       پایه نهم
    ========================= */

    'm1-p9-lesson1': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson2': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson3': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson4': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson5': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson6': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson7': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    },

    'm1-p9-lesson8': {
        textbook: [],
        firstTerm: [],
        secondTerm: []
    }

};


/* =========================================================
   ساخت کارت‌های داخل هر درس
========================================================= */


/* main function preloaded: lessonCards */





/* main function preloaded: openLessonQuestions */



/* =========================================================
   نمایش سوالات یک دسته
========================================================= */


/* main function preloaded: showQuestionList */



/* main function preloaded: subjectCard */




/* main function preloaded: deleteIcon */




/* main function preloaded: showLessonContent */








/* =========================================================
   سیستم جدید سوالات:
   ابتدا انتخاب درس
   سپس نمایش محتوای همان درس
   ========================================================= */

/* =========================================================
   انتخاب درس‌های داخل بخش سوالات
   نسخه جدید
   ========================================================= */




/* =========================================================
   باز کردن یک درس داخلی
   ========================================================= */


/* main function preloaded: openQuestionChapter */



/* =========================================================
   باز کردن یک درس داخلی
   ========================================================= */





/* =========================================================
   جزوه‌های هر درس
   ========================================================= */


/* main function preloaded: openLessonNotes */





/* main function preloaded: openLessonVideos */



/* main function preloaded: openLessonVideosBack */



/* main function preloaded: openLessonVideoChapter */




/* main function preloaded: lessonContentPage */



        document.addEventListener('DOMContentLoaded', function () {
            // داده‌های قدیمی که هویت حساب را اعتبارسنجی نمی‌کردند، دیگر برای نمایش نام استفاده نمی‌شوند.
            try {
                localStorage.removeItem('atrak_student_login_v1');
                localStorage.removeItem('atrak_student_last_username_v1');
                sessionStorage.removeItem('atrak_student_login_v3');
            } catch (e) {}
            updateStudentLoginButton();
            if (typeof restoreStudentAuthSession === 'function') {
                window.__atrakStudentRestorePromise = restoreStudentAuthSession();
            }
        });

        
        window.addEventListener('DOMContentLoaded', function () {
            restoreSupabaseAdminSession();
        });

window.addEventListener('storage', function (event) {
            if (event.key === STUDENT_LOGIN_STORAGE_KEY || event.key === 'atrak-student-auth-v1') {
                updateStudentLoginButton();
                const input = document.getElementById('studentUsernameInput');
                if (input) input.value = '';
            }
        });

        
/* main function preloaded: promptAdminLogin */


       
/* main function preloaded: supabaseAdminSignIn */


        
/* main function preloaded: checkAdminCode */


        
/* main function preloaded: supabaseAdminSignOut */


        
/* main function preloaded: restoreSupabaseAdminSession */


      
/* main function preloaded: preserveDynamicPositionsDuringAdminToggle */



/* main function preloaded: restoreDynamicPositionsAfterAdminToggle */


      
/* main function preloaded: toggleAdmin */


        /* =========================================================
   فعال کردن ویرایش تمام متن‌های سایت در حالت مدیریت
   ========================================================= */


/* main function preloaded: enableAdminEditableFields */


        
/* main function preloaded: disableAdminEditableFields */


       
/* main function preloaded: applyColorToActiveElement */


        // ===============================
// تغییر اندازه متن در حالت مدیریت
// ===============================


/* main function preloaded: getActiveTextSize */




/* main function preloaded: updateFontSizeInput */




/* main function preloaded: setActiveTextSize */




/* main function preloaded: changeActiveTextSize */


      
/* main function preloaded: applyColorToSelectedIcon */



/* main function preloaded: applyIconColorToAll */


    
/* main function preloaded: getIconStorageKey */



/* main function preloaded: getLegacyIconStorageKey */


    
/* main function preloaded: saveAllEdits */





      
/* main function preloaded: loadSavedEdits */



/* main function preloaded: loadSavedImages */


        
/* main function preloaded: generate100IconsList */


/* main function preloaded: openIconPicker */




        
/* main function preloaded: selectIconForTarget */



/* main function preloaded: atrakIsVideoSrc */


// نمایش تصویر یا ویدیو در همان المانی که id دارد (در صورت نیاز img را به video تبدیل می‌کند)

/* main function preloaded: atrakApplyMedia */


// آپلود فایل در Supabase Storage و برگرداندن لینک عمومی

/* main function preloaded: atrakUploadMedia */


// کم‌حجم کردن عکس قبل از آپلود (گیف و ویدیو دست نمی‌خورند)

/* main function preloaded: atrakCompressImage */



/* main function preloaded: triggerImageUpload */


        /* =========================================================
           ورود دانش آموز و دسترسی دائمی به سامانه محتوا
           ذخیره محلی برای همان مرورگر/دستگاه
           ========================================================= */
        /*
           نام دانش‌آموز فقط روی همین مرورگر/دستگاه ذخیره می‌شود.
           هیچ‌کدام از این کلیدها وارد Supabase یا state مشترک سایت نمی‌شوند.
        */
      /* =========================================================
   ورود دانش آموز - نسخه ایزوله و امن
   هر مرورگر فقط نشست فعال خودش را نگه می دارد.
   نام بعد از خروج کاملاً پاک می شود.
   ========================================================= */

;
