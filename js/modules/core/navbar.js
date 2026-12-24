/* js/navbar.js */
/* =========================================================
   کنترل منوهای هدر دوم
   باز شدن با کلیک
   بسته شدن فقط با کلیک بیرون
========================================================= */

(function () {

    function initSecondNavbarMenus() {

        const dropdowns =
            document.querySelectorAll('.second-nav-dropdown');

        if (!dropdowns.length) return;


        dropdowns.forEach(function (dropdown) {

            const button =
                dropdown.querySelector(
                    '.second-nav-dropdown-btn'
                );

            if (!button) return;


            button.addEventListener('click', function (event) {

                event.preventDefault();
                event.stopPropagation();


                const isOpen =
                    dropdown.classList.contains('menu-open');


                dropdowns.forEach(function (item) {

                    item.classList.remove('menu-open');

                });


                if (!isOpen) {

                    dropdown.classList.add('menu-open');

                }

            });

        });


        document.addEventListener('click', function (event) {

            if (
                event.target.closest(
                    '.second-nav-dropdown'
                )
            ) {
                return;
            }


            dropdowns.forEach(function (dropdown) {

                dropdown.classList.remove('menu-open');

            });

        });

    }


    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            initSecondNavbarMenus
        );

    } else {

        initSecondNavbarMenus();

    }

})();
/* =========================================================
   منوی هدر دوم اترک
========================================================= */

function toggleAtrakDropdown(id) {
    const target = document.getElementById(id);
    if (!target) return;

    const nav = document.getElementById('atrakSecondNavbar');
    const isOpen = target.classList.contains('open');
    const dropdowns = nav ? nav.querySelectorAll('.atrak-second-dropdown') : document.querySelectorAll('.atrak-second-dropdown');

    // Start from a clean state so an old expanded grade cannot leak into
    // another opening of the menu.
    dropdowns.forEach(function (item) {
        item.classList.remove('open');
        const toggle = item.querySelector('.atrak-second-dropdown-button');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
        item.querySelectorAll('.atrak-maghta-item.submenu-open').forEach(function (grade) {
            grade.classList.remove('submenu-open');
            const gradeButton = grade.querySelector('.atrak-maghta-title');
            if (gradeButton) gradeButton.setAttribute('aria-expanded', 'false');
        });
        item.querySelectorAll('.atrak-services-menu, .atrak-remote-menu, .atrak-maghta-menu').forEach(function (menu) {
            ['position', 'top', 'left', 'right', 'max-height', 'overflow-y'].forEach(function (property) {
                menu.style.removeProperty(property);
            });
        });
    });

    if (isOpen) return;

    target.classList.add('open');
    const button = target.querySelector('.atrak-second-dropdown-button');
    if (button) {
        button.setAttribute('aria-expanded', 'true');
        button.setAttribute('aria-haspopup', 'true');
    }

    const menu = target.querySelector('.atrak-services-menu, .atrak-remote-menu, .atrak-maghta-menu');
    if (!button || !menu || !window.matchMedia('(max-width: 700px)').matches) return;

    // On narrow screens / high browser zoom the menu is fixed to the viewport,
    // scrollable, and never wider than the available CSS viewport.
    requestAnimationFrame(function () {
        if (!target.classList.contains('open')) return;
        const rect = button.getBoundingClientRect();
        const viewportHeight = Math.max(document.documentElement.clientHeight, window.innerHeight || 0);
        const safeTop = Math.max(8, Math.min(rect.bottom + 6, viewportHeight - 180));
        const maxHeight = Math.max(100, viewportHeight - safeTop - 12);
        menu.style.setProperty('position', 'fixed', 'important');
        menu.style.setProperty('top', Math.round(safeTop) + 'px', 'important');
        menu.style.setProperty('left', '8px', 'important');
        menu.style.setProperty('right', 'auto', 'important');
        menu.style.setProperty('max-height', Math.round(maxHeight) + 'px', 'important');
        menu.style.setProperty('overflow-y', 'auto', 'important');
        menu.style.setProperty('z-index', '10020', 'important');
    });
}

/* =========================================================
   کلیک بیرون از منو
   فقط اینجا منو بسته می‌شود
========================================================= */

document.addEventListener('click', function (event) {
    if (event.target.closest('.atrak-second-dropdown')) return;
    document.querySelectorAll('.atrak-second-dropdown.open').forEach(function (item) {
        item.classList.remove('open');
        const toggle = item.querySelector('.atrak-second-dropdown-button');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
        item.querySelectorAll('.atrak-maghta-item.submenu-open').forEach(function (grade) {
            grade.classList.remove('submenu-open');
            const gradeButton = grade.querySelector('.atrak-maghta-title');
            if (gradeButton) gradeButton.setAttribute('aria-expanded', 'false');
        });
        item.querySelectorAll('.atrak-services-menu, .atrak-remote-menu, .atrak-maghta-menu').forEach(function (menu) {
            ['position', 'top', 'left', 'right', 'max-height', 'overflow-y'].forEach(function (property) {
                menu.style.removeProperty(property);
            });
        });
    });
});

document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('.atrak-second-dropdown.open').forEach(function (item) {
        item.classList.remove('open');
        const toggle = item.querySelector('.atrak-second-dropdown-button');
        if (toggle) {
            toggle.setAttribute('aria-expanded', 'false');
            toggle.focus();
        }
        item.querySelectorAll('.atrak-maghta-item.submenu-open').forEach(function (grade) {
            grade.classList.remove('submenu-open');
            const gradeButton = grade.querySelector('.atrak-maghta-title');
            if (gradeButton) gradeButton.setAttribute('aria-expanded', 'false');
        });
    });
});

/* =========================================================
   اسکرول نرم و مدرن سایت
   هر حرکت اسکرول ≈ نصف حالت عادی
   ========================================================= */


/* =========================================================
   بازگشت نرم به ابتدای صفحه
   ========================================================= */

function scrollToPageTop() {

    window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
    });

}


/* =========================================================
   نمایش / مخفی کردن فلش
   ========================================================= */

window.addEventListener('scroll', function () {

    const button = document.getElementById('floatingTopButton');

    if (!button) return;

    if (window.scrollY > 350) {

        button.classList.add('show');

    } else {

        button.classList.remove('show');

    }

}, {
    passive: true
});
;
