/* js/main-functions-02-site-search.js */
/*
 * Automatically split from js/main.js.
 * Top-level function declarations are preloaded to preserve classic-script hoisting.
 * Keep these files in the order defined by index.html.
 */

function normalizeSearchText(text) {

    return String(text || '')
        .toLowerCase()
        .replace(/ي/g, 'ی')
        .replace(/ى/g, 'ی')
        .replace(/ك/g, 'ک')
        .replace(/ۀ/g, 'ه')
        .replace(/ة/g, 'ه')
        .replace(/\u200c/g, ' ')
        .replace(/[ًٌٍَُِّْـ]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

}

function buildSiteSearchIndex() {

    siteSearchIndex = [];

    /* فقط صفحات عمومی مشخص‌شده */
    Object.keys(publicSearchPages).forEach(function(viewKey) {

        /* اطمینان دوباره از عدم ورود سامانه */
        if (blockedSearchPages.includes(viewKey)) {
            return;
        }

        siteSearchIndex.push({

            key: viewKey,

            title: publicSearchPages[viewKey]

        });

    });

}

function toggleSiteSearch() {

    const box =
        document.getElementById('siteSearchBox');

    const input =
        document.getElementById('siteSearchInput');

    if (!box || !input) return;


    const isOpen =
        box.classList.contains('search-open');


    if (!isOpen) {

        box.classList.add('search-open');

        setTimeout(function() {

            input.focus();

        }, 80);

        return;

    }


    if (input.value.trim()) {

        performSiteSearch(input.value);

    } else {

        closeSiteSearch();

    }

}

function closeSiteSearch() {

    const box =
        document.getElementById('siteSearchBox');

    const input =
        document.getElementById('siteSearchInput');

    const results =
        document.getElementById('siteSearchResults');


    if (box) {

        box.classList.remove('search-open');

    }


    if (input) {

        input.value = '';

    }


    if (results) {

        results.innerHTML = '';

        results.style.display = 'none';

    }

}

function performSiteSearch(query) {

    const results =
        document.getElementById('siteSearchResults');

    if (!results) return;


    query = String(query || '').trim();


    if (!query) {

        results.innerHTML = '';

        results.style.display = 'none';

        return;

    }


    /* اگر ایندکس خالی است دوباره بساز */

    if (!siteSearchIndex.length) {

        buildSiteSearchIndex();

    }


    const search =
        normalizeSearchText(query);


    const words =
        search
            .split(' ')
            .filter(function(word) {

                return word.length > 0;

            });


    const matches = siteSearchIndex
        .filter(function(page) {

            /* اطمینان نهایی:
               هیچ صفحه سامانه‌ای اجازه ورود ندارد */

            if (
                blockedSearchPages.includes(page.key)
            ) {

                return false;

            }


            const title =
                normalizeSearchText(page.title);


            /*
               فقط عنوان بررسی می‌شود.
               متن صفحه اصلاً بررسی نمی‌شود.
            */

            if (title.includes(search)) {

                return true;

            }


            /* جستجوی کلمات داخل عنوان */

            return words.some(function(word) {

                return title.includes(word);

            });

        })
        .slice(0, 10);


    results.innerHTML = '';


    /* ---------- بدون نتیجه ---------- */

    if (!matches.length) {

        results.innerHTML = `
            <div class="site-search-empty">
                نتیجه‌ای یافت نشد
            </div>
        `;

        results.style.display = 'block';

        return;

    }


    /* ---------- نمایش عمودی و مینیمال ---------- */

    matches.forEach(function(page) {

        const item =
            document.createElement('button');


        item.type = 'button';

        item.className =
            'site-search-result-item';


        item.innerHTML = `
            <span class="site-search-result-title">
                ${escapeSearchHtml(page.title)}
            </span>
        `;


        item.onclick = function() {

            closeSiteSearch();

            navigateTo(page.key);

        };


        results.appendChild(item);

    });


    results.style.display = 'block';

}

function escapeSearchHtml(text) {

    return String(text || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

}

function getAtrakDynamicElements(){
    try {
        const data = JSON.parse(localStorage.getItem(ATRAK_DYNAMIC_STORAGE_KEY) || '[]');
        return Array.isArray(data) ? data : [];
    } catch(e) { return []; }
}

;
