/* js/questions-flow-04-video-and-navigation-init.js */
/* Original video/navigation/menu initialization after the question runtime blocks. */
window._lessonVideosPreviousHTML = null;
window._lessonVideosPreviousView = null;


/* =========================================================
   لیست فیلم‌های یک کتاب
   ========================================================= */


/* questions function preloaded: openLessonVideos */



/* =========================================================
   بازگشت از لیست فیلم‌ها به صفحه همان درس
   ========================================================= */


/* questions function preloaded: openLessonVideosBack */



/* =========================================================
   ورود به فیلم یک درس
   ========================================================= */


/* questions function preloaded: openLessonVideoChapter */


/* =========================================================
   کنترل نوار ناوبری هنگام اسکرول
   ========================================================= */

const mainHeader =
    document.querySelector('.top-navbar');

const pageNavigationBar =
    document.querySelector('.page-navigation-bar');



/* questions function preloaded: updateCompactNavigation */


/* هنگام اسکرول */
window.addEventListener(
    'scroll',
    updateCompactNavigation,
    { passive: true }
);


/* هنگام بارگذاری */
window.addEventListener(
    'load',
    updateCompactNavigation
);


/* هنگام تغییر اندازه صفحه */
window.addEventListener(
    'resize',
    updateCompactNavigation
);

/* =========================================================
   کنترل هدر دوم هنگام اسکرول
   ========================================================= */

(function () {

    const secondNavbar =
        document.getElementById('atrakSecondNavbar') ||
        document.getElementById('secondMainNavbar');

    if (!secondNavbar) return;


    function updateSecondNavbarOnScroll() {
        // Do not pin or collapse the second row on desktop or mobile.
        secondNavbar.classList.remove('second-nav-scrolled', 'atrak-header-away');
    }


    window.addEventListener(
        'scroll',
        updateSecondNavbarOnScroll,
        { passive: true }
    );


    window.addEventListener(
        'load',
        updateSecondNavbarOnScroll
    );

})();


/* جای منوی بازشده در موبایل با اسکرول/تغییر اندازه به‌روز شود */
(function(){
    function repositionOpenAtrakDropdowns(){
        if (!window.matchMedia('(max-width:700px)').matches) return;
        document.querySelectorAll('.atrak-second-dropdown.open').forEach(function(target){
            const button = target.querySelector('.atrak-second-dropdown-button');
            const menu = target.querySelector('.atrak-services-menu, .atrak-remote-menu, .atrak-maghta-menu');
            if(!button || !menu) return;
            const rect = button.getBoundingClientRect();
            menu.style.position = 'fixed';
            menu.style.top = Math.round(rect.bottom + 6) + 'px';
            menu.style.left = '8px';
            menu.style.right = 'auto';
            menu.style.zIndex = '999999';
        });
    }
    window.addEventListener('resize', repositionOpenAtrakDropdowns, {passive:true});
    window.addEventListener('scroll', repositionOpenAtrakDropdowns, {passive:true});
})();

/* =========================================================
   پیام موقت برای بخش‌هایی که فعلاً فعال نیستند
   ========================================================= */


/* questions function preloaded: secondNavMessage */


/* =========================================================
   باز و بسته شدن منوهای هدر دوم با کلیک
   ========================================================= */

(function () {

    const dropdowns =
        document.querySelectorAll(
            '.second-nav-dropdown'
        );

    if (!dropdowns.length) return;


    dropdowns.forEach(function (dropdown) {

        const button =
            dropdown.querySelector(
                '.second-nav-dropdown-btn'
            );

        if (!button) return;


        /* ---------------------------------------------
           کلیک روی دکمه
           --------------------------------------------- */

        button.addEventListener('click', function (event) {

            event.preventDefault();

            event.stopPropagation();


            const wasOpen =
                dropdown.classList.contains(
                    'menu-open'
                );


            /* اول همه منوها بسته شوند */
            dropdowns.forEach(function (item) {

                item.classList.remove(
                    'menu-open'
                );

            });


            /* اگر قبلاً بسته بود، بازش کن */
            if (!wasOpen) {

                dropdown.classList.add(
                    'menu-open'
                );

            }

        });


        /* ---------------------------------------------
           کلیک داخل خود منو
           منو را نبند
           --------------------------------------------- */

        const menus =
            dropdown.querySelectorAll(
                '.second-services-menu, .second-remote-menu'
            );


        menus.forEach(function (menu) {

            menu.addEventListener(
                'click',
                function (event) {

                    event.stopPropagation();

                }
            );

        });

    });


    /* ---------------------------------------------
       کلیک بیرون از منو = بستن
       --------------------------------------------- */

    document.addEventListener(
        'click',
        function (event) {

            const clickedInsideDropdown =
                event.target.closest(
                    '.second-nav-dropdown'
                );


            if (!clickedInsideDropdown) {

                dropdowns.forEach(function (dropdown) {

                    dropdown.classList.remove(
                        'menu-open'
                    );

                });

            }

        }
    );

})();

;
